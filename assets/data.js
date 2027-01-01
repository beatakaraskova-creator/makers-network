// The Makers' Register — maker data. Fictional members for the prototype; swap for real members later.
// Optional instagram (full Instagram URL or handle) and website (full https URL); leave empty to hide.
// reviews contains approved reviews: { name, town, rating (1–5), text, date (YYYY-MM-DD) }.
// example: true labels a sample review and excludes it from counts and averages. Omit it for genuine approved reviews.
// The seeded reviews and demo links below are fictional examples; remove them when adding real makers.
window.CATEGORIES = [
  { name: "Food and Drink", subs: ["Meat and Butchery","Dairy and Cheese","Vegetables and Fruit","Honey and Preserves","Flowers and Plants","Eggs and Poultry"] },
  { name: "Craft and Materials", subs: ["Leather and Saddlery","Metalwork and Blacksmithing","Pewter and Cast Work","Woodwork","Textiles and Knits","Ceramics and Pottery"] },
  { name: "Services", subs: ["Roofing and Building","Handyman and Repair","Landscaping and Gardening","Animal Care"] }
];
window.MAKERS = [
 {
  "slug": "tanner-bates",
  "name": "Tanner Bates",
  "town": "Totnes",
  "county": "Devon",
  "cat": "Craft and Materials",
  "sub": "Leather and Saddlery",
  "lat": 50.4316,
  "lng": -3.6847,
  "est": 1986,
  "hook": "Oak-bark tanned belts and wallets, from a family workshop",
  "story": "Tanner Bates began in a converted cider barn above the Dart in 1986, tanning hides the slow way in oak-bark pits that take the better part of a year. Today his daughter Ruth cuts and saddlestitches beside him, and every belt still leaves the bench with the workshop's oak-leaf stamp.",
  "sells": [
   "Oak-bark tanned belts, cut to measure",
   "Hand-stitched bifold and card wallets",
   "Bridle-leather key fobs and dog collars",
   "Repairs and re-stitching of older Bates pieces"
  ],
  "address": "The Old Cider Barn, Dartington Lane, Totnes, Devon TQ9 6JD",
  "photos": [
   "25",
   "15",
   "B5",
   "36"
  ],
  "photoCount": 4,
  "instagram": "https://www.instagram.com/",
  "website": "https://example.com",
  "reviews": [
   {"name": "Claire M.", "town": "Totnes", "rating": 5, "text": "Had a belt cut to fit and it's become the one I wear every day. The leather is lovely and the stitching is beautiful.", "date": "2026-12-12", "example": true},
   {"name": "David H.", "town": "Ashburton", "rating": 5, "text": "They repaired my father's old wallet rather than suggesting I buy a new one. Couldn't be happier.", "date": "2026-11-03", "example": true}
  ]
 },
 {
  "slug": "blue-tin-produce",
  "name": "Blue Tin Produce",
  "town": "Charlbury",
  "county": "Oxfordshire",
  "cat": "Food and Drink",
  "sub": "Meat and Butchery",
  "lat": 51.8726,
  "lng": -1.4823,
  "est": 2002,
  "hook": "Rare breed pork and Dexter beef, family farmed since 2002",
  "story": "The Hart family took on a tired mixed farm in the Evenlode valley in 2002 and stocked it with Oxford Sandy and Black pigs and small, hardy Dexter cattle. Everything is reared outdoors, hung on the farm and sold through the blue-painted tin-roofed farm shop at the end of the lane.",
  "sells": [
   "Dexter beef boxes, dry-aged on the bone",
   "Rare breed pork, bacon and sausages",
   "Seasonal hogget and lamb",
   "Farm shop eggs, bread and local cheese"
  ],
  "address": "Blue Tin Farm Shop, Fawler Road, Charlbury, Oxfordshire OX7 3RU",
  "photos": [
   "77",
   "49",
   "58",
   "87"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "https://example.com",
  "reviews": [
   {"name": "Helen R.", "town": "Woodstock", "rating": 5, "text": "The farm shop is always friendly and they take time to explain where everything comes from.", "date": "2026-12-08", "example": true}
  ]
 },
 {
  "slug": "fell-and-bridle",
  "name": "Fell & Bridle Leatherworks",
  "town": "Keswick",
  "county": "Cumbria",
  "cat": "Craft and Materials",
  "sub": "Leather and Saddlery",
  "lat": 54.6013,
  "lng": -3.1347,
  "est": 1994,
  "hook": "Hand-stitched leather for horses and riders of the fells",
  "story": "Set in a stone barn beneath Skiddaw, Fell & Bridle makes saddlery for working fell ponies and Lakeland riders. Founder Meg Ainsworth still saddle-stitches every bridle by hand with waxed linen, a skill she learned from a retired Whitehaven saddler.",
  "sells": [
   "Hand-stitched bridles and reins",
   "Leather halters and lead ropes",
   "Saddle repairs and restuffing",
   "Bespoke girths and breastplates"
  ],
  "address": "Low Nest Barn, Borrowdale Road, Keswick, Cumbria CA12 5UQ",
  "photos": [
   "14",
   "17",
   "76",
   "79"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "hollis-and-crane",
  "name": "Hollis & Crane",
  "town": "Holt",
  "county": "Norfolk",
  "cat": "Craft and Materials",
  "sub": "Leather and Saddlery",
  "lat": 52.9054,
  "lng": 1.0876,
  "est": 1974,
  "hook": "Bespoke belts from fifty years of saddlery training",
  "story": "Edward Crane trained as a saddler in Norwich at sixteen and spent five decades making harness before turning to belts. With his grandson James he now cuts each belt from English bridle leather, edges it by hand and fits a solid brass buckle cast to his own pattern.",
  "sells": [
   "Bespoke bridle-leather belts",
   "Solid brass buckles, cast to order",
   "Leather braces and watch straps",
   "Belt repairs and re-lining"
  ],
  "address": "3 Bull Yard, Holt, Norfolk NR25 6HS",
  "photos": [
   "B5",
   "25",
   "18",
   "15"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "heather-beck-honey",
  "name": "Heather Beck Honey",
  "town": "Helmsley",
  "county": "North Yorkshire",
  "cat": "Food and Drink",
  "sub": "Honey and Preserves",
  "lat": 54.2457,
  "lng": -1.0612,
  "est": 1984,
  "hook": "Third generation, honey since 1984",
  "story": "The Wainwright family have kept bees on the edge of the North York Moors since 1984, following the heather up onto the tops each August. Granddaughter Elsie now runs the apiary, jarring every batch cold so the heather honey keeps its dark, jelly-like set.",
  "sells": [
   "Heather honey, set and cut comb",
   "Summer wildflower honey",
   "Beeswax candles and polish",
   "Honeycomb in the frame, in season"
  ],
  "address": "Heather Beck Apiary, Carlton Lane, Helmsley, North Yorkshire YO62 5HB",
  "photos": [
   "19",
   "70",
   "47",
   "8"
  ],
  "photoCount": 4,
  "instagram": "https://www.instagram.com/",
  "website": "",
  "reviews": [
   {"name": "Sophie L.", "town": "York", "rating": 5, "text": "Wonderful dark heather honey. I bought three jars for Christmas presents and had to go back for one of my own.", "date": "2026-12-20", "example": true},
   {"name": "James P.", "town": "Helmsley", "rating": 5, "text": "Lovely to visit, and Elsie was so generous with her time telling us about the bees.", "date": "2026-10-17", "example": true},
   {"name": "Anna K.", "town": "Pickering", "rating": 4, "text": "Beautiful honey with a rich flavour. It sold quickly, so go early if you want the cut comb.", "date": "2026-09-05", "example": true}
  ]
 },
 {
  "slug": "larkspur-and-stem",
  "name": "Larkspur & Stem",
  "town": "Frome",
  "county": "Somerset",
  "cat": "Food and Drink",
  "sub": "Flowers and Plants",
  "lat": 51.2308,
  "lng": -2.3215,
  "est": 2016,
  "hook": "Seasonal flowers grown without chemicals on two Somerset acres",
  "story": "Sisters Hannah and Priya left London floristry in 2016 to grow flowers the way they wished they could buy them: outdoors, in season and never sprayed. Their cutting garden outside Frome supplies buckets to local florists, weddings and a Saturday stall in the town.",
  "sells": [
   "Seasonal bouquets and buckets",
   "Wedding and event flowers",
   "Dahlia tubers and sweet pea seedlings",
   "Pick-your-own evenings in summer"
  ],
  "address": "Larkspur Field, Marston Lane, Frome, Somerset BA11 4BN",
  "photos": [
   "89",
   "B29",
   "72",
   "12"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "blackbrook-forge",
  "name": "Blackbrook Forge",
  "town": "Ironbridge",
  "county": "Shropshire",
  "cat": "Craft and Materials",
  "sub": "Metalwork and Blacksmithing",
  "lat": 52.6276,
  "lng": -2.4854,
  "est": 1968,
  "hook": "Forged gates and fire irons in the birthplace of industry",
  "story": "Blackbrook Forge has stood beside the brook below the Iron Bridge since 1968, when Arthur Pugh relit a hearth that had been cold since the war. His son Daniel now works the same anvil, drawing out scrolls and leaves for gates, railings and fire tools across Shropshire.",
  "sells": [
   "Hand-forged gates and railings",
   "Fire baskets, pokers and companion sets",
   "Door furniture, latches and boot scrapers",
   "Restoration of historic ironwork"
  ],
  "address": "Blackbrook Forge, Dale End, Ironbridge, Shropshire TF8 7DS",
  "photos": [
   "69",
   "81",
   "44",
   "B21"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Michael T.", "town": "Shrewsbury", "rating": 5, "text": "Our new garden gate is a real piece of craftsmanship. They measured carefully and installed it right on time.", "date": "2026-11-22", "example": true},
   {"name": "Emma B.", "town": "Bridgnorth", "rating": 5, "text": "Very helpful advice and a clear estimate before any work began.", "date": "2026-10-09", "example": true}
  ]
 },
 {
  "slug": "eel-beck-pottery",
  "name": "Eel Beck Pottery",
  "town": "Masham",
  "county": "North Yorkshire",
  "cat": "Craft and Materials",
  "sub": "Ceramics and Pottery",
  "lat": 54.2227,
  "lng": -1.658,
  "est": 1991,
  "hook": "Wood-fired stoneware thrown beside a Yorkshire beck",
  "story": "Judith Harker built her wood-fired kiln from local brick in 1991 and has fired it with ash and oak ever since. The ash settles on the pots as a natural glaze, so no two pieces from Eel Beck ever leave the kiln quite the same.",
  "sells": [
   "Wood-fired bowls, mugs and jugs",
   "Serving platters and baking dishes",
   "One-off ash-glazed vases",
   "Pottery throwing days"
  ],
  "address": "Eel Beck Pottery, Fearby Road, Masham, North Yorkshire HG4 4ES",
  "photos": [
   "42",
   "62",
   "65",
   "13"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Lucy F.", "town": "Ripon", "rating": 5, "text": "Every mug is slightly different and feels wonderful in the hand. We use ours every morning.", "date": "2026-12-15", "example": true},
   {"name": "Tom W.", "town": "Harrogate", "rating": 5, "text": "Bought a jug as a housewarming gift and the maker wrapped it so thoughtfully.", "date": "2026-11-28", "example": true}
  ]
 },
 {
  "slug": "gale-bank-dairy",
  "name": "Gale Bank Dairy",
  "town": "Hawes",
  "county": "North Yorkshire",
  "cat": "Food and Drink",
  "sub": "Dairy and Cheese",
  "lat": 54.3045,
  "lng": -2.1965,
  "est": 1957,
  "hook": "Clothbound cheese made with milk from our own herd",
  "story": "Three generations of the Metcalfe family have milked the same herd of dairy Shorthorns at Gale Bank, high in Wensleydale. Since 1957 the milk has been made into cheese on the farm, pressed in cloth and turned by hand in stone ageing rooms.",
  "sells": [
   "Clothbound Wensleydale-style cheese",
   "Crumbly farmhouse cheese with herbs",
   "Butter and cream",
   "Cheese-making mornings"
  ],
  "address": "Gale Bank Farm, Burtersett Road, Hawes, North Yorkshire DL8 3NP",
  "photos": [
   "30",
   "85",
   "68",
   "61"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Margaret S.", "town": "Settle", "rating": 4, "text": "Excellent cheese with a lovely depth of flavour. A perfect stop on a day out in the Dales.", "date": "2026-11-14", "example": true}
  ]
 },
 {
  "slug": "fen-rows-growers",
  "name": "Fen Rows Growers",
  "town": "Spalding",
  "county": "Lincolnshire",
  "cat": "Food and Drink",
  "sub": "Vegetables and Fruit",
  "lat": 52.7871,
  "lng": -0.1527,
  "est": 1979,
  "hook": "Forty-five years of vegetables from the rich fen silt",
  "story": "The Bennett family have grown vegetables on the dark fen silt around Spalding since 1979. They pick to order for weekly veg boxes and the roadside stall, where the potatoes still come in with the soil on them.",
  "sells": [
   "Weekly seasonal vegetable boxes",
   "Fen potatoes, carrots and brassicas",
   "Soft fruit and pumpkins in season",
   "Roadside stall, open daily"
  ],
  "address": "Fen Rows Farm, Pode Hole Road, Spalding, Lincolnshire PE11 3LL",
  "photos": [
   "73",
   "B30",
   "87",
   "45"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "orchard-gate-fruit",
  "name": "Orchard Gate",
  "town": "Ledbury",
  "county": "Herefordshire",
  "cat": "Food and Drink",
  "sub": "Vegetables and Fruit",
  "lat": 52.0368,
  "lng": -2.4235,
  "est": 1948,
  "hook": "Heritage apples and perry pears from old standard trees",
  "story": "Orchard Gate tends a traditional standard orchard planted by the Cooke family in 1948, with varieties like Kingston Black and Blakeney Red that have nearly disappeared. The fruit is picked by hand, pressed on site and sold at the orchard gate.",
  "sells": [
   "Heritage eating and cooking apples",
   "Cloudy apple juice and perry",
   "Orchard honey from our own hives",
   "Wassail and blossom walks"
  ],
  "address": "Orchard Gate Farm, Wellington Heath, Ledbury, Herefordshire HR8 1NB",
  "photos": [
   "91",
   "40",
   "16",
   "28"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "copper-lane-poultry",
  "name": "Copper Lane Poultry",
  "town": "Ludlow",
  "county": "Shropshire",
  "cat": "Food and Drink",
  "sub": "Eggs and Poultry",
  "lat": 52.3676,
  "lng": -2.7184,
  "est": 2009,
  "hook": "Pasture-raised hens and eggs from the Teme valley",
  "story": "Copper Lane started with a dozen hens and a second-hand wooden coop in 2009. Now the Hughes family moves its flocks across riverside pasture every few days, and the eggs are collected, graded and boxed by hand each morning.",
  "sells": [
   "Free-range eggs from mixed heritage hens",
   "Pasture-raised chickens and ducks",
   "Day-old chicks and point-of-lay hens",
   "Honesty box at the lane end"
  ],
  "address": "Copper Lane Farm, Bromfield, Ludlow, Shropshire SY8 2JR",
  "photos": [
   "46",
   "26",
   "50",
   "35"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "stanbrook-pewter",
  "name": "Stanbrook Pewter",
  "town": "Sheffield",
  "county": "South Yorkshire",
  "cat": "Craft and Materials",
  "sub": "Pewter and Cast Work",
  "lat": 53.3811,
  "lng": -1.4701,
  "est": 1982,
  "hook": "Lead-free pewter, spun and cast in a Sheffield workshop",
  "story": "Martin Stanbrook learned pewter spinning in one of Sheffield's last metalworking shops and opened his own workshop in 1982. Each tankard, plate and candlestick is spun or cast, then finished by hand on the wheel until it holds a soft, deep shine.",
  "sells": [
   "Spun pewter tankards and goblets",
   "Plates, bowls and candlesticks",
   "Engraved wedding and christening gifts",
   "Re-finishing of antique pewter"
  ],
  "address": "Stanbrook Pewter, Portland Works Yard, Sheffield, South Yorkshire S3 8GF",
  "photos": [
   "22",
   "55",
   "B12",
   "36"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "hartley-and-sons-chairs",
  "name": "Hartley & Sons",
  "town": "Petworth",
  "county": "West Sussex",
  "cat": "Craft and Materials",
  "sub": "Woodwork",
  "lat": 50.9866,
  "lng": -0.61,
  "est": 1962,
  "hook": "Windsor chairs made from Sussex oak and ash",
  "story": "The Hartleys have been chairmakers in Petworth since 1962, steam-bending ash bows and turning legs on a pole lathe in the old way. Each Windsor chair takes about a week and is finished with oil and wax rather than lacquer.",
  "sells": [
   "Windsor chairs and benches",
   "Oak dining tables, made to size",
   "Pole-lathe bowls and stools",
   "Chair repairs and re-caning"
  ],
  "address": "Hartley & Sons, Station Road Yard, Petworth, West Sussex GU28 0JF",
  "photos": [
   "B3",
   "66",
   "52",
   "51"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "swaledale-fleece",
  "name": "Swaledale Fleece",
  "town": "Reeth",
  "county": "North Yorkshire",
  "cat": "Craft and Materials",
  "sub": "Textiles and Knits",
  "lat": 54.3874,
  "lng": -1.9436,
  "est": 1998,
  "hook": "Yarn and knitwear from dales-bred sheep",
  "story": "Swaledale Fleece began when shepherd's daughter Annie Blenkiron started spinning the fleeces her family used to sell for pennies. She now works with a small mill in Bradford to spin yarn from Swaledale and Herdwick wool, and local knitters make the ganseys.",
  "sells": [
   "Undyed and naturally dyed yarn",
   "Hand-knitted ganseys and cardigans",
   "Wool blankets and throws",
   "Spinning and knitting workshops"
  ],
  "address": "The Wool Loft, Silver Street, Reeth, North Yorkshire DL11 6SP",
  "photos": [
   "48",
   "B8",
   "54",
   "24"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Joan E.", "town": "Richmond", "rating": 5, "text": "The yarn is soft and the natural colours are even more beautiful in person. My granddaughter loved her jumper.", "date": "2026-12-02", "example": true},
   {"name": "Ruth A.", "town": "Leyburn", "rating": 5, "text": "Kind, knowledgeable and happy to help me choose the right wool for my first project.", "date": "2026-10-23", "example": true},
   {"name": "Fiona D.", "town": "Darlington", "rating": 5, "text": "Beautifully packed and exactly as described. I'll be ordering again.", "date": "2026-09-18", "example": true}
  ]
 },
 {
  "slug": "alder-vale-roofing",
  "name": "Alder Vale Roofing",
  "town": "Burford",
  "county": "Oxfordshire",
  "cat": "Services",
  "sub": "Roofing and Building",
  "lat": 51.8081,
  "lng": -1.636,
  "est": 1989,
  "hook": "Cotswold stone slate roofs, laid the traditional way",
  "story": "Alder Vale is a family roofing firm that has repaired Cotswold stone slate roofs since 1989. Father and son, Peter and Luke Alder, grade and re-lay each slate by size in the traditional diminishing courses, and they still dress stone on site.",
  "sells": [
   "Cotswold stone slate roofing",
   "Slate and clay tile repairs",
   "Chimney and ridge repointing",
   "Roof surveys and advice"
  ],
  "address": "Alder Vale Yard, Shilton Road, Burford, Oxfordshire OX18 4PA",
  "photos": [
   "84",
   "92",
   "86",
   "B6"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "penrose-and-son",
  "name": "Penrose & Son",
  "town": "Truro",
  "county": "Cornwall",
  "cat": "Services",
  "sub": "Handyman and Repair",
  "lat": 50.2632,
  "lng": -5.051,
  "est": 2004,
  "hook": "Careful repairs for old Cornish houses",
  "story": "Penrose & Son is a father-and-son repair business looking after cottages and townhouses around Truro since 2004. They are known for sash windows, lime plaster and the small jobs that bigger firms turn away.",
  "sells": [
   "Sash window repair and draught-proofing",
   "Lime plaster and pointing",
   "Door, lock and joinery repairs",
   "Flat-pack, shelving and odd jobs"
  ],
  "address": "Penrose & Son, Chapel Hill, Truro, Cornwall TR1 3AA",
  "photos": [
   "11",
   "37",
   "51",
   "31"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Peter G.", "town": "Falmouth", "rating": 5, "text": "Our sash windows run smoothly again and the room is so much warmer. He left everything spotless too.", "date": "2026-12-05", "example": true},
   {"name": "Sarah N.", "town": "Truro", "rating": 5, "text": "Arrived when he said he would and explained each repair in plain language.", "date": "2026-11-11", "example": true}
  ]
 },
 {
  "slug": "yew-tree-gardens",
  "name": "Yew Tree Gardens",
  "town": "Broadway",
  "county": "Worcestershire",
  "cat": "Services",
  "sub": "Landscaping and Gardening",
  "lat": 52.037,
  "lng": -1.861,
  "est": 1997,
  "hook": "Garden design and dry stone walling in the Cotswolds",
  "story": "Yew Tree Gardens has designed and cared for gardens along the Cotswold escarpment since 1997. The team of four builds dry stone walls from local limestone, lays paths and plants gardens that suit the village around them.",
  "sells": [
   "Garden design and planting plans",
   "Dry stone walling and paving",
   "Hedge laying and topiary",
   "Regular garden maintenance"
  ],
  "address": "Yew Tree Nursery, Snowshill Road, Broadway, Worcestershire WR12 7JY",
  "photos": [
   "43",
   "B31",
   "74",
   "41"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": []
 },
 {
  "slug": "willow-and-hound",
  "name": "Willow & Hound",
  "town": "Bakewell",
  "county": "Derbyshire",
  "cat": "Services",
  "sub": "Animal Care",
  "lat": 53.2134,
  "lng": -1.6754,
  "est": 2012,
  "hook": "Gentle grooming and care for dogs and horses",
  "story": "Willow & Hound is run by sisters Kate and Lucy Broomhead from a converted stable on the edge of Bakewell. Since 2012 they have offered calm, one-to-one grooming for dogs and clipping and care for horses and ponies across the Peak District.",
  "sells": [
   "One-to-one dog grooming",
   "Horse and pony clipping",
   "Puppy introduction sessions",
   "Mobile visits for nervous animals"
  ],
  "address": "Willow & Hound Stables, Haddon Road, Bakewell, Derbyshire DE45 1EU",
  "photos": [
   "83",
   "21",
   "B0",
   "39"
  ],
  "photoCount": 4,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Kate C.", "town": "Matlock", "rating": 5, "text": "My rescue dog is nervous, but they were incredibly patient and gentle. He came home looking lovely and relaxed.", "date": "2026-12-18", "example": true},
   {"name": "Oliver J.", "town": "Bakewell", "rating": 4, "text": "A tidy groom and a friendly welcome every time. Booking a little ahead is a good idea.", "date": "2026-10-30", "example": true}
  ]
 },
 {
  "slug": "damson-and-jar",
  "name": "Damson & Jar",
  "town": "Kendal",
  "county": "Cumbria",
  "cat": "Food and Drink",
  "sub": "Honey and Preserves",
  "lat": 54.287,
  "lng": -2.825,
  "est": 2006,
  "hook": "Damson jam from the orchards of the Lyth Valley",
  "story": "The Lyth Valley was once famous for its damson orchards, and in 2006 the Atkinson family began bringing them back, planting new trees among the old. Their jam, cheese and gin-soaked damsons are made in small copper pans in the farm kitchen.",
  "sells": [
   "Lyth Valley damson jam",
   "Damson cheese and fruit cheese",
   "Damson gin and vinegar",
   "Hedgerow jellies"
  ],
  "address": "Damson & Jar, Underbarrow Road, Kendal, Cumbria LA8 8BN",
  "photos": [
   "28",
   "16",
   "63",
   "B7"
  ],
  "photoCount": 3,
  "instagram": "",
  "website": "",
  "reviews": [
   {"name": "Grace V.", "town": "Kendal", "rating": 5, "text": "The damson cheese is delicious with a ploughman's lunch. I never leave without a jar.", "date": "2026-12-10", "example": true}
  ]
 }
];
