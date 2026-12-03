/**
 * Desi & Delicious – Centralized Brand & Menu Data (Synced with 2-Page PDF Menu)
 */

window.DD_CONFIG = {
  brandName: "Desi & Delicious",
  shortName: "D&D",
  tagline: "Desi Bhi, Delicious Bhi",
  subtitle: "North • South • Chinese | 100% Pure Veg",
  dietaryBadge: "100% Pure Vegetarian",
  officialDomain: "https://www.desianddelicious.com",
  logo: "assets/images/dd-logo.jpg",
  hours: "10:00 AM – 11:00 PM",
  freeDeliveryThreshold: 150,
  theme: {
    bgPrimary: "#FAF2E1",
    bgSecondary: "#F2E2C4",
    cardBg: "#FFFBF2",
    goldLight: "#F7E1AC",
    goldSoft: "#DFB55B",
    goldMain: "#E09E1B",
    goldDeep: "#B57600",
    navy: "#061A2B",
    navySecondary: "#102F48",
    textDark: "#1A2433",
    textMuted: "#5A5042"
  },
  phones: [
    { display: "97798-73685", raw: "9779873685", whatsapp: "919779873685" },
    { display: "70870-12344", raw: "7087012344", whatsapp: "917087012344" }
  ],
  location: {
    lines: [
      "Near Golden Gym,",
      "Law Gate, LPU,",
      "Phagwara, Punjab, India"
    ],
    fullAddress: "Near Golden Gym, Law Gate, LPU, Phagwara, Punjab, India",
    mapsQueryUrl: "https://www.google.com/maps/search/?api=1&query=Near+Golden+Gym+Law+Gate+LPU+Phagwara+Punjab+India",
    mapsEmbedUrl: "https://maps.google.com/maps?q=Law+Gate+LPU+Phagwara+Punjab+India&t=&z=15&ie=UTF8&iwloc=&output=embed"
  },
  instagram: {
    handle: "@desindelicious1",
    url: "https://www.instagram.com/desindelicious1/"
  }
};

window.DD_HERO_SLIDES = [
  {
    src: "assets/images/hero-feast.jpg",
    title: "D&D Special Thali",
    badge: "North • South • Chinese • Pure Veg",
    priceLabel: "₹110 / ₹160",
    itemId: "th-2",
    targetCategory: "indian-thali"
  },
  {
    src: "assets/images/dish-dosa-brass.jpg",
    title: "Crisp Masala Dosa",
    badge: "Highly Ordered • South Indian",
    priceLabel: "₹90",
    itemId: "ds-3",
    targetCategory: "dosas-uttapams"
  },
  {
    src: "assets/images/cat-south-indian.jpg",
    title: "Bahubali Masala Dosa",
    badge: "Crowd Favourite • Signature",
    priceLabel: "₹300",
    itemId: "ds-9",
    targetCategory: "dosas-uttapams"
  },
  {
    src: "assets/images/cat-burger-fries.jpg",
    title: "Peri Peri Fries & Burger",
    badge: "Choti Bhookh • Appetizers",
    priceLabel: "₹80",
    itemId: "ap-5",
    targetCategory: "appetizers"
  },
  {
    src: "assets/images/dish-pasta-mix.jpg",
    title: "Butter Paneer Masala",
    badge: "Rich & Creamy Main Course",
    priceLabel: "Half ₹170 / Full ₹230",
    itemId: "pm-9",
    targetCategory: "paneer-mushrooms"
  }
];

window.DD_CATEGORIES = [
  { id: "dosas-uttapams", name: "Dosas & Uttapams", shortDesc: "Crisp golden dosas & uttapams (Ghee & Butter Rs. 20 separately)", image: "assets/images/dish-dosa-brass.jpg" },
  { id: "south-specials", name: "South Specials", shortDesc: "Vada Sambar, Idli Sambar, Punugullu & Sambar Rice", image: "assets/images/dish-idli-sambar.jpg" },
  { id: "appetizers", name: "Appetizers", shortDesc: "Choti Bhookh — burgers, Maggi, fries, sandwiches & noodles", image: "assets/images/cat-burger-fries.jpg" },
  { id: "indian-thali", name: "Indian Veg Thali", shortDesc: "Homestyle North Indian Thalis & Fresh Extras", image: "assets/images/hero-feast.jpg" },
  { id: "indian-breads", name: "Indian Breads", shortDesc: "Soft tawa rotis and hot stuffed paranthas", image: "assets/images/dish-paratha.jpg" },
  { id: "rice", name: "Rice", shortDesc: "Jeera rice, matar pulao, biryani & fried rice", image: "assets/images/cat-fried-rice.jpg" },
  { id: "rice-bowls", name: "Rice Bowls", shortDesc: "Half & Full Dal, Nutri, Chana, Rajma, Kadhi & Paneer bowls", image: "assets/images/cat-fried-rice.jpg" },
  { id: "curries", name: "Dal & Veg Curries", shortDesc: "Dal Specials, Aloo Delights & Classic Veg Curries", image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "paneer-mushrooms", name: "Paneer & Mushrooms", shortDesc: "Rich creamy paneer & mushroom main course specials", image: "assets/images/dish-pasta-mix.jpg" },
  { id: "beverages", name: "Beverages", shortDesc: "Lassi, refreshing mojitos, cold coffee & krushers", image: "assets/images/cat-breakfast.jpg" }
];

window.DD_MENU_ITEMS = [
  { id: "ds-1", categoryId: "dosas-uttapams", name: "Paper Dosa", description: "Ghee and Butter Charges Rs. 20 separately", price: 60, image: "assets/images/dish-dosa-paper.jpg" },
  { id: "ds-2", categoryId: "dosas-uttapams", name: "Onion Dosa", description: "Ghee and Butter Charges Rs. 20 separately", price: 85, image: "assets/images/dish-dosa-brass.jpg" },
  { id: "ds-3", categoryId: "dosas-uttapams", name: "Masala Dosa", description: "Highly Ordered • Crisp dosa with spiced potato filling", price: 90, popular: true, image: "assets/images/dish-dosa-brass.jpg" },
  { id: "ds-4", categoryId: "dosas-uttapams", name: "Onion Masala Dosa", description: "Ghee and Butter Charges Rs. 20 separately", price: 95, image: "assets/images/dish-dosa-brass.jpg" },
  { id: "ds-5", categoryId: "dosas-uttapams", name: "Paneer Dosa", description: "Highly Ordered • Stuffed with spiced grated paneer", price: 120, popular: true, image: "assets/images/dish-dosa-brass.jpg" },
  { id: "ds-6", categoryId: "dosas-uttapams", name: "Rava Dosa", description: "Crispy semolina crepe served with sambar & chutneys", price: 140, image: "assets/images/dish-dosa-paper.jpg" },
  { id: "ds-7", categoryId: "dosas-uttapams", name: "D & D Special Dosa", description: "Chef signature special dosa", price: 160, image: "assets/images/cat-south-indian.jpg" },
  { id: "ds-8", categoryId: "dosas-uttapams", name: "Bahubali Paper Dosa", description: "Extra-large crisp Bahubali paper dosa", price: 180, image: "assets/images/dish-dosa-paper.jpg" },
  { id: "ds-9", categoryId: "dosas-uttapams", name: "Bahubali Masala Dosa", description: "Highly Ordered • Giant Bahubali masala feast", price: 300, popular: true, image: "assets/images/cat-south-indian.jpg" },
  { id: "ds-10", categoryId: "dosas-uttapams", name: "Bahubali Paneer Dosa", description: "Giant crisp dosa loaded with paneer masala", price: 350, image: "assets/images/cat-south-indian.jpg" },
  { id: "ut-1", categoryId: "dosas-uttapams", name: "Onion Uttapam", price: 80, image: "assets/images/dish-uttapam.jpg" },
  { id: "ut-2", categoryId: "dosas-uttapams", name: "Mix Veg Uttapam", price: 80, image: "assets/images/dish-uttapam.jpg" },
  { id: "ut-3", categoryId: "dosas-uttapams", name: "Paneer Uttapam", price: 120, image: "assets/images/dish-uttapam.jpg" },

  { id: "ss-1", categoryId: "south-specials", name: "Vada Sambar (2 Pcs)", price: 70, image: "assets/images/dish-idli-sambar.jpg" },
  { id: "ss-2", categoryId: "south-specials", name: "Idli Sambar (4 Pcs)", description: "Highly Ordered • Soft steamed idlis with hot sambar", price: 70, popular: true, image: "assets/images/dish-idli-sambar.jpg" },
  { id: "ss-3", categoryId: "south-specials", name: "Punugullu (12 Pcs)", price: 70, image: "assets/images/dish-idli-sambar.jpg" },
  { id: "ss-4", categoryId: "south-specials", name: "Sambar Rice", description: "Highly Ordered • Comforting South Indian sambar rice", price: 70, popular: true, image: "assets/images/cat-south-indian.jpg" },

  { id: "ap-1", categoryId: "appetizers", name: "Veg Burger", price: 50, image: "assets/images/cat-burger-fries.jpg" },
  { id: "ap-2", categoryId: "appetizers", name: "Plain Maggi", price: 60, image: "assets/images/cat-maggi.jpg" },
  { id: "ap-3", categoryId: "appetizers", name: "Veg Maggi", price: 70, image: "assets/images/cat-maggi.jpg" },
  { id: "ap-4", categoryId: "appetizers", name: "Masala Fries", price: 70, image: "assets/images/cat-burger-fries.jpg" },
  { id: "ap-5", categoryId: "appetizers", name: "Peri Peri Fries", description: "Highly Ordered", price: 80, popular: true, image: "assets/images/cat-burger-fries.jpg" },
  { id: "ap-6", categoryId: "appetizers", name: "Veg Grilled Sandwich", price: 80, image: "assets/images/dish-sandwich-club.jpg" },
  { id: "ap-7", categoryId: "appetizers", name: "Honey Chilli Potato", description: "Highly Ordered", price: 90, popular: true, image: "assets/images/cat-chinese-combo.jpg" },
  { id: "ap-8", categoryId: "appetizers", name: "Chilli Potato", price: 90, image: "assets/images/cat-chinese-combo.jpg" },
  { id: "ap-9", categoryId: "appetizers", name: "Veg Noodles", price: 90, image: "assets/images/dish-hakka-noodles.jpg" },

  { id: "th-1", categoryId: "indian-thali", name: "Budget Thali", description: "A simple and satisfying meal with 3 soft rotis, homestyle dal, seasonal sabzi, steamed rice and salad.", price: 70, image: "assets/images/hero-feast.jpg" },
  { id: "th-2", categoryId: "indian-thali", name: "Special Thali (Most Popular)", description: "A complete meal with 3 rotis, dal, 2 sabzis (dry & gravy including paneer), rice, sweet / raita, and salad.", price: 110, popular: true, image: "assets/images/hero-feast.jpg" },
  { id: "th-3", categoryId: "indian-thali", name: "D & D Special Thali (Full Meal)", description: "A rich and satisfying platter with 3 paranthas, your choice of dal/rajma/chana/kadhi, 3 sabzis (including paneer), rice, raita, salad, sweet, and masala papad.", price: 160, image: "assets/images/hero-feast.jpg" },
  { id: "ex-1", categoryId: "indian-thali", name: "Sweet (Extra)", price: 10, image: "assets/images/cat-breakfast.jpg" },
  { id: "ex-2", categoryId: "indian-thali", name: "Paneer (Extra)", price: 30, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "ex-3", categoryId: "indian-thali", name: "Dal / Sabzi / Raita (Extra)", price: 20, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "ex-4", categoryId: "indian-thali", name: "Roti (Extra)", price: 10, image: "assets/images/dish-paratha.jpg" },
  { id: "ex-5", categoryId: "indian-thali", name: "Papad (Extra)", price: 10, image: "assets/images/cat-breakfast.jpg" },

  { id: "br-1", categoryId: "indian-breads", name: "Plain Roti", price: 10, image: "assets/images/dish-paratha.jpg" },
  { id: "br-2", categoryId: "indian-breads", name: "Butter Tawa Roti", price: 12, image: "assets/images/dish-paratha.jpg" },
  { id: "br-3", categoryId: "indian-breads", name: "Plain Parantha", price: 20, image: "assets/images/dish-paratha.jpg" },
  { id: "br-4", categoryId: "indian-breads", name: "Lachha Parantha", price: 30, image: "assets/images/dish-paratha.jpg" },
  { id: "br-5", categoryId: "indian-breads", name: "Aloo Parantha", price: 30, image: "assets/images/dish-paratha.jpg" },
  { id: "br-6", categoryId: "indian-breads", name: "Gobhi Parantha", price: 30, image: "assets/images/dish-paratha.jpg" },
  { id: "br-7", categoryId: "indian-breads", name: "Muli Parantha (Seasonal)", price: 30, image: "assets/images/dish-paratha.jpg" },
  { id: "br-8", categoryId: "indian-breads", name: "Mix Parantha", price: 35, image: "assets/images/cat-breakfast.jpg" },
  { id: "br-9", categoryId: "indian-breads", name: "Paneer Parantha", price: 50, image: "assets/images/dish-paratha.jpg" },

  { id: "rc-1", categoryId: "rice", name: "Jeera Rice", sizes: { Half: 80, Full: 110 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rc-2", categoryId: "rice", name: "Matar Pulao", sizes: { Half: 90, Full: 120 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rc-3", categoryId: "rice", name: "Veg Biryani with Raita", sizes: { Half: 110, Full: 150 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rc-4", categoryId: "rice", name: "Paneer Biryani with Raita", sizes: { Half: 130, Full: 180 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rc-5", categoryId: "rice", name: "Veg Fried Rice", price: 70, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rc-6", categoryId: "rice", name: "Paneer Fried Rice", price: 100, image: "assets/images/cat-fried-rice.jpg" },

  { id: "rb-1", categoryId: "rice-bowls", name: "Dal Rice Bowl", sizes: { Half: 70, Full: 100 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rb-2", categoryId: "rice-bowls", name: "Nutri Rice Bowl", sizes: { Half: 80, Full: 100 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rb-3", categoryId: "rice-bowls", name: "White/Black Chana Rice Bowl", description: "Highly Ordered", sizes: { Half: 80, Full: 100 }, popular: true, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "rb-4", categoryId: "rice-bowls", name: "Rajma Rice Bowl", description: "Highly Ordered", sizes: { Half: 80, Full: 100 }, popular: true, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rb-5", categoryId: "rice-bowls", name: "Kadhi Rice Bowl", sizes: { Half: 80, Full: 100 }, image: "assets/images/cat-fried-rice.jpg" },
  { id: "rb-6", categoryId: "rice-bowls", name: "Paneer Rice Bowl", description: "Highly Ordered", sizes: { Half: 80, Full: 100 }, popular: true, image: "assets/images/cat-fried-rice.jpg" },

  { id: "cr-1", categoryId: "curries", name: "Dal Fry", description: "Classic yellow dal tempered with desi tadka.", sizes: { Half: 110, Full: 160 }, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "cr-2", categoryId: "curries", name: "Special Desi Ghee Dal Tadka", description: "Classic dal tempered with desi ghee with special punjabi tadka.", sizes: { Half: 130, Full: 180 }, popular: true, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "cr-3", categoryId: "curries", name: "Aloo Jeera", description: "Stir-fried potatoes with aromatic cumin flavors.", sizes: { Half: 110, Full: 160 }, image: "assets/images/dish-poha.jpg" },
  { id: "cr-4", categoryId: "curries", name: "Aloo Bhurji", description: "Spiced mashed potatoes cooked to perfection.", sizes: { Half: 110, Full: 160 }, popular: true, image: "assets/images/dish-poha.jpg" },
  { id: "cr-5", categoryId: "curries", name: "Aloo Matar", description: "Potatoes and peas in a homely masala gravy.", sizes: { Half: 120, Full: 160 }, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "cr-6", categoryId: "curries", name: "Dum Aloo", description: "Baby potatoes slow-cooked in rich, spicy gravy.", sizes: { Half: 150, Full: 210 }, popular: true, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "cr-7", categoryId: "curries", name: "Chana Masala", description: "Tangy and spicy chickpea curry with bold flavours.", sizes: { Half: 130, Full: 190 }, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "cr-8", categoryId: "curries", name: "Mix Veg", description: "A colourful mix of fresh vegetables in rich gravy.", sizes: { Half: 130, Full: 190 }, popular: true, image: "assets/images/hero-feast.jpg" },

  { id: "pm-1", categoryId: "paneer-mushrooms", name: "Matar Mushroom", description: "Peas and mushrooms in a rich, comforting gravy.", sizes: { Half: 140, Full: 190 }, popular: true, image: "assets/images/dish-pasta-mix.jpg" },
  { id: "pm-2", categoryId: "paneer-mushrooms", name: "Mushroom Do Pyaza", description: "Juicy mushrooms cooked with double onion masala.", sizes: { Half: 150, Full: 210 }, popular: true, image: "assets/images/dish-pasta-red.jpg" },
  { id: "pm-3", categoryId: "paneer-mushrooms", name: "Mushroom Masala", description: "Flavour-packed mushrooms in spicy north indian curry.", sizes: { Half: 150, Full: 210 }, image: "assets/images/dish-pasta-red.jpg" },
  { id: "pm-4", categoryId: "paneer-mushrooms", name: "Matar Paneer", description: "Soft paneer cubes with peas in flavourful gravy.", sizes: { Half: 140, Full: 190 }, popular: true, image: "assets/images/hero-feast.jpg" },
  { id: "pm-5", categoryId: "paneer-mushrooms", name: "Cheese Tomato", description: "Cheesy delight in a tangy tomato-based sauce.", sizes: { Half: 150, Full: 210 }, image: "assets/images/dish-pasta-red.jpg" },
  { id: "pm-6", categoryId: "paneer-mushrooms", name: "Shahi Paneer", description: "Royal creamy curry with rich cashew flavours.", sizes: { Half: 150, Full: 210 }, popular: true, image: "assets/images/dish-pasta-mix.jpg" },
  { id: "pm-7", categoryId: "paneer-mushrooms", name: "Paneer Do Pyaza", description: "Double onion magic with soft paneer cubes.", sizes: { Half: 150, Full: 210 }, image: "assets/images/dish-chana-bhatura.jpg" },
  { id: "pm-8", categoryId: "paneer-mushrooms", name: "Kadai Paneer", description: "Spicy paneer tossed with capsicum and bold masala.", sizes: { Half: 160, Full: 220 }, popular: true, image: "assets/images/dish-pasta-red.jpg" },
  { id: "pm-9", categoryId: "paneer-mushrooms", name: "Butter Paneer Masala", description: "Creamy, buttery and mildly sweet indulgence.", sizes: { Half: 170, Full: 230 }, popular: true, image: "assets/images/dish-pasta-mix.jpg" },
  { id: "pm-10", categoryId: "paneer-mushrooms", name: "Paneer Lababdar", description: "Rich creamy, smoky gravy with a perfect balance of spices.", sizes: { Half: 170, Full: 230 }, popular: true, image: "assets/images/dish-pasta-red.jpg" },
  { id: "pm-11", categoryId: "paneer-mushrooms", name: "Paneer Chilli", description: "A special combo of flavours crafted for true paneer lovers.", sizes: { Half: 180, Full: 250 }, image: "assets/images/cat-chinese-combo.jpg" },
  { id: "pm-12", categoryId: "paneer-mushrooms", name: "Paneer Bhurji", description: "Crumbled paneer cooked with butter, spices and herbs.", sizes: { Half: 180, Full: 250 }, image: "assets/images/dish-chana-bhatura.jpg" },

  { id: "bv-1", categoryId: "beverages", name: "Lassi", price: 50, image: "assets/images/cat-breakfast.jpg" },
  { id: "bv-2", categoryId: "beverages", name: "Blueberry Mojito", price: 70, image: "assets/images/cat-pasta.jpg" },
  { id: "bv-3", categoryId: "beverages", name: "Green Apple Mojito", price: 70, image: "assets/images/cat-pasta.jpg" },
  { id: "bv-4", categoryId: "beverages", name: "Blood Orange Mojito", price: 70, image: "assets/images/cat-pasta.jpg" },
  { id: "bv-5", categoryId: "beverages", name: "Cold Coffee", price: 80, image: "assets/images/cat-breakfast.jpg" },
  { id: "bv-6", categoryId: "beverages", name: "Oreo Krusher", price: 80, image: "assets/images/cat-burger-fries.jpg" },
  { id: "bv-7", categoryId: "beverages", name: "KitKat Krusher", price: 80, image: "assets/images/cat-burger-fries.jpg" }
];

window.DD_CRAVINGS = [
  { title: "Dosas & Uttapams", subtitle: "Masala, Paneer, Rava & Bahubali Dosas + Uttapams", targetCategory: "dosas-uttapams", image: "assets/images/dish-dosa-brass.jpg", cta: "Explore Dosas" },
  { title: "South Specials", subtitle: "Idli Sambar, Vada Sambar, Punugullu & Sambar Rice", targetCategory: "south-specials", image: "assets/images/dish-idli-sambar.jpg", cta: "Explore South Specials" },
  { title: "Indian Veg Thali", subtitle: "Budget, Special & D&D Full Meal Pure Veg Thalis", targetCategory: "indian-thali", image: "assets/images/hero-feast.jpg", cta: "Explore Thalis" },
  { title: "Choti Bhookh", subtitle: "Burgers, Peri Peri Fries, Maggi, Sandwiches & Noodles", targetCategory: "appetizers", image: "assets/images/cat-burger-fries.jpg", cta: "Explore Appetizers" },
  { title: "Rice Bowls & Biryani", subtitle: "Rajma, Chana, Kadhi, Paneer Bowls & Veg Biryani", targetCategory: "rice-bowls", image: "assets/images/cat-fried-rice.jpg", cta: "Explore Rice Bowls" },
  { title: "Paneer & Dal Tadka", subtitle: "Butter Paneer Masala, Kadai Paneer, Lababdar & Dal", targetCategory: "paneer-mushrooms", image: "assets/images/dish-pasta-mix.jpg", cta: "Explore Curries" }
];

window.DD_SPECIAL_DISH_IDS = ["th-2", "ds-3", "ds-9", "ss-2", "ap-5", "pm-9"];

window.DD_GALLERY = [
  { src: "assets/images/hero-feast.jpg", title: "D&D Special Veg Thali Spread", category: "Indian Veg Thali", tall: true },
  { src: "assets/images/dish-dosa-brass.jpg", title: "Crisp Masala & Paneer Dosa", category: "Dosas & Uttapams", tall: false },
  { src: "assets/images/dish-idli-sambar.jpg", title: "Idli & Vada Sambar", category: "South Specials", tall: false },
  { src: "assets/images/cat-south-indian.jpg", title: "Bahubali Masala Dosa", category: "Dosas & Uttapams", tall: true },
  { src: "assets/images/cat-burger-fries.jpg", title: "Veg Burger & Peri Peri Fries", category: "Appetizers", tall: false },
  { src: "assets/images/cat-fried-rice.jpg", title: "Paneer & Rajma Rice Bowls", category: "Rice Bowls", tall: true },
  { src: "assets/images/dish-paratha.jpg", title: "Hot Stuffed Paranthas & Roti", category: "Indian Breads", tall: false },
  { src: "assets/images/dish-chana-bhatura.jpg", title: "Desi Ghee Dal & Chana Masala", category: "Dal & Veg Curries", tall: false },
  { src: "assets/images/cat-maggi.jpg", title: "Veg Masala Maggi", category: "Appetizers", tall: false },
  { src: "assets/images/cat-chinese-combo.jpg", title: "Honey Chilli Potato", category: "Appetizers", tall: true },
  { src: "assets/images/dish-sandwich-club.jpg", title: "Veg Grilled Sandwich", category: "Appetizers", tall: false },
  { src: "assets/images/dish-pasta-mix.jpg", title: "Butter Paneer Masala", category: "Paneer Specials", tall: false }
];
