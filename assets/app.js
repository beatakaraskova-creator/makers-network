(() => {
  "use strict";
  // Receiving email for moderated reviews (FormSubmit). Leave empty until known.
  const REVIEW_EMAIL = "";
  const MAKERS = window.MAKERS, CATS = window.CATEGORIES;
  const CENTRAL = { lat: 52.56, lng: -1.46, label: "central England" };
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PIN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.2a8.3 8.3 0 0 0-8.3 8.3c0 6.1 8.3 14 8.3 14s8.3-7.9 8.3-14A8.3 8.3 0 0 0 12 1.2z" fill="currentColor" stroke="#C9A96E" stroke-width="1"/></svg>';
  const I = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    car: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16V11l2-5h10l2 5v5M3.5 16h17v3h-17zM7 19v1.5M17 19v1.5"/><circle cx="7.5" cy="13.5" r=".6"/><circle cx="16.5" cy="13.5" r=".6"/></svg>',
    nav: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 18-8-8 18-2-8-8-2z"/></svg>',
    chev: '<svg class="cg-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>'
  };

  const state = {
    view: "list",
    sub: null,          // selected subcategory
    radius: "all",
    origin: { ...CENTRAL, isUser: false },
    locAsked: false,
    scrollY: 0
  };

  // ---------- helpers ----------
  function haversineMiles(a, b) {
    const R = 3958.7613, toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat), dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const img = (m, i, sm) => `assets/img/${m.slug}-${i}${sm ? "-sm" : ""}.webp`;
  const srcset = (m, i) => `${img(m, i, true)} 640w, ${img(m, i)} 1200w`;
  const bySlug = (s) => MAKERS.find((m) => m.slug === s);
  const catOf = (sub) => CATS.find((c) => c.subs.includes(sub));
  const directionsUrl = (m) => `https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}`;
  const mapsUrl = (m) => `https://www.google.com/maps/search/?api=1&query=${m.lat},${m.lng}`;

  function filtered({ withRadius = false } = {}) {
    let list = MAKERS.filter((m) => (!state.sub || m.sub === state.sub) && (!state.group || m.cat === state.group));
    if (state.q) list = list.filter((m) => matchesQuery(m, state.q));
    if (withRadius && state.radius !== "all") {
      const r = Number(state.radius);
      list = list.filter((m) => haversineMiles(state.origin, m) <= r);
    }
    return list;
  }

  // ---------- Category menu ----------
  const catBtn = $("#cat-btn"), catMenu = $("#cat-menu"), scrim = $("#scrim");
  // Keep the scrim inside <main> so the sticky filter bar and its dropdown sit above it.
  $("#main").appendChild(scrim);
  function buildMenu() {
    const count = (sub) => MAKERS.filter((m) => m.sub === sub).length;
    let h = `<button class="cat-all ${!state.sub ? "is-active" : ""}" data-sub="">All makers<span class="cg-count">${MAKERS.length}</span></button>`;
    CATS.forEach((c) => {
      const total = c.subs.reduce((a, s) => a + count(s), 0);
      const open = state.sub ? c.subs.includes(state.sub) : false;
      h += `<div class="cat-group ${open ? "is-open" : ""}" data-cat="${esc(c.name)}">
        <button class="cat-group-btn" aria-expanded="${open}"><span class="cg-name">${esc(c.name)}</span><span class="cg-meta"><span class="cg-count">${total} makers</span>${I.chev}</span></button>
        <div class="cat-subs"><div class="cat-subs-inner">
          ${c.subs.map((s) => `<button class="cat-sub ${state.sub === s ? "is-active" : ""}" data-sub="${esc(s)}"><span>${esc(s)}</span><span class="n">${count(s)}</span></button>`).join("")}
        </div></div></div>`;
    });
    catMenu.innerHTML = h;
  }
  // Category menu presentation:
  //  - touch / narrow / tablet (<=900px or coarse pointer): bottom sheet portalled to <body>
  //  - desktop: dropdown popover portalled to <body>, fixed under the button, above Leaflet (z-index > 1000)
  const sheetMQ = window.matchMedia("(max-width: 900px), (pointer: coarse)");
  const catHome = catMenu.parentElement;
  let menuOpen = false, sheetMode = false, lockedY = 0;
  const sheetHead = document.createElement("div");
  sheetHead.className = "cat-sheet-head";
  sheetHead.innerHTML = '<div class="cat-sheet-grip" aria-hidden="true"></div>'
    + '<div class="cat-sheet-title"><span class="cat-sheet-eyebrow">Browse by category</span><h2 id="cat-sheet-title">Categories</h2></div>'
    + '<button type="button" class="cat-sheet-close" aria-label="Close categories"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  sheetHead.querySelector(".cat-sheet-close").addEventListener("click", () => { closeMenu(); catBtn.focus({ preventScroll: true }); });

  function placePopover() {
    const r = catBtn.getBoundingClientRect();
    const w = catMenu.offsetWidth || 360;
    const left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
    catMenu.style.left = left + "px";
    catMenu.style.top = (r.bottom + 10) + "px";
    catMenu.style.maxHeight = Math.max(220, window.innerHeight - r.bottom - 24) + "px";
  }
  function lockScroll() {
    lockedY = window.scrollY;
    document.documentElement.classList.add("cat-sheet-open");
  }
  function unlockScroll() {
    if (!document.documentElement.classList.contains("cat-sheet-open")) return;
    document.documentElement.classList.remove("cat-sheet-open");
    window.scrollTo(0, lockedY);
  }
  function openMenu() {
    buildMenu();
    sheetMode = sheetMQ.matches;
    menuOpen = true;
    document.body.appendChild(scrim);
    document.body.appendChild(catMenu);
    scrim.classList.add("is-portal");
    catMenu.classList.toggle("is-sheet", sheetMode);
    catMenu.classList.toggle("is-popover", !sheetMode);
    if (sheetMode) {
      catMenu.insertBefore(sheetHead, catMenu.firstChild);
      catMenu.setAttribute("role", "dialog");
      catMenu.setAttribute("aria-modal", "true");
      catMenu.setAttribute("aria-labelledby", "cat-sheet-title");
      catMenu.style.left = catMenu.style.top = catMenu.style.maxHeight = "";
      catMenu.style.transform = "";
      lockScroll();
    } else {
      if (sheetHead.parentElement === catMenu) sheetHead.remove();
      catMenu.removeAttribute("role"); catMenu.removeAttribute("aria-modal"); catMenu.removeAttribute("aria-labelledby");
    }
    catMenu.hidden = false; scrim.hidden = false;
    if (!sheetMode) placePopover();
    catBtn.setAttribute("aria-expanded", "true");
    window.dispatchEvent(new CustomEvent("mr-catmenu", { detail: { open: true } }));
    if (sheetMode) setTimeout(() => sheetHead.querySelector(".cat-sheet-close").focus({ preventScroll: true }), 60);
  }
  function closeMenu() {
    if (!menuOpen && catMenu.hidden) return;
    const wasSheet = sheetMode;
    menuOpen = false;
    catMenu.hidden = true; scrim.hidden = true;
    catMenu.classList.remove("is-sheet", "is-popover", "is-dragging");
    scrim.classList.remove("is-portal");
    catMenu.style.transform = "";
    if (sheetHead.parentElement === catMenu) sheetHead.remove();
    if (catMenu.parentElement !== catHome) catHome.appendChild(catMenu);
    if (scrim.parentElement !== $("#main")) $("#main").appendChild(scrim);
    if (wasSheet) unlockScroll();
    catBtn.setAttribute("aria-expanded", "false");
    window.dispatchEvent(new CustomEvent("mr-catmenu", { detail: { open: false } }));
  }
  catBtn.addEventListener("click", () => (catMenu.hidden ? openMenu() : closeMenu()));
  scrim.addEventListener("click", closeMenu);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuOpen) { closeMenu(); catBtn.focus({ preventScroll: true }); }
  });
  window.addEventListener("resize", () => { if (menuOpen && !sheetMode) placePopover(); });
  window.addEventListener("scroll", () => {
    if (!menuOpen || sheetMode) return;
    const r = catBtn.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) closeMenu(); else placePopover();
  }, { passive: true });
  let dragY = null, dragFrom = 0, dragDy = 0;
  catMenu.addEventListener("touchstart", (e) => {
    if (!sheetMode || !menuOpen || e.touches.length !== 1) return;
    const onHead = !!e.target.closest(".cat-sheet-head");
    if (!onHead && catMenu.scrollTop > 0) return;
    dragY = e.touches[0].clientY; dragFrom = onHead ? 0 : 1; dragDy = 0;
  }, { passive: true });
  catMenu.addEventListener("touchmove", (e) => {
    if (dragY === null) return;
    const dy = e.touches[0].clientY - dragY;
    if (dy <= 0) { if (dragFrom === 1) dragY = null; return; }
    if (dragFrom === 1 && catMenu.scrollTop > 0) { dragY = null; return; }
    dragDy = dy;
    catMenu.classList.add("is-dragging");
    catMenu.style.transform = "translateY(" + dy + "px)";
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  const endDrag = () => {
    if (dragY === null) return;
    dragY = null;
    catMenu.classList.remove("is-dragging");
    if (dragDy > 90) { closeMenu(); }
    else catMenu.style.transform = "";
  };
  catMenu.addEventListener("touchend", endDrag);
  catMenu.addEventListener("touchcancel", endDrag);

  catMenu.addEventListener("click", (e) => {
    if (e.target.closest(".cat-sheet-head")) return;
    const g = e.target.closest(".cat-group-btn");
    if (g) {
      const grp = g.parentElement;
      const wasOpen = grp.classList.contains("is-open");
      catMenu.querySelectorAll(".cat-group").forEach((x) => { x.classList.remove("is-open"); x.querySelector(".cat-group-btn").setAttribute("aria-expanded", "false"); });
      if (!wasOpen) { grp.classList.add("is-open"); g.setAttribute("aria-expanded", "true"); }
      return;
    }
    const s = e.target.closest("[data-sub]");
    if (s) {
      state.sub = s.dataset.sub || null;
      state.group = null;
      closeMenu();
      updateFilterUI();
      renderFeed();
      if (mapReady) refreshMap(true);
    }
  });
  $("#clear-filter").addEventListener("click", () => { state.sub = null; state.group = null; updateFilterUI(); renderFeed(); if (mapReady) refreshMap(true); });

  function updateFilterUI() {
    const af = $("#active-filter");
    document.querySelectorAll(".tile").forEach((t) => t.classList.toggle("is-active", t.dataset.group === state.group));
    if (state.sub) {
      af.hidden = false;
      $("#active-filter-text").textContent = state.sub;
      $("#cat-btn-label").textContent = catOf(state.sub).name;
    } else if (state.group) {
      af.hidden = false;
      $("#active-filter-text").textContent = state.group;
      $("#cat-btn-label").textContent = state.group;
    } else {
      af.hidden = true;
      $("#cat-btn-label").textContent = "All makers";
    }
  }

  // ---------- Feed ----------
  const feed = $("#feed");
  function cardHTML(m, i) {
    return `<a class="card" href="#/maker/${m.slug}" style="animation-delay:${Math.min(i, 8) * 45}ms">
      <div class="card-media">
        <img src="${img(m, 1, true)}" srcset="${srcset(m, 1)}" sizes="(min-width:1080px) 370px, (min-width:760px) 50vw, 100vw" alt="${esc(m.name)}, ${esc(m.sub)}" loading="lazy" decoding="async">
        <span class="card-index">Nº ${String(MAKERS.indexOf(m) + 1).padStart(2, "0")}</span>
        <span class="tag card-tag">${esc(m.sub)}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(m.name)}</h3>
        <p class="card-town">${I.pin}<span>${esc(m.town)}, ${esc(m.county)}</span></p>
        <p class="card-hook">${esc(m.hook)}</p>
        <div class="card-foot"><span class="card-est">Est. ${m.est}</span><span class="card-more">View profile ${I.arrow}</span></div>
      </div></a>`;
  }
  function renderFeed() {
    const list = filtered();
    $("#feed-title").textContent = state.q ? "Results for “" + state.q + "”" : (state.sub || state.group || "All makers");
    $("#feed-count").textContent = `${list.length} ${list.length === 1 ? "maker" : "makers"}`;
    feed.innerHTML = list.length ? list.map(cardHTML).join("") : '<p class="empty">' + (state.q ? "No makers match that search yet. Try honey, saddlery or cheese." : "No makers here yet.") + '</p>';
  }

  // ---------- Map ----------
  let map, mapReady = false, markers = [], userMarker = null, ring = null, activePin = null;
  function pinIcon(m, active) {
    return L.divIcon({ className: "", html: `<div class="pin ${active ? "is-active" : ""}">${PIN_SVG}<span class="pin-dot"></span><span class="pin-label">${esc(m.name)}</span></div>`, iconSize: [0, 0] });
  }
  function popupHTML(m) {
    const d = haversineMiles(state.origin, m);
    return `<a class="pop-card" href="#/maker/${m.slug}">
      <div class="pop-img"><img src="${img(m, 1, true)}" alt="${esc(m.name)}"></div>
      <div class="pop-body">
        <span class="tag">${esc(m.sub)}</span>
        <h3 class="pop-name">${esc(m.name)}</h3>
        <p class="pop-town">${esc(m.town)}, ${esc(m.county)} · ${Math.round(d)} mi</p>
        <p class="pop-hook">${esc(m.hook)}</p>
        <div class="pop-cta"><span>View profile</span><span class="pop-arrow">${I.arrow}</span></div>
      </div></a>`;
  }
  function initMap() {
    if (mapReady) return;
    map = L.map("map", { zoomControl: true, scrollWheelZoom: true, attributionControl: true }).setView([CENTRAL.lat, CENTRAL.lng], 6);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 16,
      attribution: 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}", { maxZoom: 16, pane: "overlayPane" }).addTo(map);
    map.on("popupclose", () => { if (activePin) { activePin.el && activePin.el.classList.remove("is-active"); activePin = null; } });
    map.on("zoomend moveend", () => updateClusters());
    map.on("zoomstart", () => clearClusters());
    mapReady = true;
  }
  function refreshMap(fit = true) {
    if (!mapReady) return;
    markers.forEach((x) => map.removeLayer(x.marker));
    markers = [];
    const list = filtered({ withRadius: true });
    list.forEach((m) => {
      const marker = L.marker([m.lat, m.lng], { icon: pinIcon(m), title: m.name, riseOnHover: true }).addTo(map);
      marker.bindPopup(popupHTML(m), { className: "maker-pop", closeButton: true, offset: [0, -36], maxWidth: 280, autoPanPadding: [20, 60] });
      marker.on("click", () => {
        markers.forEach((x) => { const el = x.marker.getElement(); el && el.querySelector(".pin") && el.querySelector(".pin").classList.remove("is-active"); });
        const el = marker.getElement() && marker.getElement().querySelector(".pin");
        if (el) el.classList.add("is-active");
        activePin = { el };
      });
      markers.push({ marker, m });
    });
    if (userMarker) map.removeLayer(userMarker);
    if (ring) map.removeLayer(ring);
    userMarker = null; ring = null;
    if (state.origin.isUser) {
      userMarker = L.marker([state.origin.lat, state.origin.lng], { icon: L.divIcon({ className: "", html: '<div class="user-pin"></div>', iconSize: [0, 0] }), interactive: false, zIndexOffset: -100 }).addTo(map);
    }
    if (state.radius !== "all") {
      ring = L.circle([state.origin.lat, state.origin.lng], { radius: Number(state.radius) * 1609.344, className: "radius-ring", interactive: false }).addTo(map);
    }
    $("#map-count").textContent = `${list.length} ${list.length === 1 ? "maker" : "makers"}`;
    clearClusters();
    if (fit) {
      if (state.radius !== "all" && ring) {
        map.fitBounds(ring.getBounds(), { padding: [24, 24] });
      } else if (list.length) {
        const b = L.latLngBounds(list.map((m) => [m.lat, m.lng]));
        if (state.origin.isUser) b.extend([state.origin.lat, state.origin.lng]);
        map.fitBounds(b, { padding: [50, 50], maxZoom: 9 });
      } else {
        map.setView([state.origin.lat, state.origin.lng], 7);
      }
    }
    setTimeout(updateClusters, fit ? 450 : 0);
  }
  // Overlapping pins are grouped into a small count badge so every maker stays reachable.
  let clusterMarkers = [];
  let clusterSig = "";
  function clearClusters() {
    clusterMarkers.forEach((c) => map.removeLayer(c));
    clusterMarkers = [];
    markers.forEach((x) => { const el = x.marker.getElement(); if (el) el.style.visibility = ""; });
  }
  function clusterPopupHTML(group) {
    return '<div class="cluster-list"><p class="cluster-title">' + group.length + ' makers here</p>'
      + group.map((x) => '<button type="button" class="cluster-item" data-slug="' + esc(x.m.slug) + '"><b>' + esc(x.m.name) + '</b><span>' + esc(x.m.town) + ', ' + esc(x.m.county) + ' · ' + esc(x.m.sub) + '</span></button>').join("")
      + '</div>';
  }
  function updateClusters() {
    if (!mapReady || $("#view-map").hidden) return;
    clearClusters();
    const pts = markers.map((x) => ({ x, p: map.latLngToLayerPoint(x.marker.getLatLng()) }));
    // Greedy grouping: a pin joins a group only if it overlaps that group's badge/pin centre,
    // so chains of nearby pins are not merged into one giant cluster.
    const used = new Array(pts.length).fill(false);
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      const group = [pts[i]];
      for (let j = i + 1; j < pts.length; j++) {
        if (!used[j] && pts[i].p.distanceTo(pts[j].p) < 34) { used[j] = true; group.push(pts[j]); }
      }
      out.push(group.map((q) => q.x));
    }
    // Merge groups whose badges/pins would still overlap each other.
    const centre = (g) => {
      const lat = g.reduce((a, x) => a + x.m.lat, 0) / g.length;
      const lng = g.reduce((a, x) => a + x.m.lng, 0) / g.length;
      return map.latLngToLayerPoint([lat, lng]);
    };
    const need = (a, b) => (a.length > 1 ? 23 : 17) + (b.length > 1 ? 23 : 17) + 2;
    let merged = true;
    while (merged) {
      merged = false;
      outer:
      for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) {
        if (centre(out[i]).distanceTo(centre(out[j])) < need(out[i], out[j])) {
          out[i] = out[i].concat(out[j]); out.splice(j, 1); merged = true; break outer;
        }
      }
    }
    out.forEach((group) => {
      if (group.length < 2) return;
      group.forEach((x) => { const el = x.marker.getElement(); if (el) el.style.visibility = "hidden"; });
      const lat = group.reduce((a, x) => a + x.m.lat, 0) / group.length;
      const lng = group.reduce((a, x) => a + x.m.lng, 0) / group.length;
      const cm = L.marker([lat, lng], {
        icon: L.divIcon({ className: "", html: '<div class="cluster" role="button" aria-label="' + group.length + ' makers here: ' + esc(group.map((x) => x.m.name).join(", ")) + '">' + group.length + '</div>', iconSize: [0, 0] }),
        keyboard: true, title: group.length + " makers here", zIndexOffset: 500
      }).addTo(map);
      cm.on("click", () => {
        const bounds = L.latLngBounds(group.map((x) => [x.m.lat, x.m.lng]));
        const z = map.getBoundsZoom(bounds, false, L.point(90, 90));
        if (z > map.getZoom() && map.getZoom() < 16) {
          map.fitBounds(bounds, { padding: [70, 70], maxZoom: 16 });
        } else {
          cm.bindPopup(clusterPopupHTML(group), { className: "cluster-pop", closeButton: true, offset: [0, -18] }).openPopup();
        }
      });
      clusterMarkers.push(cm);
    });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".cluster-item");
    if (b) location.hash = "#/maker/" + b.dataset.slug;
  });

  function updateLocStatus() {
    const t = $("#map-status-text"), dot = $("#loc-dot");
    if (state.origin.isUser) { t.textContent = "Centred on your location"; dot.classList.add("is-user"); $("#loc-btn").hidden = true; }
    else { t.textContent = "Centred on central England"; dot.classList.remove("is-user"); }
  }
  function locate(force = false) {
    if (!navigator.geolocation || (state.locAsked && !force)) { updateLocStatus(); return; }
    state.locAsked = true;
    $("#map-status-text").textContent = "Finding your location…";
    navigator.geolocation.getCurrentPosition((pos) => {
      state.origin = { lat: pos.coords.latitude, lng: pos.coords.longitude, isUser: true };
      updateLocStatus(); refreshMap(true);
      if (!$("#view-profile").hidden) renderProfileDistance();
    }, () => { updateLocStatus(); }, { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 });
  }
  $("#loc-btn").addEventListener("click", () => { state.locAsked = false; locate(true); });
  document.querySelectorAll(".r-btn").forEach((b) => b.addEventListener("click", () => {
    state.radius = b.dataset.radius;
    document.querySelectorAll(".r-btn").forEach((x) => { const on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-checked", String(on)); });
    refreshMap(true);
  }));

  // ---------- Maker links and moderated reviews ----------
  const REVIEW_NOTE = "Every review is read by our team before it appears, so it's fair to the maker.";
  const reviewEmail = () => REVIEW_EMAIL.trim();

  function safeWebUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    try {
      const u = new URL(value.trim());
      return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
    } catch (e) { return ""; }
  }
  function instagramUrl(value) {
    if (typeof value !== "string" || !value.trim()) return "";
    const s = value.trim();
    const full = safeWebUrl(s);
    if (full) {
      const host = new URL(full).hostname.toLowerCase();
      return host === "instagram.com" || host === "www.instagram.com" ? full : "";
    }
    const handle = s.replace(/^@/, "");
    return /^[A-Za-z0-9._]{1,30}$/.test(handle) && !/^\.+$/.test(handle)
      ? "https://www.instagram.com/" + encodeURIComponent(handle) + "/" : "";
  }
  function makerLinksHTML(m) {
    const links = [
      { kind: "instagram", label: "Instagram", href: instagramUrl(m.instagram),
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/></svg>' },
      { kind: "website", label: "Visit website", href: safeWebUrl(m.website),
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>' }
    ].filter((l) => l.href);
    if (!links.length) return "";
    return '<div class="maker-links" role="group" aria-label="Find ' + esc(m.name) + ' online">' + links.map((l) =>
      '<a class="maker-link" data-link="' + l.kind + '" href="' + esc(l.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(m.name + " — " + l.label + " (opens in a new tab)") + '">' +
      l.icon + '<span>' + l.label + '</span><svg class="maker-link-out" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg></a>'
    ).join("") + "</div>";
  }

  const STAR_PATH = "m12 3 2.75 5.58 6.15.9-4.45 4.33 1.05 6.13L12 17.04l-5.5 2.9 1.05-6.13L3.1 9.48l6.15-.9L12 3z";
  const starSVG = () => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + STAR_PATH + '"/></svg>';
  function starsHTML(rating, example = false) {
    const n = Math.max(1, Math.min(5, Math.round(Number(rating) || 1)));
    return '<span class="review-stars" role="img" aria-label="' + (example ? "Example rating: " : "") + n + ' out of 5 stars">' +
      [1, 2, 3, 4, 5].map((i) => '<span class="' + (i <= n ? "is-filled" : "") + '">' + starSVG() + "</span>").join("") + "</span>";
  }
  function reviewDate(value) {
    const s = String(value || "");
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + "T00:00:00Z" : s);
    if (Number.isNaN(d.getTime())) return esc(s);
    return '<time datetime="' + esc(s) + '">' + esc(d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })) + "</time>";
  }
  function reviewsHTML(m) {
    const reviews = Array.isArray(m.reviews) ? m.reviews.filter(Boolean) : [];
    const genuine = reviews.filter((r) => r.example !== true);
    const hasExamples = genuine.length !== reviews.length;
    const avg = genuine.length ? genuine.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / genuine.length : 0;
    const countLabel = (hasExamples ? " customer review" : " review") + (genuine.length === 1 ? "" : "s");
    return '<section class="reviews" id="reviews" aria-labelledby="reviews-title">' +
      '<h2 class="section-label" id="reviews-title">Reviews</h2>' +
      (hasExamples ? '<p class="reviews-example-note" id="reviews-example-note">Example reviews, shown to illustrate how reviews will appear.</p>' : "") +
      (reviews.length
        ? (genuine.length ? '<p class="reviews-summary">' + starsHTML(avg) + '<span><strong>' + avg.toFixed(1) + '</strong> · ' + genuine.length + countLabel + "</span></p>" : "") +
          '<ul class="review-list">' + reviews.map((r) => {
            const example = r.example === true;
            return '<li class="review-card' + (example ? " is-example" : "") + '"><div class="review-top">' +
              (example
                ? '<div class="review-rating-group">' + starsHTML(r.rating, true) + '<span class="review-example-tag">Example review</span></div>'
                : starsHTML(r.rating)) +
              '<span class="review-date">' + reviewDate(r.date) + "</span></div>" +
              '<blockquote>' + esc(r.text || "") + "</blockquote>" +
              '<p class="review-author"><strong>' + esc(r.name || "") + "</strong>" + (r.town ? "<span>" + esc(r.town) + "</span>" : "") + "</p></li>";
          }).join("") + "</ul>"
        : '<div class="reviews-empty"><p class="reviews-empty-title">No reviews yet</p><p>Have you visited or bought from ' + esc(m.name) + "? We'd love to hear how it went.</p></div>") +
      '<div class="reviews-invite"><button type="button" class="btn reviews-open" id="leave-review" aria-haspopup="dialog">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5z"/></svg>Leave a review</button>' +
      '<p>' + esc(REVIEW_NOTE) + "</p></div></section>";
  }

  let reviewDialog = null;
  function destroyReviewDialog() {
    if (!reviewDialog) return;
    const d = reviewDialog;
    reviewDialog = null;
    if (d.open) d.close();
    d.remove();
    document.body.classList.remove("review-open");
  }

  function initReviews(m) {
    const opener = $("#leave-review");
    if (!opener) return;
    const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    const close = () => {
      const d = reviewDialog;
      if (!d) return;
      if (d.open) d.close();
      document.body.classList.remove("review-open");
      if (opener.isConnected) opener.focus({ preventScroll: true });
    };

    function build() {
      const d = document.createElement("dialog");
      d.className = "review-dialog";
      d.id = "review-dialog";
      d.setAttribute("aria-labelledby", "review-dialog-title");
      const enabled = Boolean(reviewEmail());
      d.innerHTML =
        '<div class="review-dialog-head"><div><p class="review-dialog-eyebrow">' + esc(m.name) + '</p><h2 id="review-dialog-title" tabindex="-1">Leave a review</h2></div>' +
        '<button type="button" class="review-close" aria-label="Close review form">' + closeIcon + "</button></div>" +
        '<p class="review-moderation" id="review-moderation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.8 7.5 9.5 4.4-1.7 7.5-4.9 7.5-9.5V6L12 3z"/><path d="m8.8 12 2.2 2.2 4.3-4.4"/></svg><span>' + esc(REVIEW_NOTE) + "</span></p>" +
        '<form class="review-form" id="review-form" novalidate aria-describedby="review-moderation">' +
        '<fieldset class="review-fields" id="review-fields">' +
        '<div class="review-grid">' +
        '<div class="review-field"><label for="review-name">Your name</label><input id="review-name" name="name" type="text" autocomplete="name" maxlength="80" required></div>' +
        '<div class="review-field"><label for="review-email">Email <span>(optional)</span></label><input id="review-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" aria-describedby="review-email-help"><p class="review-help" id="review-email-help">Only used if we need to contact you. Never published.</p></div>' +
        "</div>" +
        '<fieldset class="rating-field" id="review-rating"><legend>Your rating</legend><div class="rating-options">' +
        [1, 2, 3, 4, 5].map((i) => '<label class="rating-option"><input type="radio" name="rating" value="' + i + '" required aria-label="' + i + (i === 1 ? " star" : " stars") + '"><span>' + starSVG() + "</span></label>").join("") +
        '<span class="rating-text" id="rating-text" aria-hidden="true"></span></div></fieldset>' +
        '<div class="review-field"><label for="review-text">Your review</label><textarea id="review-text" name="review" rows="4" minlength="10" maxlength="1500" required aria-describedby="review-count"></textarea><p class="review-help review-count" id="review-count">0 / 1,500</p></div>' +
        '<div class="review-honeypot" aria-hidden="true"><label for="review-honey">Leave this field empty</label><input id="review-honey" name="_honey" type="text" tabindex="-1" autocomplete="off"></div>' +
        '<label class="review-consent" for="review-consent"><input id="review-consent" name="consent" type="checkbox" required><span>I agree that, if approved, my name and review may be published on The Makers\' Register. I confirm this review is based on my own experience.</span></label>' +
        "</fieldset>" +
        '<p class="review-status" id="review-status" role="status" aria-live="polite" tabindex="-1" hidden></p>' +
        '<div class="review-form-actions">' +
        (enabled
          ? '<button type="submit" class="btn review-submit" id="review-submit">Send review</button>'
          : '<p class="review-soon" id="review-soon"><strong>Reviews open soon</strong><span>You can look at the form now, but reviews cannot be sent yet.</span></p>') +
        '<button type="button" class="btn review-cancel" id="review-cancel">Close</button></div>' +
        "</form>";
      document.body.appendChild(d);

      const form = $("#review-form", d);
      const fields = $("#review-fields", d);
      const status = $("#review-status", d);
      const submit = $("#review-submit", d);
      const name = $("#review-name", d), email = $("#review-email", d), text = $("#review-text", d), consent = $("#review-consent", d);
      let sending = false, sent = false;

      const setStatus = (message, kind) => {
        status.textContent = message;
        status.hidden = !message;
        status.className = "review-status" + (kind ? " is-" + kind : "");
        status.setAttribute("role", kind === "error" ? "alert" : "status");
      };

      d.querySelectorAll(".review-close, #review-cancel").forEach((b) => b.addEventListener("click", close));
      d.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
      let downOutside = false;
      const outside = (e) => {
        if (e.target !== d) return false;
        const r = d.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      d.addEventListener("pointerdown", (e) => { downOutside = outside(e); });
      d.addEventListener("click", (e) => { if (downOutside && outside(e)) close(); downOutside = false; });

      const ratings = Array.from(d.querySelectorAll('input[name="rating"]'));
      const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
      ratings.forEach((r) => r.addEventListener("change", () => {
        const n = Number(r.value);
        ratings.forEach((x) => x.closest("label").classList.toggle("is-filled", Number(x.value) <= n));
        $("#rating-text", d).textContent = words[n];
      }));
      text.addEventListener("input", () => { $("#review-count", d).textContent = text.value.length.toLocaleString("en-GB") + " / 1,500"; });
      const clearInvalid = (e) => { if (e.target.removeAttribute) e.target.removeAttribute("aria-invalid"); };
      form.addEventListener("input", clearInvalid);
      form.addEventListener("change", clearInvalid);

      const invalid = (el, message) => {
        el.setAttribute("aria-invalid", "true");
        setStatus(message, "error");
        el.focus();
      };

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (sending || sent) return;
        const recipient = reviewEmail();
        if (!recipient) { setStatus("Reviews open soon. Your review has not been sent.", "error"); return; }
        form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
        const selected = d.querySelector('input[name="rating"]:checked');
        if (!name.value.trim()) return invalid(name, "Please enter your name.");
        if (email.value.trim() && !email.checkValidity()) return invalid(email, "Please enter a valid email address, or leave it empty.");
        if (!selected) return invalid(ratings[0], "Please choose a star rating.");
        if (text.value.trim().length < 10) return invalid(text, "Please write a review of at least 10 characters.");
        if (!consent.checked) return invalid(consent, "Please tick the box to agree to your review being published if approved.");
        if ($("#review-honey", d).value) {
          setStatus("Your review could not be sent. Please close the form and try again.", "error");
          status.focus();
          return;
        }

        const payload = {
          maker: m.name,
          maker_profile: location.origin + location.pathname + "#/maker/" + m.slug,
          name: name.value.trim(),
          rating: Number(selected.value),
          message: text.value.trim(),
          consent: "Yes — the reviewer agreed to publication of their name and review if approved.",
          _subject: "Review for moderation: " + m.name,
          _template: "table",
          _honey: ""
        };
        if (email.value.trim()) payload.email = email.value.trim();

        sending = true;
        fields.disabled = true;
        submit.disabled = true;
        submit.textContent = "Sending…";
        setStatus("Sending your review…", "");
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 20000);
        try {
          const res = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(recipient).replace(/%40/g, "@"), {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(payload),
            signal: ctrl.signal
          });
          let data = null;
          try { data = await res.json(); } catch (err) { data = null; }
          const note = data && typeof data.message === "string" ? data.message : "";
          const accepted = data && (data.success === true || data.success === "true") && !/activat/i.test(note);
          if (!res.ok || !accepted) {
            const err = new Error("Review not accepted");
            err.rejected = true;
            throw err;
          }
          sent = true;
          fields.hidden = true;
          submit.remove();
          $("#review-cancel", d).textContent = "Done";
          setStatus("Thank you. Your review has been sent to our team and will appear only if it is approved.", "success");
        } catch (err) {
          if (err && err.rejected) {
            setStatus("Your review could not be sent. Please try again later. Your text is still here.", "error");
          } else {
            setStatus("We couldn't confirm that your review was sent. Please check your connection and try again. Your text is still here.", "error");
          }
        } finally {
          clearTimeout(timer);
          sending = false;
          if (!sent) {
            fields.disabled = false;
            submit.disabled = false;
            submit.textContent = "Send review";
          }
          if (d.open) {
            status.focus({ preventScroll: true });
            status.scrollIntoView({ block: "nearest" });
          }
        }
      });
      return d;
    }

    opener.addEventListener("click", () => {
      if (!reviewDialog) reviewDialog = build();
      closeThemePop(false);
      if (!reviewDialog.open) reviewDialog.showModal();
      document.body.classList.add("review-open");
      $("#review-dialog-title", reviewDialog).focus({ preventScroll: true });
    });
  }

  // ---------- Profile ----------
  const profileEl = $("#view-profile");
  let currentProfile = null;
  function renderProfile(m) {
    destroyReviewDialog();
    currentProfile = m;
    const n = m.photoCount || 4;
    const slide = (k, clone) => '<figure class="g-slide' + (clone ? " is-clone" : "") + '"' + (clone ? ' aria-hidden="true"' : "") + '><img src="' + img(m, k + 1) + '" srcset="' + srcset(m, k + 1) + '" sizes="(min-width:760px) 62vw, 92vw" alt="' + (clone ? "" : esc(m.name) + " — photograph " + (k + 1) + " of " + n) + '" ' + (k || clone ? 'loading="lazy"' : 'fetchpriority="high"') + ' decoding="async" draggable="false"></figure>';
    const slides = (n > 1 ? slide(n - 1, true) : "") + Array.from({ length: n }, (_, k) => slide(k, false)).join("") + (n > 1 ? slide(0, true) : "");
    const years = new Date().getFullYear() - m.est;
    const related = MAKERS.filter((x) => x.slug !== m.slug && (x.sub === m.sub || x.cat === m.cat)).sort((a, b) => (b.sub === m.sub) - (a.sub === m.sub)).slice(0, 4);
    profileEl.innerHTML = `<article class="profile">
      <div class="profile-top"><button class="back" id="back-btn">${I.back}<span>Back to the Register</span></button></div>
      <div class="gallery" id="gallery" role="region" aria-roledescription="carousel" aria-label="Photographs of ${esc(m.name)}">
        <div class="gallery-viewport" id="g-viewport" tabindex="0" aria-label="Photograph gallery. Use the left and right arrow keys to change photograph.">
          <div class="gallery-track" id="g-track">${slides}</div>
        </div>
        ${n > 1 ? '<button type="button" class="g-arrow g-prev" id="g-prev" aria-label="Previous photograph">' + CHEV_L + '</button><button type="button" class="g-arrow g-next" id="g-next" aria-label="Next photograph">' + CHEV_R + '</button>' : ""}
        <span class="g-count" id="g-count" aria-live="polite">1 / ${n}</span>
        <div class="g-dots" id="g-dots">${Array.from({ length: n }, (_, k) => '<button type="button" class="' + (k ? "" : "on") + '" aria-label="Show photograph ' + (k + 1) + ' of ' + n + '" aria-current="' + (k ? "false" : "true") + '"></button>').join("")}</div>
      </div>
      <div class="p-body">
        <div class="p-tags"><span class="tag">${esc(m.cat)}</span><span class="tag">${esc(m.sub)}</span></div>
        <h1 class="p-name">${esc(m.name)}</h1>
        <p class="p-place">${I.pin}<span>${esc(m.town)}, ${esc(m.county)}</span></p>
        <p class="p-hook">${esc(m.hook)}</p>
        <dl class="facts">
          <div class="fact"><dt>Established</dt><dd>${m.est}</dd></div>
          <div class="fact"><dt>Years of craft</dt><dd>${years}</dd></div>
          <div class="fact"><dt>County</dt><dd style="font-size:${m.county.length > 12 ? "18px" : "22px"}">${esc(m.county)}</dd></div>
        </dl>
        <h2 class="section-label">The story</h2>
        <p class="story">${esc(m.story)}</p>
        <h2 class="section-label">What they offer</h2>
        <ul class="sells">${m.sells.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <div class="visit">
          <h2 class="section-label">Find them</h2>
          <p class="visit-address"><a href="${mapsUrl(m)}" target="_blank" rel="noopener" style="text-decoration:none">${esc(m.address)}</a></p>
          <p class="visit-dist" id="visit-dist"></p>
          <div class="visit-actions">
            <a class="btn btn-gold" href="${directionsUrl(m)}" target="_blank" rel="noopener">${I.car}Drive there</a>
            <a class="btn btn-ghost" href="${directionsUrl(m)}" target="_blank" rel="noopener">${I.nav}Get directions</a>
          </div>
          ${makerLinksHTML(m)}
          <p class="visit-coords">${m.lat.toFixed(4)}° N · ${Math.abs(m.lng).toFixed(4)}° ${m.lng < 0 ? "W" : "E"}</p>
        </div>
        ${reviewsHTML(m)}
      </div>
      ${related.length ? `<div class="more"><h2 class="section-label">More from the Register</h2><div class="more-row">
        ${related.map((r) => `<a class="more-card" href="#/maker/${r.slug}"><div class="m-img"><img src="${img(r, 1, true)}" alt="${esc(r.name)}" loading="lazy"></div><div class="m-body"><span class="tag">${esc(r.sub)}</span><h3>${esc(r.name)}</h3><p>${esc(r.town)}, ${esc(r.county)}</p></div></a>`).join("")}
      </div></div>` : ""}
    </article>`;
    renderProfileDistance();
    initGallery(m, n);
    initReviews(m);
    $("#back-btn").addEventListener("click", () => {
      if (history.state && history.state.fromApp) history.back();
      else location.hash = state.view === "map" ? "#/map" : "#/";
    });
    document.title = `${m.name} · The Makers' Register`;
  }

  // ---------- Profile gallery carousel ----------
  let galleryCtl = null;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)");
  const CHEV_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  const CLOSE_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function initGallery(m, n) {
    if (galleryCtl) { galleryCtl.destroy(); galleryCtl = null; }
    const gallery = $("#gallery"), vp = $("#g-viewport"), track = $("#g-track");
    const dots = [...$("#g-dots").children];
    const count = $("#g-count");
    const ac = new AbortController();
    const on = (el, ev, fn, opt = {}) => el.addEventListener(ev, fn, { ...opt, signal: ac.signal });
    const multi = n > 1;
    // track children: [clone of last] real 0..n-1 [clone of first]; pos is index into children
    let pos = multi ? 1 : 0;
    let animating = false;
    let lb = null;

    const real = () => multi ? ((pos - 1) % n + n) % n : 0;
    const slides = () => [...track.children];
    function offsetFor(p, drag = 0) {
      const s = slides()[p];
      if (!s) return 0;
      return vp.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2) + drag;
    }
    function setX(x, animate) {
      track.style.transition = animate && !REDUCED.matches ? "" : "none";
      track.style.transform = `translate3d(${x}px,0,0)`;
      if (!animate) { void track.offsetWidth; track.style.transition = ""; }
    }
    function paint() {
      const r = real();
      count.textContent = `${r + 1} / ${n}`;
      dots.forEach((d, k) => { d.classList.toggle("on", k === r); d.setAttribute("aria-current", k === r ? "true" : "false"); });
      slides().forEach((s, k) => s.classList.toggle("is-current", k === pos));
      if (lb) lb.sync();
    }
    function settle() {
      // after moving onto a clone, silently jump to the matching real slide
      if (multi && pos === 0) pos = n;
      else if (multi && pos === n + 1) pos = 1;
      setX(offsetFor(pos), false);
      animating = false;
    }
    function moveTo(p, animate = true) {
      pos = p;
      animating = animate && !REDUCED.matches;
      setX(offsetFor(pos), animate);
      if (!animating) settle();
      paint();
    }
    on(track, "transitionend", (e) => { if (e.target === track && e.propertyName === "transform") settle(); });

    function step(dir) {
      if (!multi) return;
      if (animating) settle();
      // keep pos within the clone range
      if (pos <= 0) pos = n; else if (pos >= n + 1) pos = 1;
      setX(offsetFor(pos), false);
      moveTo(pos + dir, true);
    }
    function goTo(k) {
      if (!multi) return;
      if (animating) settle();
      moveTo(k + 1, true);
    }

    // ----- autoplay -----
    let timer = null, hover = false, focused = false, touching = false, holdUntil = 0;
    function stopTimer() { if (timer) { clearTimeout(timer); timer = null; } }
    function schedule(delay = 5000) {
      stopTimer();
      if (!multi || REDUCED.matches) return;
      timer = setTimeout(tick, delay);
    }
    function tick() {
      timer = null;
      const now = Date.now();
      if (document.hidden || hover || focused || touching || lb || now < holdUntil) {
        const wait = now < holdUntil ? Math.max(250, holdUntil - now) : 700;
        schedule(wait);
        return;
      }
      step(1);
      schedule(5000);
    }
    function manual() { holdUntil = Date.now() + 10000; schedule(10000); }

    // ----- arrows, dots, keyboard -----
    if (multi) {
      on($("#g-prev"), "click", () => { step(-1); manual(); });
      on($("#g-next"), "click", () => { step(1); manual(); });
    }
    dots.forEach((d, k) => on(d, "click", () => { goTo(k); manual(); }));
    on(gallery, "keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); manual(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); step(1); manual(); }
    });
    on(gallery, "pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    on(gallery, "pointerleave", (e) => { if (e.pointerType === "mouse") hover = false; });
    on(gallery, "focusin", (e) => { focused = !!(e.target.matches && e.target.matches(":focus-visible")); });
    on(gallery, "focusout", (e) => { if (!gallery.contains(e.relatedTarget)) focused = false; });
    on(document, "visibilitychange", () => { if (!document.hidden) schedule(5000); });

    // ----- drag / swipe (shared by gallery and lightbox) -----
    function draggable(el, opts) {
      let id = null, x0 = 0, y0 = 0, dx = 0, t0 = 0, axis = null, moved = false;
      on(el, "pointerdown", (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        if (e.target.closest("button")) return;
        id = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = Date.now(); axis = null; moved = false;
        touching = true;
      });
      on(el, "pointermove", (e) => {
        if (e.pointerId !== id) return;
        const mx = e.clientX - x0, my = e.clientY - y0;
        if (!axis && (Math.abs(mx) > 8 || Math.abs(my) > 8)) {
          axis = Math.abs(mx) > Math.abs(my) ? "x" : "y";
          if (axis === "x") { try { el.setPointerCapture(id); } catch (_) {} if (animating) settle(); }
        }
        if (axis === "x") {
          dx = mx; moved = true;
          opts.drag(dx);
        }
      });
      const end = (e) => {
        if (e.pointerId !== id) return;
        id = null; touching = false;
        const dt = Date.now() - t0;
        if (axis === "x" && moved) {
          const w = el.clientWidth;
          const flick = Math.abs(dx) > 30 && dt < 300;
          const far = Math.abs(dx) > Math.min(90, w * 0.18);
          opts.release(far || flick ? (dx < 0 ? 1 : -1) : 0);
          manual();
          suppressClick = true; setTimeout(() => { suppressClick = false; }, 350);
        } else if (!axis && e.type === "pointerup" && opts.tap) {
          opts.tap(e);
        }
      };
      on(el, "pointerup", end);
      on(el, "pointercancel", end);
      on(window, "pointerup", end);
      on(window, "pointercancel", end);
      on(el, "dragstart", (e) => e.preventDefault());
    }
    let suppressClick = false;
    draggable(vp, {
      drag: (dx) => { if (multi) setX(offsetFor(pos, dx * (Math.abs(dx) > vp.clientWidth ? 1 : 1)), false); },
      release: (dir) => { if (!multi) return; if (dir) { setX(offsetFor(pos), false); moveTo(pos + dir, true); } else moveTo(pos, true); },
      tap: () => openLightbox()
    });
    on(vp, "click", (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } });

    // ----- lightbox -----
    function openLightbox() {
      if (lb) return;
      const root = document.createElement("div");
      root.className = "lightbox";
      root.setAttribute("role", "dialog");
      root.setAttribute("aria-modal", "true");
      root.setAttribute("aria-label", `${m.name} photographs`);
      root.innerHTML = `
        <button type="button" class="lb-close" aria-label="Close photographs">${CLOSE_X}</button>
        <div class="lb-stage" id="lb-stage">
          ${Array.from({ length: n }, (_, k) => `<figure class="lb-slide"><img src="${img(m, k + 1)}" alt="${esc(m.name)} — photograph ${k + 1} of ${n}" decoding="async"></figure>`).join("")}
        </div>
        ${multi ? `<button type="button" class="g-arrow lb-prev" aria-label="Previous photograph">${CHEV_L}</button>
        <button type="button" class="g-arrow lb-next" aria-label="Next photograph">${CHEV_R}</button>` : ""}
        <div class="lb-foot"><span class="lb-count"></span>
          ${multi ? `<div class="g-dots lb-dots">${Array.from({ length: n }, (_, k) => `<button type="button" aria-label="Show photograph ${k + 1} of ${n}"></button>`).join("")}</div>` : ""}
        </div>`;
      document.body.appendChild(root);
      document.body.classList.add("lb-open");
      const stage = root.querySelector(".lb-stage");
      const lbSlides = [...stage.children];
      const lbDots = [...root.querySelectorAll(".lb-dots button")];
      const lbCount = root.querySelector(".lb-count");
      let lx = 0;
      const show = (animate = true) => {
        const r = real();
        lbSlides.forEach((s, k) => { s.classList.toggle("on", k === r); });
        lbDots.forEach((d, k) => { d.classList.toggle("on", k === r); d.setAttribute("aria-current", k === r ? "true" : "false"); });
        lbCount.textContent = `${r + 1} / ${n}`;
        stage.style.transition = animate ? "" : "none";
        stage.style.transform = `translate3d(${lx}px,0,0)`;
      };
      lb = {
        sync: () => { lx = 0; show(true); },
        close: () => closeLightbox()
      };
      show(false);
      requestAnimationFrame(() => root.classList.add("is-open"));
      const prev = root.querySelector(".lb-prev"), next = root.querySelector(".lb-next");
      if (prev) prev.addEventListener("click", () => { step(-1); manual(); });
      if (next) next.addEventListener("click", () => { step(1); manual(); });
      lbDots.forEach((d, k) => d.addEventListener("click", () => { goTo(k); manual(); }));
      root.querySelector(".lb-close").addEventListener("click", closeLightbox);
      root.addEventListener("click", (e) => { if (e.target === root || e.target === stage || e.target.classList.contains("lb-slide")) { if (!suppressClick) closeLightbox(); } });
      draggable(stage, {
        drag: (dx) => { lx = dx; stage.style.transition = "none"; stage.style.transform = `translate3d(${dx}px,0,0)`; lbSlides.forEach(s => s.style.opacity = ""); },
        release: (dir) => {
          lx = 0;
          stage.style.transition = "";
          if (dir && multi) step(dir); else show(true);
        },
        tap: (e) => { if (e.target.tagName !== "IMG") closeLightbox(); }
      });
      lbKey = (e) => {
        if (e.key === "Escape") { e.preventDefault(); closeLightbox(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); manual(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); step(1); manual(); }
        else if (e.key === "Tab") {
          const f = [...root.querySelectorAll("button")];
          const i = f.indexOf(document.activeElement);
          e.preventDefault();
          f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
        }
      };
      document.addEventListener("keydown", lbKey);
      root.querySelector(".lb-close").focus({ preventScroll: true });
    }
    let lbKey = null, opener = null;
    function closeLightbox() {
      if (!lb) return;
      const root = document.querySelector(".lightbox");
      document.removeEventListener("keydown", lbKey);
      lb = null;
      root.classList.remove("is-open");
      document.body.classList.remove("lb-open");
      setTimeout(() => root.remove(), REDUCED.matches ? 0 : 350);
      vp.focus({ preventScroll: true });
      schedule(5000);
    }

    // resize
    on(window, "resize", () => { if (animating) settle(); setX(offsetFor(pos), false); });

    setX(offsetFor(pos), false);
    paint();
    schedule(5000);

    galleryCtl = {
      destroy() {
        stopTimer();
        ac.abort();
        if (lb) { const root = document.querySelector(".lightbox"); document.removeEventListener("keydown", lbKey); if (root) root.remove(); document.body.classList.remove("lb-open"); lb = null; }
      }
    };
  }

  function renderProfileDistance() {
    const el = $("#visit-dist");
    if (!el || !currentProfile) return;
    const d = Math.round(haversineMiles(state.origin, currentProfile));
    el.textContent = `About ${d} miles from ${state.origin.isUser ? "your location" : "central England"}`;
  }

  // ---------- Routing ----------
  const views = { list: $("#view-list"), map: $("#view-map"), profile: profileEl };
  function setToggle(view) {
    // view: "list" | "map" | null (null = neither active, used on profiles opened directly)
    $("#btn-list").classList.toggle("is-active", view === "list");
    $("#btn-map").classList.toggle("is-active", view === "map");
    $("#btn-list").setAttribute("aria-selected", String(view === "list"));
    $("#btn-map").setAttribute("aria-selected", String(view === "map"));
  }
  function show(view) {
    Object.entries(views).forEach(([k, el]) => { el.hidden = k !== view; });
    $("#filterbar").hidden = view === "profile";
    const fb = $("#filterbar");
    if (view === "map") { const mp = $(".map-panel"); if (fb.parentElement !== mp) mp.insertBefore(fb, mp.firstChild); }
    else { const fa = $("#feed-anchor"); if (fb.nextElementSibling !== fa) fa.parentElement.insertBefore(fb, fa); }
    setToggle(view === "profile" ? profileFrom : view);
  }
  let lastRoute = null;
  // The view ("list" or "map") a profile was opened from; null when opened directly.
  let profileFrom = null;
  function route() {
    closeMenu();
    destroyReviewDialog();
    const h = location.hash || "#/";
    const m = h.match(/^#\/maker\/([\w-]+)/);
    if (m && bySlug(m[1])) {
      if (lastRoute === "list" || lastRoute === "map") profileFrom = lastRoute;
      else if (lastRoute !== "profile") profileFrom = null;
      show("profile");
      renderProfile(bySlug(m[1]));
      window.scrollTo(0, 0);
      lastRoute = "profile";
      return;
    }
    if (galleryCtl) { galleryCtl.destroy(); galleryCtl = null; }
    const wantMap = /^#\/map/.test(h);
    const wantDiscover = h === "#discover";
    show(wantMap ? "map" : "list");
    document.title = "The Makers' Register · Trusted makers across England";
    if (wantMap) {
      state.view = "map";
      initMap();
      setTimeout(() => { map.invalidateSize(); refreshMap(true); }, 30);
      if (!state.locAsked) locate();
    } else {
      state.view = "list";
      if (lastRoute === "profile") window.scrollTo(0, state.scrollY);
    }
    if (lastRoute !== "profile" && !wantMap && !wantDiscover) window.scrollTo(0, 0);
    if (wantDiscover) setTimeout(() => { const d = $("#discover"); window.scrollTo({ top: d.getBoundingClientRect().top + window.scrollY - topbarEl.offsetHeight, behavior: reduceMotion ? "auto" : "smooth" }); }, 30);
    lastRoute = wantMap ? "map" : "list";
  }
  feed.addEventListener("click", () => { state.scrollY = window.scrollY; });
  $("#btn-map").addEventListener("click", () => { if (location.hash !== "#/map") location.hash = "#/map"; else route(); });
  window.addEventListener("hashchange", route);
  // remember where a profile was opened from
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#/maker/"]');
    if (a && !location.hash.startsWith("#/maker/")) { state.scrollY = window.scrollY; history.replaceState({ fromApp: false }, ""); }
  }, true);


  // ---------- Homepage: hero, search, tiles, spotlight ----------
  state.q = "";
  state.group = null;
  const heroEl = $("#hero");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hero slideshow: first image only is preloaded; the rest load after the page is idle.
  (function heroSlides(){
    const slides = [...heroEl.querySelectorAll(".hero-slide")];
    const loadRest = () => slides.forEach((s) => {
      if (!s.dataset.src || s.querySelector("img")) return;
      const im = document.createElement("img");
      im.alt = ""; im.decoding = "async";
      im.srcset = s.dataset.src + "-sm.webp 640w, " + s.dataset.src + ".webp 1200w";
      im.sizes = "100vw";
      im.src = s.dataset.src + "-sm.webp";
      s.appendChild(im);
    });
    if ("requestIdleCallback" in window) requestIdleCallback(loadRest, { timeout: 3000 }); else setTimeout(loadRest, 1800);
    window.addEventListener("load", () => setTimeout(loadRest, 800));
    if (reduceMotion || slides.length < 2) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden || $("#view-list").hidden) return;
      const next = slides[(i + 1) % slides.length];
      if (!next.querySelector("img")) return;
      slides[i].classList.remove("is-active");
      const im = next.querySelector("img");
      im.style.animation = "none"; void im.offsetWidth; im.style.animation = "";
      next.classList.add("is-active");
      i = (i + 1) % slides.length;
    }, 6500);
  })();

  // Rotating example placeholder
  (function rotatingPlaceholder(){
    const rot = $("#hs-rot"), input = $("#hero-q");
    const examples = ["honey", "saddlery", "a blacksmith", "cheese", "a roofer", "pottery", "flowers", "a chair maker"];
    const base = "What are you looking for? ";
    let k = 0;
    const paint = () => { rot.innerHTML = '<span><span class="hs-long">'  + base + '</span><span class="hs-short">Try </span><em>' + examples[k] + '…</em></span>'; };
    paint();
    if (reduceMotion) return;
    setInterval(() => {
      if (document.hidden || input.value || document.activeElement === input) return;
      rot.classList.add("is-out");
      setTimeout(() => { k = (k + 1) % examples.length; paint(); rot.classList.remove("is-out"); }, 460);
    }, 2800);
  })();

  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function matchesQuery(m, q) {
    const hay = norm([m.name, m.town, m.county, m.cat, m.sub, m.hook, (m.sells || []).join(" ")].join(" "));
    const words = norm(q).split(/\s+/).filter(Boolean).map((w) => w.replace(/^(a|an|the)$/, "")).filter(Boolean);
    return words.every((w) => hay.includes(w) || (w.endsWith("s") && hay.includes(w.slice(0, -1))) || hay.includes(w.replace(/er$/, "")));
  }

  function scrollToFeed() {
    const el = $("#feed-anchor");
    const fb = $("#filterbar");
    const fbH = fb && fb.offsetParent !== null ? fb.offsetHeight : 0;
    const top = el.getBoundingClientRect().top + window.scrollY - ($("#topbar").offsetHeight + fbH + 8);
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }
  const heroForm = $("#hero-search"), heroQ = $("#hero-q"), hsClear = $("#hs-clear");
  function applySearch(scroll) {
    state.q = heroQ.value.trim();
    heroForm.classList.toggle("has-value", !!heroQ.value);
    hsClear.hidden = !heroQ.value;
    renderFeed();
    if (mapReady) refreshMap(true);
    if (scroll && state.q) scrollToFeed();
  }
  heroForm.addEventListener("submit", (e) => { e.preventDefault(); heroQ.blur(); applySearch(true); });
  let qTimer = null;
  heroQ.addEventListener("input", () => {
    heroForm.classList.toggle("has-value", !!heroQ.value);
    hsClear.hidden = !heroQ.value;
    clearTimeout(qTimer);
    qTimer = setTimeout(() => applySearch(false), 180);
  });
  hsClear.addEventListener("click", () => { heroQ.value = ""; applySearch(false); heroQ.focus(); });

  document.querySelectorAll(".tile").forEach((t) => t.addEventListener("click", () => {
    const g = t.dataset.group;
    state.group = state.group === g ? null : g;
    state.sub = null;
    updateFilterUI(); renderFeed(); if (mapReady) refreshMap(true);
    scrollToFeed();
  }));

  // Transparent header while the hero is behind it
  // Header state: transparent dark scrim while the hero is behind it, solid otherwise.
  const topbarEl = $("#topbar");
  function setHeaderH() {
    document.documentElement.style.setProperty("--header-h", topbarEl.offsetHeight + "px");
  }
  function setOverHero(over) {
    document.documentElement.classList.toggle("over-hero", over);
    topbarEl.classList.toggle("is-over", over);
  }
  function updateHeader() {
    const onList = !$("#view-list").hidden;
    const hb = heroEl.getBoundingClientRect().bottom;
    setOverHero(onList && hb > topbarEl.offsetHeight + 4);
  }
  let heroIO = null;
  function observeHero() {
    if (!("IntersectionObserver" in window)) { window.addEventListener("scroll", updateHeader, { passive: true }); updateHeader(); return; }
    if (heroIO) heroIO.disconnect();
    heroIO = new IntersectionObserver(() => updateHeader(), { rootMargin: "-" + (topbarEl.offsetHeight + 4) + "px 0px 0px 0px", threshold: [0, 0.01] });
    heroIO.observe(heroEl);
    updateHeader();
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", () => { setHeaderH(); observeHero(); });
  window.addEventListener("hashchange", () => setTimeout(() => { setHeaderH(); updateHeader(); }, 0));
  if ("ResizeObserver" in window) new ResizeObserver(() => setHeaderH()).observe(topbarEl);
  setHeaderH();

  function scrollToFeedTop() {
    const el = $("#feed-anchor");
    const fb = $("#filterbar");
    const fbH = fb && fb.offsetParent !== null ? fb.offsetHeight : 0;
    const top = el.getBoundingClientRect().top + window.scrollY - topbarEl.offsetHeight - fbH - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
  }
  let pendingFeedScroll = false;
  $("#btn-list").addEventListener("click", () => {
    if (!$("#view-list").hidden) { scrollToFeedTop(); return; }
    pendingFeedScroll = true;
    if (location.hash !== "#/") location.hash = "#/"; else route();
    setTimeout(() => { if (pendingFeedScroll) { pendingFeedScroll = false; scrollToFeedTop(); } }, 60);
  });

  // Scroll reveal
  const revealIO = "IntersectionObserver" in window && !reduceMotion ? new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function watchReveals() {
    document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => { if (revealIO) revealIO.observe(el); else el.classList.add("is-in"); });
  }

  renderFeed();
  updateFilterUI();
  // "Scroll to explore" cue: scroll to the categories without changing the route hash.
  const heroScroll = $(".hero-scroll");
  if (heroScroll) heroScroll.addEventListener("click", (e) => {
    e.preventDefault();
    const d = $("#discover");
    const top = d.getBoundingClientRect().top + window.scrollY - topbarEl.offsetHeight;
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  });
  if (location.hash === "#discover") setTimeout(() => { const d = $("#discover"); window.scrollTo(0, d.getBoundingClientRect().top + window.scrollY - topbarEl.offsetHeight); }, 50);

  route();
  observeHero();
  watchReveals();

  // ---------- Colour themes ----------
  const THEMES = {
    espresso: { dark: "#2A1E16" },
    oxblood: { dark: "#4A1C1F" },
    olive: { dark: "#4A4429" }
  };
  function currentTheme() {
    const t = document.documentElement.getAttribute("data-theme");
    return t && THEMES[t] ? t : "espresso";
  }
  function applyTheme(name, animate) {
    if (!THEMES[name]) name = "espresso";
    const root = document.documentElement;
    if (animate) {
      root.classList.add("theme-anim");
      clearTimeout(applyTheme.t);
      applyTheme.t = setTimeout(() => root.classList.remove("theme-anim"), 700);
    }
    if (name === "espresso") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", name);
    try { localStorage.setItem("mr-theme", name); } catch (e) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEMES[name].dark);
    document.querySelectorAll(".theme-opt").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themeChoice === name)));
  }
  const themeBtn = $("#theme-btn"), themePop = $("#theme-pop");
  function closeThemePop(focus) {
    if (themePop.hidden) return;
    themePop.hidden = true;
    themeBtn.setAttribute("aria-expanded", "false");
    if (focus) themeBtn.focus();
  }
  themeBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = themePop.hidden;
    if (open) closeMenu();
    themePop.hidden = !open;
    themeBtn.setAttribute("aria-expanded", String(open));
    if (open) { const c = themePop.querySelector('[aria-checked="true"]') || themePop.querySelector(".theme-opt"); c.focus(); }
  });
  themePop.addEventListener("click", (e) => {
    const b = e.target.closest(".theme-opt");
    if (!b) return;
    applyTheme(b.dataset.themeChoice, true);
  });
  themePop.addEventListener("keydown", (e) => {
    const opts = [...themePop.querySelectorAll(".theme-opt")];
    const i = opts.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".theme-wrap")) closeThemePop(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeThemePop(true); });
  $("#cat-btn").addEventListener("click", () => closeThemePop(false));
  applyTheme(currentTheme(), false);

  // ---------- PWA ----------
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
  // ---------- Install experience ----------
  (function installUI(){
    const standalone = window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
    const ua = navigator.userAgent;
    const isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const DISMISS_KEY = "mr-install-dismissed";
    const FOURTEEN = 14 * 24 * 3600 * 1000;
    let installed = false;
    try { installed = localStorage.getItem("mr-install-done") === "1"; } catch (e) {}
    const footBtn = $("#install-btn");
    const menuBtn = $("#menu-install");
    const DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14"/></svg>';
    const SHARE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12"/><path d="m8.2 6.6 3.8-3.8 3.8 3.8"/><path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16"/></svg>';
    const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/></svg>';

    const sheet = document.createElement("div");
    sheet.className = "install-sheet";
    sheet.id = "install-sheet";
    sheet.hidden = true;
    sheet.innerHTML = '<div class="install-card" role="dialog" aria-modal="false" aria-labelledby="install-title" aria-describedby="install-text">'
      + '<div class="install-grip" aria-hidden="true"></div>'
      + '<button class="install-close" id="install-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'
      + '<div class="install-main"><div class="install-icon" aria-hidden="true"><span class="monogram">MR</span></div>'
      + '<div class="install-copy"><p class="install-eyebrow">The Makers\' Register</p><h2 class="install-title" id="install-title">Install The Makers\' Register</h2>'
      + '<p class="install-text" id="install-text">Keep the Register on your home screen, opens like an app</p></div></div>'
      + '<div class="install-guide" id="install-guide" hidden></div>'
      + '<div class="install-actions"><button class="install-primary" id="install-go">' + DL + '<span>Install</span></button><button class="install-later" id="install-later">Not now</button></div>'
      + '</div>';
    document.body.appendChild(sheet);
    const go = $("#install-go"), guide = $("#install-guide");

    function mode() {
      if (window.__mrInstallPrompt) return "prompt";
      if (isIOS) return "ios";
      return "other";
    }
    function dismissedRecently() {
      try { const t = +localStorage.getItem(DISMISS_KEY); return t && Date.now() - t < FOURTEEN; } catch (e) { return false; }
    }
    function syncEntries() {
      const hide = standalone || installed;
      if (footBtn) footBtn.hidden = hide;
      if (menuBtn) menuBtn.hidden = hide;
    }
    function renderMode() {
      const m = mode();
      const label = go.querySelector("span");
      guide.hidden = true;
      guide.innerHTML = "";
      if (m === "prompt") {
        label.textContent = "Install";
        go.innerHTML = DL + "<span>Install</span>";
        $("#install-text").textContent = "Keep the Register on your home screen, opens like an app";
      } else if (m === "ios") {
        go.innerHTML = SHARE + "<span>How to install</span>";
        $("#install-text").textContent = "Keep the Register on your home screen, opens like an app";
      } else {
        go.innerHTML = DL + "<span>How to install</span>";
        $("#install-text").textContent = "Keep the Register on your home screen, opens like an app";
      }
    }
    function showGuide() {
      const m = mode();
      if (m === "ios") {
        guide.innerHTML = '<ol class="guide-steps">'
          + '<li><span class="guide-num">1</span><span class="guide-glyph">' + SHARE + '</span><span>Tap the <b>Share</b> icon in Safari\'s toolbar</span></li>'
          + '<li><span class="guide-num">2</span><span class="guide-glyph">' + PLUS + '</span><span>Choose <b>Add to Home Screen</b>, then tap <b>Add</b></span></li>'
          + '</ol><p class="guide-note">If you don\'t see Share, open this page in Safari first.</p>';
      } else {
        guide.innerHTML = '<ol class="guide-steps">'
          + '<li><span class="guide-num">1</span><span class="guide-glyph">' + DL + '</span><span>Open this page in <b>Chrome</b> (Android or computer) or <b>Safari</b> (iPhone or iPad)</span></li>'
          + '<li><span class="guide-num">2</span><span class="guide-glyph">' + PLUS + '</span><span>Use the browser menu and choose <b>Install app</b> or <b>Add to Home Screen</b></span></li>'
          + '</ol>';
      }
      guide.hidden = false;
    }
    let lastFocus = null;
    function openSheet(manual) {
      if (standalone || installed) return;
      renderMode();
      lastFocus = document.activeElement;
      sheet.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add("is-open")));
      if (manual) setTimeout(() => go.focus({ preventScroll: true }), 350);
    }
    function closeSheet(remember) {
      if (sheet.hidden) return;
      sheet.classList.remove("is-open");
      if (remember) { try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch (e) {} }
      setTimeout(() => { sheet.hidden = true; }, 600);
      if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    }
    function hideAll() {
      installed = true;
      try { localStorage.setItem("mr-install-done", "1"); } catch (e) {}
      sheet.classList.remove("is-open"); sheet.hidden = true;
      syncEntries();
    }

    async function primary() {
      const m = mode();
      if (m === "prompt") {
        const ev = window.__mrInstallPrompt;
        try { ev.prompt(); const choice = await ev.userChoice; window.__mrInstallPrompt = null;
          if (choice && choice.outcome === "accepted") hideAll(); else closeSheet(true);
        } catch (e) { closeSheet(true); }
        return;
      }
      if (!guide.hidden) { closeSheet(false); return; }
      showGuide();
      go.innerHTML = "<span>Done</span>";
    }

    go.addEventListener("click", primary);
    $("#install-later").addEventListener("click", () => closeSheet(true));
    $("#install-x").addEventListener("click", () => closeSheet(true));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(true); });

    function manualOpen() {
      closeThemePop(false);
      openSheet(true);
    }
    if (footBtn) footBtn.addEventListener("click", manualOpen);
    if (menuBtn) menuBtn.addEventListener("click", (e) => { e.stopPropagation(); manualOpen(); });

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      window.__mrInstallPrompt = e;
      if (!sheet.hidden) renderMode();
    });
    window.addEventListener("mr-installprompt", () => { if (!sheet.hidden) renderMode(); });
    window.addEventListener("appinstalled", hideAll);
    window.matchMedia("(display-mode: standalone)").addEventListener?.("change", (e) => { if (e.matches) hideAll(); });

    syncEntries();

    // Auto prompt on first visit: after ~4s or first scroll, whichever comes first.
    if (!standalone && !installed && !dismissedRecently()) {
      let shown = false;
      let deferredByCat = false;
      window.addEventListener("mr-catmenu", (e) => {
        if (e.detail.open) {
          if (!sheet.hidden) { closeSheet(false); deferredByCat = true; }
        } else if (deferredByCat) {
          deferredByCat = false;
          setTimeout(() => { if (document.getElementById("cat-menu").hidden && !dismissedRecently()) openSheet(false); }, 500);
        }
      });
      const auto = () => {
        if (shown) return;
        shown = true;
        clearTimeout(timer);
        window.removeEventListener("scroll", onScroll);
        if (document.querySelector(".lightbox") || document.querySelector(".review-dialog[open]")) return;
        if (!document.getElementById("cat-menu").hidden) { deferredByCat = true; return; }
        openSheet(false);
      };
      const onScroll = () => { if (window.scrollY > 24) auto(); };
      const timer = setTimeout(auto, 4000);
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  })();
})();
