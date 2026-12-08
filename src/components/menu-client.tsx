"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Star,
  Timer,
  Wallet,
  MapPin,
  BadgePercent,
  Flame,
  Plus,
  Minus,
  ChevronRight,
  ShoppingBag,
  UtensilsCrossed,
  Clock3,
} from "lucide-react";
import type { RestaurantCardData } from "@/lib/data";
import { formatINR, cn, isRemoteImageUrl } from "@/lib/format";
import { MAX_ORDER_ITEM_QUANTITY } from "@/lib/validation";
import { useCart, useToast, type CartRestaurant } from "./providers";

export type MenuItemDTO = {
  id: string;
  category: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isVeg: boolean;
  isBestseller: boolean;
};

function VegBadge({ veg }: { veg: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-block h-4 w-4 shrink-0 rounded-[4px] border-2 bg-paper",
        veg ? "border-leaf" : "border-[#a02c2c]"
      )}
    >
      <span
        className={cn(
          "absolute inset-[3px] rounded-full",
          veg ? "bg-leaf" : "bg-[#a02c2c]"
        )}
      />
    </span>
  );
}

export function MenuClient({
  restaurant,
  menu,
}: {
  restaurant: RestaurantCardData;
  menu: MenuItemDTO[];
}) {
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [conflict, setConflict] = useState<{
    item: Omit<MenuItemDTO, "category" | "description" | "isBestseller">;
  } | null>(null);

  const { ready, addItem, replaceCart, increment, decrement, getQty, count, subtotal, restaurant: cartRest, openCart } = useCart();
  const { push } = useToast();

  const cartRestaurant: CartRestaurant = {
    id: restaurant.id,
    name: restaurant.name,
    slug: restaurant.slug,
    deliveryFee: restaurant.deliveryFee,
  };

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const visible = menu.filter((m) => {
      if (vegOnly && !m.isVeg) return false;
      if (q && !`${m.name} ${m.description}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const map = new Map<string, MenuItemDTO[]>();
    for (const item of visible) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return [...map.entries()];
  }, [menu, query, vegOnly]);

  const handleAdd = (item: MenuItemDTO) => {
    const payload = {
      id: item.id,
      name: item.name,
      price: item.price,
      isVeg: item.isVeg,
      imageUrl: item.imageUrl,
    };
    const result = addItem(payload, cartRestaurant);
    if (result === "conflict") {
      setConflict({ item: payload });
    } else {
      push(`${item.name} added to cart`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-28 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-ink-soft">
        <Link href="/" className="transition-colors hover:text-flame">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>{restaurant.area}</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-ink">{restaurant.name}</span>
      </nav>

      {/* Restaurant header */}
      <div className="grain relative mt-5 overflow-hidden rounded-[32px] bg-ink text-cream">
        <div className="absolute inset-y-0 right-0 w-1/2 opacity-30 [mask-image:linear-gradient(to_left,black,transparent)]">
          <Image
            src={restaurant.imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="50vw"
            loading="eager"
            unoptimized={isRemoteImageUrl(restaurant.imageUrl)}
          />
        </div>
        <div className="relative p-7 sm:p-10">
          <div className="flex flex-wrap items-center gap-3">
            {restaurant.promoted && (
              <span className="rounded-full bg-cream/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur">
                Promoted
              </span>
            )}
            {restaurant.pureVeg && (
              <span className="rounded-full bg-leaf px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">
                Pure Veg
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {restaurant.name}
          </h1>
          <p className="mt-2 text-cream/70">{restaurant.cuisines.join(" • ")}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-cream/60">
            <MapPin className="h-4 w-4" /> {restaurant.area}, New Delhi
          </p>

          <div className="mt-7 flex flex-wrap items-stretch gap-3">
            <div className="flex items-center gap-3 rounded-2xl bg-cream/10 px-5 py-3.5 backdrop-blur">
              <span className="flex items-center gap-1.5 rounded-lg bg-leaf px-2 py-1 font-bold">
                <Star className="h-4 w-4 fill-white" /> {restaurant.rating}
              </span>
              <span className="text-sm text-cream/70">{restaurant.totalRatings} ratings</span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-cream/10 px-5 py-3.5 backdrop-blur">
              <Timer className="h-5 w-5 text-gold" />
              <div>
                <p className="text-sm font-bold leading-none">{restaurant.deliveryTime}</p>
                <p className="mt-1 text-xs text-cream/60">delivery time</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-cream/10 px-5 py-3.5 backdrop-blur">
              <Wallet className="h-5 w-5 text-gold" />
              <div>
                <p className="text-sm font-bold leading-none">{formatINR(restaurant.costForTwo)}</p>
                <p className="mt-1 text-xs text-cream/60">cost for two</p>
              </div>
            </div>
          </div>

          {restaurant.offer && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-flame px-5 py-2.5 text-sm font-bold shadow-pop">
              <BadgePercent className="h-4 w-4" />
              {restaurant.offer}
            </div>
          )}
        </div>
      </div>

      {/* Menu toolbar */}
      <div className="sticky top-[72px] z-30 -mx-4 mt-8 border-y border-smoke bg-cream/92 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3">
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border border-smoke bg-paper px-4 py-2.5 focus-within:border-flame sm:max-w-xs">
            <Search className="h-4 w-4 shrink-0 text-ink-soft" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search within menu"
              className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/60"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-ink-soft">
            <input
              type="checkbox"
              className="veg-switch"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
            />
            Veg only
          </label>
          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
            {groups.map(([category]) => (
              <a
                key={category}
                href={`#cat-${category.replace(/\s+/g, "-")}`}
                className="shrink-0 rounded-full border border-smoke bg-paper px-4 py-2 text-xs font-bold text-ink-soft transition-all hover:border-flame hover:text-flame"
              >
                {category}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Menu items */}
      <div className="mx-auto mt-4 max-w-4xl">
        {groups.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <span className="grid h-20 w-20 place-items-center rounded-full bg-smoke">
              <UtensilsCrossed className="h-8 w-8 text-ink-soft" />
            </span>
            <p className="font-display text-xl font-bold">Nothing matches that</p>
            <p className="text-sm text-ink-soft">Try a different dish name or clear the veg filter.</p>
          </div>
        )}

        {groups.map(([category, items]) => (
          <section
            key={category}
            id={`cat-${category.replace(/\s+/g, "-")}`}
            className="scroll-mt-36 pt-10"
          >
            <h2 className="font-display text-2xl font-extrabold tracking-tight">
              {category}
              <span className="ml-3 text-sm font-semibold text-ink-soft">({items.length})</span>
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {items.map((item, itemIndex) => {
                const qty = getQty(item.id);
                return (
                  <article
                    key={item.id}
                    className="group overflow-hidden rounded-3xl border border-smoke bg-paper shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-pop"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-smoke">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 640px) 100vw, 50vw"
                        unoptimized={isRemoteImageUrl(item.imageUrl)}
                        loading={
                          category === groups[0]?.[0] && itemIndex === 0
                            ? "eager"
                            : "lazy"
                        }
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
                      <div className="absolute left-3 top-3 flex items-center gap-2">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-paper/95 shadow-sm" aria-label={item.isVeg ? "Vegetarian" : "Non-vegetarian"}>
                          <VegBadge veg={item.isVeg} />
                        </span>
                        {item.isBestseller && (
                          <span className="flex items-center gap-1 rounded-full bg-paper/95 px-2.5 py-1 text-[11px] font-bold text-flame shadow-sm">
                            <Flame className="h-3.5 w-3.5 fill-flame" /> Bestseller
                          </span>
                        )}
                      </div>
                      <div className="absolute bottom-3 right-3">
                        {qty === 0 ? (
                          <button
                            onClick={() => handleAdd(item)}
                            disabled={!ready}
                            className="flex items-center gap-1.5 rounded-xl border border-smoke bg-paper px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-flame shadow-card transition-all hover:bg-flame hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                            aria-label={`Add ${item.name} to cart`}
                          >
                            Add <Plus className="h-4 w-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 rounded-xl bg-flame px-1.5 py-1.5 text-white shadow-pop">
                            <button
                              onClick={() => decrement(item.id)}
                              className="grid h-7 w-7 place-items-center rounded-lg transition-colors hover:bg-white/20"
                              aria-label={`Remove one ${item.name}`}
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-5 text-center text-sm font-bold">{qty}</span>
                            <button
                              onClick={() => increment(item.id)}
                              disabled={qty >= MAX_ORDER_ITEM_QUANTITY}
                              className="grid h-7 w-7 place-items-center rounded-lg transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                              aria-label={`Add one ${item.name}`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="p-4 sm:p-5">
                      <h3 className="font-display text-lg font-bold leading-snug">{item.name}</h3>
                      <p className="mt-1 text-base font-extrabold text-flame">{formatINR(item.price)}</p>
                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-ink-soft">
                        {item.description}
                      </p>
                      <div className="mt-4 flex items-center gap-1.5 border-t border-smoke pt-3 text-xs font-semibold text-ink-soft">
                        <Clock3 className="h-3.5 w-3.5 text-flame" />
                        Freshly prepared
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Sticky view-cart bar */}
      <AnimatePresence>
        {count > 0 && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 300 }}
            className="fixed inset-x-4 bottom-20 z-40 mx-auto max-w-2xl sm:bottom-5"
          >
            <button
              onClick={openCart}
              className="flex w-full items-center justify-between rounded-2xl bg-ink px-6 py-4 text-cream shadow-pop transition-colors hover:bg-flame"
            >
              <span className="flex items-center gap-3">
                <ShoppingBag className="h-5 w-5" />
                <span className="text-left">
                  <span className="block text-xs font-medium text-cream/70">
                    {count} item{count > 1 ? "s" : ""} · {formatINR(subtotal)}
                  </span>
                  <span className="block text-sm font-bold">
                    {cartRest?.name ?? "Your cart"}
                  </span>
                </span>
              </span>
              <span className="text-sm font-bold">View cart →</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Conflict modal */}
      <AnimatePresence>
        {conflict && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[70] bg-ink/50 backdrop-blur-sm"
              onClick={() => setConflict(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: "spring", damping: 24, stiffness: 350 }}
              className="fixed left-1/2 top-1/2 z-[70] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-paper p-7 shadow-pop"
            >
              <h3 className="font-display text-2xl font-extrabold">Start a fresh cart?</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Your cart already has items from{" "}
                <span className="font-bold text-ink">{cartRest?.name}</span>. You can
                only order from one restaurant at a time — clear it and add{" "}
                <span className="font-bold text-ink">{conflict.item.name}</span> from{" "}
                <span className="font-bold text-ink">{restaurant.name}</span> instead?
              </p>
              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setConflict(null)}
                  className="flex-1 rounded-2xl border border-smoke py-3 text-sm font-bold transition-colors hover:bg-smoke"
                >
                  Keep my cart
                </button>
                <button
                  onClick={() => {
                    replaceCart(conflict.item, cartRestaurant);
                    setConflict(null);
                    push("Started a fresh cart");
                  }}
                  className="flex-1 rounded-2xl bg-flame py-3 text-sm font-bold text-white transition-all hover:bg-flame-deep active:scale-95"
                >
                  Yes, start fresh
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
