// Generated from github.com/MelikaBahmanabadi/cafe (public/js/main.js). Do not edit by hand.
export type MenuItem = { id: number; name: string; cat: string; price: number; rating: number; tag: string; image: string; desc: string; ingredients: { label: string; color: string; pct: number }[] };
export const menu: MenuItem[] = [
 {
  "id": 1,
  "name": "Classic Espresso",
  "cat": "espresso",
  "price": 3.5,
  "rating": 4.9,
  "tag": "Strong",
  "image": "espresso",
  "desc": "Bold single-origin shot, thick crema, notes of cocoa and toasted hazelnut.",
  "ingredients": [
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 70
   },
   {
    "label": "Crema",
    "color": "#c98a3a",
    "pct": 30
   }
  ]
 },
 {
  "id": 2,
  "name": "Double Espresso",
  "cat": "espresso",
  "price": 4.0,
  "rating": 4.8,
  "tag": "Bold",
  "image": "double-espresso",
  "desc": "Two shots pulled short and intense. For those who like it dark.",
  "ingredients": [
   {
    "label": "Espresso ×2",
    "color": "#3b1f12",
    "pct": 80
   },
   {
    "label": "Crema",
    "color": "#c98a3a",
    "pct": 20
   }
  ]
 },
 {
  "id": 3,
  "name": "Americano",
  "cat": "espresso",
  "price": 3.8,
  "rating": 4.7,
  "tag": "Smooth",
  "image": "americano",
  "desc": "Espresso lengthened with hot water. Clean, balanced, infinitely drinkable.",
  "ingredients": [
   {
    "label": "Hot water",
    "color": "#8a5a3b",
    "pct": 60
   },
   {
    "label": "Espresso ×2",
    "color": "#3b1f12",
    "pct": 40
   }
  ]
 },
 {
  "id": 4,
  "name": "Macchiato",
  "cat": "espresso",
  "price": 4.2,
  "rating": 4.8,
  "tag": "Classic",
  "image": "macchiato",
  "desc": "Espresso marked with a dollop of foamed milk. Small, intense, perfect.",
  "ingredients": [
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 70
   },
   {
    "label": "Milk foam",
    "color": "#fffaf2",
    "pct": 30
   }
  ]
 },
 {
  "id": 5,
  "name": "Cappuccino",
  "cat": "cappuccino",
  "price": 4.5,
  "rating": 4.9,
  "tag": "House Classic",
  "image": "cappuccino",
  "desc": "Equal thirds espresso, steamed milk and airy foam, dusted with cocoa.",
  "ingredients": [
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 33
   },
   {
    "label": "Steamed milk",
    "color": "#f3e9dc",
    "pct": 33
   },
   {
    "label": "Foam & cocoa",
    "color": "#fffaf2",
    "pct": 34
   }
  ]
 },
 {
  "id": 6,
  "name": "Iced Cappuccino",
  "cat": "cappuccino",
  "price": 4.8,
  "rating": 4.7,
  "tag": "Cold",
  "image": "iced-cappuccino",
  "desc": "Chilled espresso over ice with cold foam and a dusting of cocoa.",
  "ingredients": [
   {
    "label": "Ice",
    "color": "#d9eef5",
    "pct": 30
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 30
   },
   {
    "label": "Cold foam",
    "color": "#fffaf2",
    "pct": 40
   }
  ]
 },
 {
  "id": 7,
  "name": "Caramel Cappuccino",
  "cat": "cappuccino",
  "price": 5.0,
  "rating": 4.8,
  "tag": "Sweet",
  "image": "caramel-cappuccino",
  "desc": "House caramel folded into foam, finished with flaky sea salt.",
  "ingredients": [
   {
    "label": "Caramel",
    "color": "#c98a3a",
    "pct": 20
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 30
   },
   {
    "label": "Steamed milk",
    "color": "#f3e9dc",
    "pct": 25
   },
   {
    "label": "Foam & sea salt",
    "color": "#fffaf2",
    "pct": 25
   }
  ]
 },
 {
  "id": 8,
  "name": "Vanilla Latte",
  "cat": "latte",
  "price": 4.8,
  "rating": 4.9,
  "tag": "Popular",
  "image": "vanilla-latte",
  "desc": "Madagascar bourbon vanilla, double shot, silky steamed milk.",
  "ingredients": [
   {
    "label": "Vanilla syrup",
    "color": "#efd9a7",
    "pct": 15
   },
   {
    "label": "Espresso ×2",
    "color": "#3b1f12",
    "pct": 30
   },
   {
    "label": "Steamed milk",
    "color": "#f3e9dc",
    "pct": 55
   }
  ]
 },
 {
  "id": 9,
  "name": "Iced Latte",
  "cat": "latte",
  "price": 4.5,
  "rating": 4.7,
  "tag": "Cold",
  "image": "iced-latte",
  "desc": "Espresso, cold milk, ice. Simple, balanced, refreshing.",
  "ingredients": [
   {
    "label": "Ice",
    "color": "#d9eef5",
    "pct": 30
   },
   {
    "label": "Cold milk",
    "color": "#f3e9dc",
    "pct": 45
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 25
   }
  ]
 },
 {
  "id": 10,
  "name": "Hazelnut Latte",
  "cat": "latte",
  "price": 5.0,
  "rating": 4.8,
  "tag": "Nutty",
  "image": "hazelnut-latte",
  "desc": "Roasted hazelnut praline, espresso and a swirl of cream over latte art.",
  "ingredients": [
   {
    "label": "Hazelnut praline",
    "color": "#a8743f",
    "pct": 20
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 30
   },
   {
    "label": "Steamed milk",
    "color": "#f3e9dc",
    "pct": 35
   },
   {
    "label": "Cream",
    "color": "#fff6e6",
    "pct": 15
   }
  ]
 },
 {
  "id": 11,
  "name": "Chai Latte",
  "cat": "latte",
  "price": 4.9,
  "rating": 4.6,
  "tag": "Spiced",
  "image": "chai-latte",
  "desc": "House-blend black tea, cardamom, cinnamon, clove, steamed milk.",
  "ingredients": [
   {
    "label": "Spiced black tea",
    "color": "#b98557",
    "pct": 50
   },
   {
    "label": "Steamed milk",
    "color": "#f3e9dc",
    "pct": 40
   },
   {
    "label": "Cinnamon",
    "color": "#c98a3a",
    "pct": 10
   }
  ]
 },
 {
  "id": 12,
  "name": "Flat White",
  "cat": "flatwhite",
  "price": 4.6,
  "rating": 4.8,
  "tag": "Smooth",
  "image": "flat-white",
  "desc": "Double ristretto under thin microfoam. Australasian classic, perfectly poured.",
  "ingredients": [
   {
    "label": "Ristretto ×2",
    "color": "#3b1f12",
    "pct": 55
   },
   {
    "label": "Microfoam",
    "color": "#f3e9dc",
    "pct": 45
   }
  ]
 },
 {
  "id": 13,
  "name": "Cortado",
  "cat": "flatwhite",
  "price": 4.4,
  "rating": 4.7,
  "tag": "Balanced",
  "image": "cortado",
  "desc": "Espresso cut with warm milk in equal measure. Small but mighty.",
  "ingredients": [
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 50
   },
   {
    "label": "Warm milk",
    "color": "#f3e9dc",
    "pct": 50
   }
  ]
 },
 {
  "id": 14,
  "name": "Matcha Latte",
  "cat": "matcha",
  "price": 5.2,
  "rating": 4.8,
  "tag": "Ceremonial",
  "image": "matcha-latte",
  "desc": "Stone-ground ceremonial matcha whisked with steamed milk.",
  "ingredients": [
   {
    "label": "Ceremonial matcha",
    "color": "#7fa548",
    "pct": 35
   },
   {
    "label": "Steamed milk",
    "color": "#b8d48c",
    "pct": 65
   }
  ]
 },
 {
  "id": 15,
  "name": "Iced Matcha",
  "cat": "matcha",
  "price": 5.4,
  "rating": 4.7,
  "tag": "Cold",
  "image": "iced-matcha",
  "desc": "Matcha shaken with ice and milk. Vibrant green, gently sweet.",
  "ingredients": [
   {
    "label": "Ice",
    "color": "#d9eef5",
    "pct": 25
   },
   {
    "label": "Milk",
    "color": "#f3e9dc",
    "pct": 40
   },
   {
    "label": "Matcha",
    "color": "#7fa548",
    "pct": 35
   }
  ]
 },
 {
  "id": 16,
  "name": "Matcha Cloud",
  "cat": "matcha",
  "price": 5.8,
  "rating": 4.9,
  "tag": "Signature",
  "image": "matcha-cloud",
  "desc": "Matcha, espresso, brown sugar and cold foam. A dual-layered wonder.",
  "ingredients": [
   {
    "label": "Milk & ice",
    "color": "#f3e9dc",
    "pct": 30
   },
   {
    "label": "Matcha",
    "color": "#7fa548",
    "pct": 25
   },
   {
    "label": "Brown sugar",
    "color": "#8b5a2b",
    "pct": 15
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 15
   },
   {
    "label": "Cold foam",
    "color": "#fffaf2",
    "pct": 15
   }
  ]
 },
 {
  "id": 17,
  "name": "Honey Lavender Latte",
  "cat": "signature",
  "price": 6.2,
  "rating": 5.0,
  "tag": "Barista's Choice",
  "image": "honey-lavender-latte",
  "desc": "Wildflower honey, French lavender, double shot, oat milk.",
  "ingredients": [
   {
    "label": "Wildflower honey",
    "color": "#e3b23c",
    "pct": 15
   },
   {
    "label": "Lavender",
    "color": "#b9a3d6",
    "pct": 10
   },
   {
    "label": "Espresso ×2",
    "color": "#3b1f12",
    "pct": 30
   },
   {
    "label": "Oat milk",
    "color": "#f3e9dc",
    "pct": 45
   }
  ]
 },
 {
  "id": 18,
  "name": "Brown Sugar Shaken",
  "cat": "signature",
  "price": 6.0,
  "rating": 4.9,
  "tag": "Hand-Shaken",
  "image": "brown-sugar-shaken",
  "desc": "Brown sugar syrup shaken with espresso and cinnamon. Frothy, cool.",
  "ingredients": [
   {
    "label": "Brown sugar syrup",
    "color": "#8b5a2b",
    "pct": 20
   },
   {
    "label": "Ice",
    "color": "#d9eef5",
    "pct": 25
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 35
   },
   {
    "label": "Froth & cinnamon",
    "color": "#fffaf2",
    "pct": 20
   }
  ]
 },
 {
  "id": 19,
  "name": "Spiced Mocha",
  "cat": "signature",
  "price": 6.4,
  "rating": 4.8,
  "tag": "Rich",
  "image": "spiced-mocha",
  "desc": "70% dark chocolate, espresso, a whisper of chili, steamed milk.",
  "ingredients": [
   {
    "label": "Dark chocolate",
    "color": "#4a2615",
    "pct": 25
   },
   {
    "label": "Espresso",
    "color": "#3b1f12",
    "pct": 25
   },
   {
    "label": "Chili",
    "color": "#c98a3a",
    "pct": 5
   },
   {
    "label": "Steamed milk",
    "color": "#f3e9dc",
    "pct": 45
   }
  ]
 },
 {
  "id": 20,
  "name": "House Blend Pour Over",
  "cat": "signature",
  "price": 5.5,
  "rating": 4.9,
  "tag": "Slow Brew",
  "image": "pour-over",
  "desc": "Single origin, hand-poured bloom by bloom. Three minutes of patience.",
  "ingredients": [
   {
    "label": "Hand-poured coffee",
    "color": "#8a5a3b",
    "pct": 100
   }
  ]
 },
 {
  "id": 21,
  "name": "Butter Croissant",
  "cat": "desserts",
  "price": 3.8,
  "rating": 4.9,
  "tag": "Baked Daily",
  "image": "croissant",
  "desc": "72-hour laminated dough, baked until shatteringly flaky.",
  "ingredients": [
   {
    "label": "Laminated dough",
    "color": "#dcb07a",
    "pct": 60
   },
   {
    "label": "French butter",
    "color": "#e8b65a",
    "pct": 40
   }
  ]
 },
 {
  "id": 22,
  "name": "Pain au Chocolat",
  "cat": "desserts",
  "price": 4.2,
  "rating": 4.8,
  "tag": "Two Bars",
  "image": "pain-chocolat",
  "desc": "Same croissant dough, two batons of 70% dark chocolate inside.",
  "ingredients": [
   {
    "label": "Croissant dough",
    "color": "#dcb07a",
    "pct": 55
   },
   {
    "label": "Butter",
    "color": "#e8b65a",
    "pct": 20
   },
   {
    "label": "70% chocolate",
    "color": "#4a2615",
    "pct": 25
   }
  ]
 },
 {
  "id": 23,
  "name": "Almond Danish",
  "cat": "desserts",
  "price": 4.5,
  "rating": 4.7,
  "tag": "Frangipane",
  "image": "almond-danish",
  "desc": "Frangipane cream, toasted almonds, light glaze. French-style.",
  "ingredients": [
   {
    "label": "Danish dough",
    "color": "#dcb07a",
    "pct": 45
   },
   {
    "label": "Frangipane",
    "color": "#efd9a7",
    "pct": 30
   },
   {
    "label": "Toasted almonds",
    "color": "#d9b98a",
    "pct": 25
   }
  ]
 },
 {
  "id": 24,
  "name": "Tiramisu",
  "cat": "desserts",
  "price": 6.0,
  "rating": 4.9,
  "tag": "House-Made",
  "image": "tiramisu",
  "desc": "Espresso-soaked ladyfingers, mascarpone, dark cocoa dust.",
  "ingredients": [
   {
    "label": "Espresso ladyfingers",
    "color": "#a8743f",
    "pct": 40
   },
   {
    "label": "Mascarpone",
    "color": "#f5ead2",
    "pct": 45
   },
   {
    "label": "Cocoa dust",
    "color": "#6b3d22",
    "pct": 15
   }
  ]
 }
];
