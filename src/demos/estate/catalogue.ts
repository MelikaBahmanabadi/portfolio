// Generated from github.com/MelikaBahmanabadi/real-estate-website (server/data/properties.js). Do not edit by hand.
export type Agent = { id: string; name: string; role: string; phone: string; email: string; image: string };
export type Property = { id: string; slug: string; name: string; city: string; region: string; country: string; type: string; price: number; beds: number; baths: number; sqft: number; lot: string | null; year: number; status: string; featured: boolean; tagline: string; description: string[]; features: string[]; amenities: string[]; images: string[]; agentId: string };
export const agents: Agent[] = [{"id": "daniel-morgan", "name": "Daniel Morgan", "role": "Managing Director", "phone": "(555) 246-7890", "email": "daniel@horizonproperties.com", "image": "daniel-morgan"}, {"id": "olivia-carter", "name": "Olivia Carter", "role": "Luxury Property Advisor", "phone": "(555) 246-7891", "email": "olivia@horizonproperties.com", "image": "olivia-carter"}, {"id": "james-wilson", "name": "James Wilson", "role": "Investment Consultant", "phone": "(555) 246-7892", "email": "james@horizonproperties.com", "image": "james-wilson"}, {"id": "sophia-bennett", "name": "Sophia Bennett", "role": "Senior Property Specialist", "phone": "(555) 246-7893", "email": "sophia@horizonproperties.com", "image": "sophia-bennett"}];
export const properties: Property[] = [
 {
  "id": "hp-001",
  "slug": "lakeside-modern-villa",
  "name": "Lakeside Modern Villa",
  "city": "Austin",
  "region": "Texas",
  "country": "USA",
  "type": "Villa",
  "price": 2350000,
  "beds": 5,
  "baths": 4,
  "sqft": 4820,
  "lot": "0.72 acres",
  "year": 2021,
  "status": "For Sale",
  "featured": true,
  "tagline": "A glass pavilion suspended over the water’s edge.",
  "description": [
   "Set on a private cove with one hundred and forty feet of lake frontage, Lakeside Modern Villa is an exercise in restraint and light. Floor-to-ceiling glazing dissolves the boundary between the living room and the water, while a cantilevered terrace floats above the pool below.",
   "The interiors pair warm European oak with honed limestone and a bespoke kitchen finished in brushed brass. A separate guest pavilion, a shaded outdoor kitchen and a private boat dock complete a residence designed for effortless, year-round entertaining."
  ],
  "features": [
   "Cantilevered pool terrace",
   "Floor-to-ceiling glazing",
   "Private boat dock",
   "Guest pavilion"
  ],
  "amenities": [
   "Infinity pool",
   "Home cinema",
   "Wine cellar",
   "Smart home automation",
   "Three-car garage",
   "Outdoor kitchen"
  ],
  "images": [
   "lakeside-modern-villa-1",
   "lakeside-modern-villa-2",
   "lakeside-modern-villa-3",
   "lakeside-modern-villa-4"
  ],
  "agentId": "olivia-carter"
 },
 {
  "id": "hp-002",
  "slug": "pacific-glass-house",
  "name": "Pacific Glass House",
  "city": "Malibu",
  "region": "California",
  "country": "USA",
  "type": "Residence",
  "price": 4800000,
  "beds": 6,
  "baths": 5,
  "sqft": 6140,
  "lot": "1.10 acres",
  "year": 2019,
  "status": "For Sale",
  "featured": true,
  "tagline": "Ocean-facing architecture with an uninterrupted horizon.",
  "description": [
   "Perched on a bluff above the Pacific, this six-bedroom residence frames the ocean from every principal room. Two storeys of structural glass open onto a terrace that runs the full length of the house, blurring the line between shelter and coastline.",
   "A double-height atrium anchors the plan, lit from above and finished in pale plaster and blackened steel. The primary suite occupies its own wing with a private spa terrace, while a lower-level wellness floor houses a gym, sauna and screening room."
  ],
  "features": [
   "Full-length ocean terrace",
   "Double-height atrium",
   "Private spa terrace",
   "Direct beach-path access"
  ],
  "amenities": [
   "Heated pool",
   "Screening room",
   "Gym and sauna",
   "Chef’s kitchen",
   "Solar array",
   "Gated motor court"
  ],
  "images": [
   "pacific-glass-house-1",
   "pacific-glass-house-2",
   "pacific-glass-house-3",
   "pacific-glass-house-4"
  ],
  "agentId": "daniel-morgan"
 },
 {
  "id": "hp-003",
  "slug": "desert-horizon-estate",
  "name": "Desert Horizon Estate",
  "city": "Scottsdale",
  "region": "Arizona",
  "country": "USA",
  "type": "Estate",
  "price": 3150000,
  "beds": 4,
  "baths": 4,
  "sqft": 5320,
  "lot": "2.40 acres",
  "year": 2018,
  "status": "For Sale",
  "featured": true,
  "tagline": "Low-slung geometry set against the McDowell Mountains.",
  "description": [
   "Desert Horizon Estate sits low in the landscape, its board-formed concrete walls and deep overhangs drawn directly from the surrounding ridgeline. Beyond the great room, a rammed-earth fireplace rises through the roofline and anchors the indoor-outdoor living space.",
   "The grounds are deliberately restrained: a mirrored pool, a shaded cactus garden and a series of gravel courts that catch the late-afternoon light. A detached casita and a temperature-controlled garage for four cars complete the estate."
  ],
  "features": [
   "Rammed-earth fireplace",
   "Mirrored pool and spa",
   "Detached guest casita",
   "Mountain-facing terrace"
  ],
  "amenities": [
   "Pool and spa",
   "Outdoor fireplace",
   "Chef’s kitchen",
   "Wine room",
   "Four-car garage",
   "Desert landscaping"
  ],
  "images": [
   "desert-horizon-estate-1",
   "desert-horizon-estate-2",
   "desert-horizon-estate-3",
   "desert-horizon-estate-4"
  ],
  "agentId": "james-wilson"
 },
 {
  "id": "hp-004",
  "slug": "oceanfront-residence",
  "name": "Oceanfront Residence",
  "city": "Miami",
  "region": "Florida",
  "country": "USA",
  "type": "Residence",
  "price": 5200000,
  "beds": 5,
  "baths": 5,
  "sqft": 5680,
  "lot": "0.55 acres",
  "year": 2022,
  "status": "For Sale",
  "featured": true,
  "tagline": "Water on three sides, light in every room.",
  "description": [
   "A rare waterfront parcel with protected dockage, Oceanfront Residence was conceived as a sequence of shaded loggias opening onto the bay. White oak, travertine and pale linen give the interiors a calm, almost Mediterranean ease.",
   "The principal living floor flows to a 60-foot terrace with a pool that appears to spill into the water beyond. Upstairs, five suites enjoy individual balconies; the primary bath opens to a private garden shower."
  ],
  "features": [
   "Protected deep-water dockage",
   "60-foot terrace",
   "Five en-suite bedrooms",
   "Private garden shower"
  ],
  "amenities": [
   "Infinity pool",
   "Dock and boat lift",
   "Summer kitchen",
   "Elevator",
   "Smart climate control",
   "Two-car garage"
  ],
  "images": [
   "oceanfront-residence-1",
   "oceanfront-residence-2",
   "oceanfront-residence-3",
   "oceanfront-residence-4"
  ],
  "agentId": "sophia-bennett"
 },
 {
  "id": "hp-005",
  "slug": "modern-hillside-retreat",
  "name": "Modern Hillside Retreat",
  "city": "Los Angeles",
  "region": "California",
  "country": "USA",
  "type": "Villa",
  "price": 3750000,
  "beds": 4,
  "baths": 4,
  "sqft": 4210,
  "lot": "0.61 acres",
  "year": 2020,
  "status": "For Sale",
  "featured": true,
  "tagline": "A terraced villa with city lights below.",
  "description": [
   "Tucked into a quiet canyon above the city, this villa steps down its slope in three terraces, each opening to a different view. The main level is a single generous room — kitchen, dining and living — that spills onto a deck shaded by mature olive trees.",
   "Materials are warm and tactile: white oak floors, hand-troweled plaster, and a kitchen island cut from a single slab of quartzite. A lower guest level opens to the pool deck and an outdoor lounge with its own fire table."
  ],
  "features": [
   "Three terraced levels",
   "Olive-shaded deck",
   "Single-slab kitchen island",
   "Separate guest level"
  ],
  "amenities": [
   "Saltwater pool",
   "Outdoor fire table",
   "Gym",
   "Wine wall",
   "Two-car garage",
   "Gated entry"
  ],
  "images": [
   "modern-hillside-retreat-1",
   "modern-hillside-retreat-2",
   "modern-hillside-retreat-3",
   "modern-hillside-retreat-4"
  ],
  "agentId": "olivia-carter"
 },
 {
  "id": "hp-006",
  "slug": "palm-garden-residence",
  "name": "Palm Garden Residence",
  "city": "Beverly Hills",
  "region": "California",
  "country": "USA",
  "type": "Estate",
  "price": 6400000,
  "beds": 6,
  "baths": 7,
  "sqft": 7890,
  "lot": "1.80 acres",
  "year": 2017,
  "status": "For Sale",
  "featured": true,
  "tagline": "A walled garden estate minutes from the city.",
  "description": [
   "Behind a long stucco wall, Palm Garden Residence unfolds around a mature garden of palms and citrus. The main house is classical in proportion and completely contemporary in execution, with a formal living room that opens to a loggia on both sides.",
   "A pool pavilion, a guest house and a detached studio give the grounds a small-village quality. The lower level includes a spa, a climate-controlled cellar and a screening room finished in deep green velvet."
  ],
  "features": [
   "Walled garden grounds",
   "Pool pavilion and guest house",
   "Formal loggia",
   "Detached studio"
  ],
  "amenities": [
   "Pool and spa",
   "Screening room",
   "Wine cellar",
   "Guest house",
   "Staff suite",
   "Four-car garage"
  ],
  "images": [
   "palm-garden-residence-1",
   "palm-garden-residence-2",
   "palm-garden-residence-3",
   "palm-garden-residence-4"
  ],
  "agentId": "daniel-morgan"
 },
 {
  "id": "hp-007",
  "slug": "contemporary-lake-house",
  "name": "Contemporary Lake House",
  "city": "Lake Tahoe",
  "region": "Nevada",
  "country": "USA",
  "type": "House",
  "price": 2950000,
  "beds": 4,
  "baths": 3,
  "sqft": 3980,
  "lot": "0.90 acres",
  "year": 2023,
  "status": "For Sale",
  "featured": false,
  "tagline": "Timber, stone and an unbroken view of the water.",
  "description": [
   "Designed for long winters and bright summers, this lake house pairs a heavy stone base with a lightweight cedar upper volume. The great room is glazed on two sides, with a suspended steel hearth at its centre.",
   "A heated mudroom and ski store connect directly to the garage, while the lake-facing deck steps down to a private pier. The bunk room sleeps six and has its own bathroom — an unusual luxury in a house this size."
  ],
  "features": [
   "Private lake pier",
   "Suspended steel hearth",
   "Heated mudroom and ski store",
   "Six-bed bunk room"
  ],
  "amenities": [
   "Lakefront deck",
   "Outdoor hot tub",
   "Ski storage",
   "Chef’s kitchen",
   "Radiant heating",
   "Two-car garage"
  ],
  "images": [
   "contemporary-lake-house-1",
   "contemporary-lake-house-2",
   "contemporary-lake-house-3",
   "contemporary-lake-house-4"
  ],
  "agentId": "james-wilson"
 },
 {
  "id": "hp-008",
  "slug": "architectural-downtown-penthouse",
  "name": "Architectural Downtown Penthouse",
  "city": "Austin",
  "region": "Texas",
  "country": "USA",
  "type": "Penthouse",
  "price": 1850000,
  "beds": 3,
  "baths": 3,
  "sqft": 2640,
  "lot": null,
  "year": 2022,
  "status": "For Sale",
  "featured": false,
  "tagline": "A private skyline terrace forty storeys above the city.",
  "description": [
   "Occupying the upper floor of one of downtown’s most considered residential towers, this penthouse is defined by a 900-square-foot wraparound terrace. Interiors were completed by a local studio in pale oak and lime-washed plaster.",
   "The open plan is arranged around a sculptural island, with a corner study that doubles as a guest suite. Residents enjoy concierge service, a residents’ club floor and secure parking beneath the building."
  ],
  "features": [
   "900 sq ft wraparound terrace",
   "Corner study and guest suite",
   "Concierge and residents’ club",
   "Private lift access"
  ],
  "amenities": [
   "Concierge service",
   "Rooftop pool",
   "Fitness studio",
   "Residents’ lounge",
   "Secure parking",
   "Storage suite"
  ],
  "images": [
   "architectural-downtown-penthouse-1",
   "architectural-downtown-penthouse-2",
   "architectural-downtown-penthouse-3",
   "architectural-downtown-penthouse-4"
  ],
  "agentId": "sophia-bennett"
 },
 {
  "id": "hp-009",
  "slug": "the-cliffside-pavilion",
  "name": "The Cliffside Pavilion",
  "city": "Big Sur",
  "region": "California",
  "country": "USA",
  "type": "Estate",
  "price": 7900000,
  "beds": 5,
  "baths": 5,
  "sqft": 6120,
  "lot": "3.20 acres",
  "year": 2016,
  "status": "For Sale",
  "featured": false,
  "tagline": "A private headland of glass, stone and open sky.",
  "description": [
   "Set on a protected headland, the Pavilion is arranged as three linked volumes, each oriented to a different aspect of the Pacific. Stone walls run from the garden into the house, grounding it in the cliff.",
   "A 70-foot lap pool runs parallel to the horizon, and a glass-walled library at the western edge offers the last light of the day. The property includes a caretaker’s cottage and a private path to a sheltered cove."
  ],
  "features": [
   "Three linked pavilions",
   "70-foot lap pool",
   "Glass-walled library",
   "Private cove access"
  ],
  "amenities": [
   "Lap pool",
   "Caretaker’s cottage",
   "Outdoor fireplace",
   "Wine cellar",
   "Helipad",
   "Three-car garage"
  ],
  "images": [
   "the-cliffside-pavilion-1",
   "the-cliffside-pavilion-2",
   "the-cliffside-pavilion-3",
   "the-cliffside-pavilion-4"
  ],
  "agentId": "daniel-morgan"
 },
 {
  "id": "hp-010",
  "slug": "marlowe-townhouse",
  "name": "Marlowe Townhouse",
  "city": "Charleston",
  "region": "South Carolina",
  "country": "USA",
  "type": "Townhouse",
  "price": 1480000,
  "beds": 4,
  "baths": 4,
  "sqft": 3160,
  "lot": "0.18 acres",
  "year": 2015,
  "status": "For Sale",
  "featured": false,
  "tagline": "Historic fabric, contemporary interiors.",
  "description": [
   "Behind a traditional single-house façade, Marlowe Townhouse has been rebuilt around a light-filled central stair. Original heart-pine beams remain on the ground floor, contrasted with crisp white plaster and matte black steel details.",
   "A walled courtyard with a plunge pool sits at the centre of the plan, making the house feel far larger than its footprint. The rooftop terrace offers views across the historic district to the harbour."
  ],
  "features": [
   "Original heart-pine beams",
   "Central courtyard with plunge pool",
   "Rooftop terrace",
   "Restored façade"
  ],
  "amenities": [
   "Plunge pool",
   "Courtyard garden",
   "Rooftop terrace",
   "Chef’s kitchen",
   "Off-street parking",
   "Smart security"
  ],
  "images": [
   "marlowe-townhouse-1",
   "marlowe-townhouse-2",
   "marlowe-townhouse-3",
   "marlowe-townhouse-4"
  ],
  "agentId": "olivia-carter"
 }
];
