export const CATEGORIES: { name: string; image: string; match: string }[] = [
  { name: "Biryani", image: "/images/cat-biryani.svg", match: "biryani" },
  { name: "Pizza", image: "/images/cat-pizza.svg", match: "pizza" },
  { name: "Burgers", image: "/images/cat-burger.svg", match: "burger" },
  { name: "Dosa", image: "/images/cat-dosa.svg", match: "south indian" },
  { name: "North Indian", image: "/images/cat-curry.svg", match: "north indian" },
  { name: "Chinese", image: "/images/cat-noodles.svg", match: "chinese" },
  { name: "Rolls", image: "/images/cat-rolls.svg", match: "rolls" },
  { name: "Desserts", image: "/images/cat-dessert.svg", match: "desserts" },
  { name: "Healthy", image: "/images/cat-salad.svg", match: "healthy" },
  { name: "Café", image: "/images/cat-dessert.svg", match: "cafe" },
];

export type RestaurantCardData = {
  id: string;
  slug: string;
  name: string;
  cuisines: string[];
  rating: string;
  totalRatings: string;
  deliveryTime: string;
  costForTwo: number;
  area: string;
  imageUrl: string;
  offer: string | null;
  promoted: boolean;
  pureVeg: boolean;
  deliveryFee: number;
};

export const DEMO_CREDENTIALS = {
  email: "demo@chowk.in",
  password: "chowk123",
};
