import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash"),
  role: text("role").notNull().default("CUSTOMER"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const sessions = pgTable(
  "sessions",
  {
    token: text("token").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)]
);

export const restaurants = pgTable("restaurants", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  cuisines: text("cuisines").array().notNull(),
  rating: numeric("rating", { precision: 2, scale: 1 }).notNull(),
  totalRatings: text("total_ratings").notNull().default("1K+"),
  deliveryTime: text("delivery_time").notNull(),
  costForTwo: integer("cost_for_two").notNull(),
  area: text("area").notNull(),
  imageUrl: text("image_url").notNull(),
  offer: text("offer"),
  promoted: boolean("promoted").notNull().default(false),
  pureVeg: boolean("pure_veg").notNull().default(false),
  deliveryFee: integer("delivery_fee").notNull().default(30),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const menuItems = pgTable(
  "menu_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "cascade" }),
    category: text("category").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    price: integer("price").notNull(),
    imageUrl: text("image_url").notNull(),
    isVeg: boolean("is_veg").notNull().default(false),
    isBestseller: boolean("is_bestseller").notNull().default(false),
  },
  (t) => [index("menu_items_restaurant_idx").on(t.restaurantId)]
);

export type OrderItemSnapshot = {
  id: string;
  name: string;
  price: number;
  qty: number;
  isVeg: boolean;
  imageUrl: string;
};

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    restaurantId: uuid("restaurant_id")
      .notNull()
      .references(() => restaurants.id),
    restaurantName: text("restaurant_name").notNull(),
    restaurantImage: text("restaurant_image").notNull(),
    items: jsonb("items").$type<OrderItemSnapshot[]>().notNull(),
    subtotal: integer("subtotal").notNull(),
    deliveryFee: integer("delivery_fee").notNull(),
    taxes: integer("taxes").notNull(),
    total: integer("total").notNull(),
    status: text("status").notNull().default("PLACED"),
    address: text("address").notNull(),
    paymentMethod: text("payment_method").notNull().default("COD"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("orders_user_idx").on(t.userId)]
);

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .unique()
      .references(() => orders.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("reviews_created_idx").on(t.createdAt)]
);

export type User = typeof users.$inferSelect;
export type Restaurant = typeof restaurants.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Review = typeof reviews.$inferSelect;
