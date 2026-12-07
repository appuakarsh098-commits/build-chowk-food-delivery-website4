import "dotenv/config";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { restaurants, menuItems, users, orders } from "./schema";
import { hashPassword } from "../lib/password";
import { DEMO_CREDENTIALS } from "../lib/data";

const IMG = {
  hero: "/images/hero.svg",
  biryani: "/images/cat-biryani.svg",
  pizza: "/images/cat-pizza.svg",
  burger: "/images/cat-burger.svg",
  dosa: "/images/cat-dosa.svg",
  curry: "/images/cat-curry.svg",
  noodles: "/images/cat-noodles.svg",
  dessert: "/images/cat-dessert.svg",
  rolls: "/images/cat-rolls.svg",
  salad: "/images/cat-salad.svg",
};

type SeedItem = {
  category: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isVeg?: boolean;
  isBestseller?: boolean;
};

type SeedRestaurant = {
  slug: string;
  name: string;
  cuisines: string[];
  rating: string;
  totalRatings: string;
  deliveryTime: string;
  costForTwo: number;
  area: string;
  imageUrl: string;
  offer?: string;
  promoted?: boolean;
  pureVeg?: boolean;
  deliveryFee: number;
  sortOrder: number;
  menu: SeedItem[];
};

const DATA: SeedRestaurant[] = [
  {
    slug: "nawab-biryani-house",
    name: "Nawab Biryani House",
    cuisines: ["Biryani", "Mughlai", "Kebabs"],
    rating: "4.6",
    totalRatings: "5K+",
    deliveryTime: "30-35 min",
    costForTwo: 600,
    area: "Jama Masjid Chowk",
    imageUrl: IMG.biryani,
    offer: "50% OFF up to ₹100",
    promoted: true,
    deliveryFee: 25,
    sortOrder: 1,
    menu: [
      { category: "Recommended", name: "Chicken Dum Biryani", description: "Slow-cooked basmati layered with succulent chicken, saffron milk and crispy birista. Served with mirchi ka salan and raita.", price: 289, imageUrl: IMG.biryani, isBestseller: true },
      { category: "Recommended", name: "Mutton Biryani", description: "Tender mutton pieces marinated overnight, sealed and dum-cooked with aged basmati and whole spices.", price: 389, imageUrl: IMG.biryani },
      { category: "Recommended", name: "Subz Biryani", description: "Garden vegetables and paneer layered with fragrant rice, mint and fried onions. A vegetarian nawabi classic.", price: 229, imageUrl: IMG.biryani, isVeg: true },
      { category: "Kebabs", name: "Murgh Malai Tikka", description: "Cream-cheese marinated chicken charred in the tandoor, finished with kasuri methi butter.", price: 249, imageUrl: IMG.rolls },
      { category: "Kebabs", name: "Lamb Seekh Kebab", description: "Hand-minced lamb skewers with green chilli, coriander and garam masala, grilled over coals.", price: 279, imageUrl: IMG.rolls },
      { category: "Curries", name: "Chicken Korma", description: "Slow-braised chicken in a rich cashew-onion gravy with kewra and saffron.", price: 299, imageUrl: IMG.curry },
      { category: "Curries", name: "Dal-e-Nawab", description: "Black urad simmered for 12 hours, tempered with ghee and red chilli.", price: 199, imageUrl: IMG.curry, isVeg: true },
      { category: "Desserts", name: "Shahi Tukda", description: "Crisp fried bread soaked in saffron rabri, topped with pistachios and silver leaf.", price: 129, imageUrl: IMG.dessert, isVeg: true },
      { category: "Desserts", name: "Kesar Phirni", description: "Chilled ground-rice pudding set in earthen bowls with saffron and almonds.", price: 99, imageUrl: IMG.dessert, isVeg: true },
    ],
  },
  {
    slug: "slice-society",
    name: "Slice Society",
    cuisines: ["Pizza", "Italian", "Fast Food"],
    rating: "4.4",
    totalRatings: "2K+",
    deliveryTime: "25-30 min",
    costForTwo: 500,
    area: "Khan Market",
    imageUrl: IMG.pizza,
    offer: "Buy 1 Get 1 Free",
    deliveryFee: 30,
    sortOrder: 2,
    menu: [
      { category: "Recommended", name: "Margherita Blast", description: "San Marzano tomato sauce, fresh mozzarella, basil and cold-pressed olive oil on a blistered wood-fired crust.", price: 249, imageUrl: IMG.pizza, isVeg: true, isBestseller: true },
      { category: "Recommended", name: "Pepperoni Loaded", description: "Double pepperoni, mozzarella and a hot honey drizzle on our 48-hour proofed dough.", price: 399, imageUrl: IMG.pizza },
      { category: "Wood-Fired Pizzas", name: "Farmhouse Feast", description: "Crunchy capsicum, onion, sweet corn, mushroom and extra cheese on a herbed tomato base.", price: 349, imageUrl: IMG.pizza, isVeg: true },
      { category: "Wood-Fired Pizzas", name: "Peri Peri Chicken", description: "Flame-grilled peri peri chicken, jalapeños, roasted peppers and chipotle mayo swirl.", price: 379, imageUrl: IMG.pizza },
      { category: "Sides", name: "Cheesy Garlic Breadsticks", description: "Freshly baked breadsticks brushed with garlic butter and loaded with mozzarella.", price: 149, imageUrl: IMG.pizza, isVeg: true },
      { category: "Sides", name: "Choco Lava Cake", description: "Warm chocolate cake with a gooey molten center. Handle with care.", price: 109, imageUrl: IMG.dessert, isVeg: true },
      { category: "Beverages", name: "Virgin Mint Mojito", description: "Muddled mint, lime and soda over crushed ice. The perfect pizza partner.", price: 99, imageUrl: IMG.salad, isVeg: true },
    ],
  },
  {
    slug: "burger-junction",
    name: "Burger Junction",
    cuisines: ["Burgers", "American", "Beverages"],
    rating: "4.3",
    totalRatings: "3K+",
    deliveryTime: "20-25 min",
    costForTwo: 400,
    area: "Hudson Lane",
    imageUrl: IMG.burger,
    offer: "₹125 OFF above ₹299",
    deliveryFee: 20,
    sortOrder: 3,
    menu: [
      { category: "Recommended", name: "Double Cheese Blast", description: "Two smashed patties, double cheddar, caramelised onions and secret junction sauce in a toasted brioche.", price: 249, imageUrl: IMG.burger, isBestseller: true },
      { category: "Recommended", name: "Classic Smash Burger", description: "A single crispy-edged smashed patty, American cheese, pickles and mustard mayo.", price: 179, imageUrl: IMG.burger },
      { category: "Burgers", name: "Crispy Chicken Burger", description: "Buttermilk-fried chicken thigh, chipotle mayo, iceberg and pickled jalapeños.", price: 199, imageUrl: IMG.burger },
      { category: "Burgers", name: "Paneer Crunch Burger", description: "Crisp-fried spiced paneer patty with mint mayo and crunchy slaw.", price: 169, imageUrl: IMG.burger, isVeg: true },
      { category: "Sides", name: "Peri Peri Fries", description: "Skin-on fries dusted with fiery peri peri spice. Dangerously addictive.", price: 129, imageUrl: IMG.burger, isVeg: true },
      { category: "Shakes", name: "Belgian Chocolate Thickshake", description: "Slow-churned chocolate ice cream blended thick with brownie chunks.", price: 149, imageUrl: IMG.dessert, isVeg: true },
    ],
  },
  {
    slug: "dosa-district",
    name: "Dosa District",
    cuisines: ["South Indian", "Dosa", "Beverages"],
    rating: "4.5",
    totalRatings: "8K+",
    deliveryTime: "25-30 min",
    costForTwo: 300,
    area: "Karol Bagh",
    imageUrl: IMG.dosa,
    offer: "Flat ₹75 OFF above ₹249",
    pureVeg: true,
    deliveryFee: 25,
    sortOrder: 4,
    menu: [
      { category: "Recommended", name: "Masala Dosa", description: "Golden crisp crepe wrapped around spiced potato masala, served with sambar and three chutneys.", price: 149, imageUrl: IMG.dosa, isVeg: true, isBestseller: true },
      { category: "Recommended", name: "Mysore Masala Dosa", description: "Slathered with fiery garlic-red chilli chutney inside, extra butter on top.", price: 179, imageUrl: IMG.dosa, isVeg: true },
      { category: "Dosas", name: "Onion Rava Dosa", description: "Lacy semolina crepe studded with onions, green chillies and crushed pepper.", price: 169, imageUrl: IMG.dosa, isVeg: true },
      { category: "Dosas", name: "Butter Podi Dosa", description: "Dusted with gunpowder podi and a generous slab of white butter.", price: 189, imageUrl: IMG.dosa, isVeg: true },
      { category: "Idli & Vada", name: "Idli Sambar (4 pc)", description: "Pillow-soft steamed rice cakes dunked in hot sambar with coconut chutney.", price: 99, imageUrl: IMG.dosa, isVeg: true },
      { category: "Idli & Vada", name: "Medu Vada", description: "Crisp outside, fluffy inside — urad dal doughnuts with curry leaf tempering.", price: 89, imageUrl: IMG.dosa, isVeg: true },
      { category: "Beverages", name: "Filter Kaapi", description: "Strong peaberry blend frothed the davara-tumbler way, with jaggery option.", price: 59, imageUrl: IMG.dessert, isVeg: true },
    ],
  },
  {
    slug: "punjabi-tadka",
    name: "Punjabi Tadka",
    cuisines: ["North Indian", "Curries", "Breads"],
    rating: "4.5",
    totalRatings: "6K+",
    deliveryTime: "35-40 min",
    costForTwo: 550,
    area: "Rajouri Garden",
    imageUrl: IMG.curry,
    offer: "40% OFF up to ₹80",
    deliveryFee: 35,
    sortOrder: 5,
    menu: [
      { category: "Recommended", name: "Butter Chicken", description: "Tandoor-smoked chicken folded into a silky tomato-makhani gravy with cream and kasuri methi.", price: 329, imageUrl: IMG.curry, isBestseller: true },
      { category: "Recommended", name: "Dal Makhani", description: "The legend — black lentils simmered 18 hours over coals, finished with white butter.", price: 229, imageUrl: IMG.curry, isVeg: true },
      { category: "Mains", name: "Paneer Butter Masala", description: "Soft paneer cubes in a rich cashew-tomato gravy, mildly sweet and buttery.", price: 269, imageUrl: IMG.curry, isVeg: true },
      { category: "Mains", name: "Kadhai Chicken", description: "Rustic wok-tossed chicken with charred capsicum and freshly pounded coriander seeds.", price: 309, imageUrl: IMG.curry },
      { category: "Breads & Rice", name: "Garlic Naan", description: "Blistered tandoor naan brushed with garlic butter and coriander.", price: 59, imageUrl: IMG.curry, isVeg: true },
      { category: "Breads & Rice", name: "Jeera Rice", description: "Fluffy basmati tempered with ghee-roasted cumin.", price: 149, imageUrl: IMG.curry, isVeg: true },
      { category: "Beverages", name: "Punjabi Lassi", description: "Thick churned curd topped with malai, served sweet or salted in a kulhad.", price: 89, imageUrl: IMG.dessert, isVeg: true },
    ],
  },
  {
    slug: "wok-this-way",
    name: "Wok This Way",
    cuisines: ["Chinese", "Pan-Asian", "Noodles"],
    rating: "4.2",
    totalRatings: "4K+",
    deliveryTime: "30-35 min",
    costForTwo: 500,
    area: "Lajpat Nagar",
    imageUrl: IMG.noodles,
    offer: "30% OFF up to ₹75",
    deliveryFee: 30,
    sortOrder: 6,
    menu: [
      { category: "Recommended", name: "Chicken Hakka Noodles", description: "Wok-tossed noodles with shredded chicken, burnt garlic and spring onion on high flame.", price: 229, imageUrl: IMG.noodles, isBestseller: true },
      { category: "Recommended", name: "Veg Hakka Noodles", description: "Smoky street-style noodles with julienned carrots, cabbage and bean sprouts.", price: 189, imageUrl: IMG.noodles, isVeg: true },
      { category: "Rice & Noodles", name: "Schezwan Fried Rice", description: "Fiery house schezwan paste wok-fried with rice, egg optional, and scallions.", price: 209, imageUrl: IMG.noodles },
      { category: "Starters", name: "Chilli Paneer Dry", description: "Crisp paneer tossed with peppers in a sticky chilli-garlic glaze.", price: 249, imageUrl: IMG.noodles, isVeg: true },
      { category: "Starters", name: "Veg Manchurian", description: "Hand-rolled vegetable dumplings in a garlicky soy gravy.", price: 219, imageUrl: IMG.noodles, isVeg: true },
      { category: "Starters", name: "Crispy Spring Rolls", description: "Golden rolls stuffed with glass noodles and vegetables, sweet chilli dip alongside.", price: 159, imageUrl: IMG.rolls, isVeg: true },
      { category: "Mains", name: "Kung Pao Chicken", description: "Diced chicken, roasted peanuts and dried red chillies in a dark caramel sauce.", price: 289, imageUrl: IMG.noodles },
    ],
  },
  {
    slug: "the-sweet-stop",
    name: "The Sweet Stop",
    cuisines: ["Desserts", "Bakery", "Ice Cream"],
    rating: "4.7",
    totalRatings: "7K+",
    deliveryTime: "20-25 min",
    costForTwo: 350,
    area: "Bengali Market",
    imageUrl: IMG.dessert,
    offer: "Flat 20% OFF",
    deliveryFee: 20,
    sortOrder: 7,
    menu: [
      { category: "Recommended", name: "Fudgy Brownie Sundae", description: "Warm double-chocolate brownie, vanilla bean ice cream, salted caramel and toasted hazelnuts.", price: 199, imageUrl: IMG.dessert, isVeg: true, isBestseller: true },
      { category: "Recommended", name: "Gulab Jamun (6 pc)", description: "Khoya dumplings fried low and slow, soaked in rose-cardamom syrup. Served warm.", price: 129, imageUrl: IMG.dessert, isVeg: true },
      { category: "Bakery", name: "Red Velvet Pastry", description: "Layers of cocoa sponge and cream-cheese frosting with a chocolate shard.", price: 149, imageUrl: IMG.dessert, isVeg: true },
      { category: "Bakery", name: "Tiramisu Cup", description: "Espresso-soaked savoiardi layered with mascarpone cream and cocoa dust.", price: 229, imageUrl: IMG.dessert, isVeg: true },
      { category: "Indian Sweets", name: "Kesar Rasmalai", description: "Featherlight chenna discs steeped in saffron milk with pistachios.", price: 169, imageUrl: IMG.dessert, isVeg: true },
      { category: "Shakes", name: "Belgian Chocolate Shake", description: "Dark Belgian chocolate blended with vanilla ice cream, topped with shavings.", price: 179, imageUrl: IMG.dessert, isVeg: true },
    ],
  },
  {
    slug: "rolls-republic",
    name: "Rolls Republic",
    cuisines: ["Rolls", "Wraps", "Kebabs"],
    rating: "4.3",
    totalRatings: "3K+",
    deliveryTime: "25-30 min",
    costForTwo: 400,
    area: "Nizamuddin",
    imageUrl: IMG.rolls,
    offer: "₹100 OFF above ₹349",
    deliveryFee: 25,
    sortOrder: 8,
    menu: [
      { category: "Recommended", name: "Chicken Tikka Roll", description: "Charred tikka chunks, mint chutney and pickled onions rolled in a flaky lachha paratha.", price: 199, imageUrl: IMG.rolls, isBestseller: true },
      { category: "Recommended", name: "Double Egg Roll", description: "Kolkata-style — two eggs fried into the paratha with onions, lime and kasundi.", price: 129, imageUrl: IMG.rolls },
      { category: "Kathi Rolls", name: "Paneer Kathi Roll", description: "Smoky paneer tikka, crunchy capsicum and tangy chaat masala in a crisp paratha.", price: 169, imageUrl: IMG.rolls, isVeg: true },
      { category: "Kathi Rolls", name: "Seekh Kebab Roll", description: "Juicy seekh kebab wrapped with onion rings and a swipe of green chutney.", price: 219, imageUrl: IMG.rolls },
      { category: "Sides", name: "Masala Fries", description: "Crispy fries shaken with chaat masala and served with kasundi mayo.", price: 119, imageUrl: IMG.burger, isVeg: true },
      { category: "Beverages", name: "Masala Shikanji", description: "Nimbu soda with black salt, roasted cumin and mint. Ice cold.", price: 69, imageUrl: IMG.salad, isVeg: true },
    ],
  },
  {
    slug: "green-bowl-co",
    name: "Green Bowl Co.",
    cuisines: ["Healthy", "Salads", "Bowls"],
    rating: "4.4",
    totalRatings: "1K+",
    deliveryTime: "20-25 min",
    costForTwo: 450,
    area: "Greater Kailash",
    imageUrl: IMG.salad,
    offer: "15% OFF above ₹499",
    pureVeg: true,
    deliveryFee: 35,
    sortOrder: 9,
    menu: [
      { category: "Recommended", name: "Buddha Bowl", description: "Quinoa, roasted chickpeas, avocado, pickled cabbage and tahini drizzle. The house favourite.", price: 299, imageUrl: IMG.salad, isVeg: true, isBestseller: true },
      { category: "Recommended", name: "Quinoa Power Salad", description: "Protein-packed quinoa, edamame, roasted pumpkin seeds and citrus vinaigrette.", price: 279, imageUrl: IMG.salad, isVeg: true },
      { category: "Bowls", name: "Grilled Paneer Bowl", description: "Charred paneer tikka over millet with greens, beet hummus and seeds.", price: 319, imageUrl: IMG.salad, isVeg: true },
      { category: "Light Bites", name: "Avocado Sourdough Toast", description: "Smashed avo, chilli flakes, dukkah and a squeeze of lime on toasted sourdough.", price: 229, imageUrl: IMG.salad, isVeg: true },
      { category: "Light Bites", name: "Greek Yogurt Parfait", description: "Thick yogurt layered with house granola, berries and raw honey.", price: 189, imageUrl: IMG.dessert, isVeg: true },
      { category: "Beverages", name: "Cold-Pressed Green Juice", description: "Spinach, cucumber, green apple, ginger and lime. Bottled fresh every morning.", price: 149, imageUrl: IMG.salad, isVeg: true },
    ],
  },
  {
    slug: "tandoori-nights",
    name: "Tandoori Nights",
    cuisines: ["Kebabs", "Mughlai", "North Indian"],
    rating: "4.5",
    totalRatings: "5K+",
    deliveryTime: "35-40 min",
    costForTwo: 650,
    area: "Daryaganj",
    imageUrl: IMG.hero,
    offer: "50% OFF up to ₹120",
    promoted: true,
    deliveryFee: 40,
    sortOrder: 10,
    menu: [
      { category: "Recommended", name: "Tandoori Chicken (Half)", description: "Overnight-marinated chicken roasted in a clay tandoor, served with onion rings and mint chutney.", price: 299, imageUrl: IMG.hero, isBestseller: true },
      { category: "Recommended", name: "Afghani Chicken", description: "Creamy white-marinated chicken — cashew, cream and white pepper — charred golden.", price: 349, imageUrl: IMG.rolls },
      { category: "Tandoor", name: "Paneer Tikka Angara", description: "Fiery red-marinated paneer with charred peppers and onion petals.", price: 269, imageUrl: IMG.curry, isVeg: true },
      { category: "Tandoor", name: "Mutton Seekh Kebab", description: "Hand-pounded mutton, green chilli and garam masala, grilled on skewers.", price: 329, imageUrl: IMG.rolls },
      { category: "Breads", name: "Rumali Roti", description: "Handkerchief-thin roti folded over the tandoor dome.", price: 29, imageUrl: IMG.curry, isVeg: true },
      { category: "Breads", name: "Butter Naan", description: "Classic tandoor naan slathered with white butter.", price: 49, imageUrl: IMG.curry, isVeg: true },
    ],
  },
  {
    slug: "cafe-mocha",
    name: "Café Mocha",
    cuisines: ["Cafe", "Coffee", "Continental"],
    rating: "4.2",
    totalRatings: "2K+",
    deliveryTime: "25-30 min",
    costForTwo: 600,
    area: "Hauz Khas Village",
    imageUrl: IMG.dessert,
    offer: "Flat ₹100 OFF above ₹399",
    deliveryFee: 30,
    sortOrder: 11,
    menu: [
      { category: "Recommended", name: "Caramel Cold Coffee", description: "Double-shot espresso shaken with caramel and cold milk, finished with foam.", price: 189, imageUrl: IMG.dessert, isVeg: true, isBestseller: true },
      { category: "Coffee", name: "Classic Cappuccino", description: "Single-origin Arabica pulled thick with velvety steamed milk.", price: 159, imageUrl: IMG.dessert, isVeg: true },
      { category: "Continental", name: "Alfredo Pasta", description: "Penne folded into a parmesan cream sauce with garlic butter and herbs.", price: 299, imageUrl: IMG.noodles, isVeg: true },
      { category: "Continental", name: "Peri Peri Chicken Sandwich", description: "Grilled chicken tossed in peri peri with cheese, pressed on focaccia.", price: 249, imageUrl: IMG.burger },
      { category: "Bakery", name: "Blueberry Cheesecake", description: "Baked New York style cheesecake with a blueberry compote top.", price: 229, imageUrl: IMG.dessert, isVeg: true },
      { category: "Bakery", name: "Herb Garlic Bread", description: "Crusty baguette with roasted garlic butter and mixed herbs.", price: 139, imageUrl: IMG.pizza, isVeg: true },
    ],
  },
  {
    slug: "chaat-chowk",
    name: "Chaat Chowk",
    cuisines: ["Chaat", "Street Food", "North Indian"],
    rating: "4.4",
    totalRatings: "9K+",
    deliveryTime: "20-25 min",
    costForTwo: 250,
    area: "Chandni Chowk",
    imageUrl: IMG.curry,
    offer: "₹50 OFF above ₹199",
    pureVeg: true,
    deliveryFee: 20,
    sortOrder: 12,
    menu: [
      { category: "Recommended", name: "Chole Bhature", description: "Overnight-spiced chole with puffed golden bhature, pickled onions and green chilli.", price: 149, imageUrl: IMG.curry, isVeg: true, isBestseller: true },
      { category: "Recommended", name: "Papdi Chaat", description: "Crisp papdi, whipped dahi, tamarind and mint chutneys, pomegranate and sev.", price: 99, imageUrl: IMG.curry, isVeg: true },
      { category: "Chaat", name: "Aloo Tikki Chaat", description: "Crisp griddled potato patties topped with chole, dahi and both chutneys.", price: 109, imageUrl: IMG.curry, isVeg: true },
      { category: "Chaat", name: "Dahi Bhalla", description: "Cloud-soft bhallas soaked in creamy dahi with roasted cumin and pomegranate.", price: 119, imageUrl: IMG.dessert, isVeg: true },
      { category: "Chaat", name: "Golgappe (8 pc)", description: "Crisp puris with spicy pudina pani and khatta meetha fillings on the side.", price: 79, imageUrl: IMG.salad, isVeg: true },
      { category: "Beverages", name: "Kulhad Lassi", description: "Thick dahi lassi with a malai topknot, served chilled in an earthen kulhad.", price: 69, imageUrl: IMG.dessert, isVeg: true },
    ],
  },
];

async function seed() {
  const existing = await db.select({ id: restaurants.id }).from(restaurants).limit(1);
  if (existing.length > 0) {
    console.log("Database already seeded — skipping.");
    return;
  }

  console.log("Seeding restaurants and menus...");
  for (const r of DATA) {
    const { menu, ...rest } = r;
    const [inserted] = await db.insert(restaurants).values(rest).returning();
    await db.insert(menuItems).values(
      menu.map((m) => ({ ...m, restaurantId: inserted.id, isVeg: m.isVeg ?? false, isBestseller: m.isBestseller ?? false }))
    );
    console.log(`  ✓ ${inserted.name} (${menu.length} items)`);
  }

  if (process.env.CHOWK_LOCAL_DB !== "true") {
    console.log("Seed complete. Restaurants and menus are ready.");
    return;
  }

  console.log("Creating local demo account...");
  const [demoUser] = await db
    .insert(users)
    .values({
      name: "Demo Foodie",
      email: DEMO_CREDENTIALS.email,
      phone: "98765 43210",
      passwordHash: hashPassword(DEMO_CREDENTIALS.password),
    })
    .returning();

  // Seed one past delivered order for the demo account so history isn't empty.
  const biryaniHouse = DATA[0];
  const [restRow] = await db
    .select()
    .from(restaurants)
    .where(eq(restaurants.slug, biryaniHouse.slug))
    .limit(1);

  if (restRow) {
    await db.insert(orders).values({
      userId: demoUser.id,
      restaurantId: restRow.id,
      restaurantName: biryaniHouse.name,
      restaurantImage: biryaniHouse.imageUrl,
      items: [
        { id: "seed-1", name: "Chicken Dum Biryani", price: 289, qty: 1, isVeg: false, imageUrl: IMG.biryani },
        { id: "seed-2", name: "Kesar Phirni", price: 99, qty: 1, isVeg: true, imageUrl: IMG.dessert },
      ],
      subtotal: 388,
      deliveryFee: 25,
      taxes: 19,
      total: 432,
      status: "DELIVERED",
      address: "H.No. 42, Connaught Place, New Delhi 110001",
      paymentMethod: "UPI",
    });
  }

  console.log("Seed complete. Local demo login → demo@chowk.in / chowk123");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
