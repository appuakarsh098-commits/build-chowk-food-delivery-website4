"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Star,
  Timer,
  Zap,
  ChevronLeft,
  ChevronRight,
  BadgePercent,
  Leaf,
  ShieldCheck,
  SearchX,
  MapPin,
  Flame,
} from "lucide-react";
import { CATEGORIES, type RestaurantCardData } from "@/lib/data";
import { formatINR, cn, isRemoteImageUrl } from "@/lib/format";
import { Reveal } from "./reveal";

const MARQUEE_ITEMS = [
  "Chicken Biryani",
  "Wood-fired Pizza",
  "Masala Dosa",
  "Butter Chicken",
  "Chole Bhature",
  "Kathi Rolls",
  "Hakka Noodles",
  "Brownie Sundae",
  "Tandoori Chicken",
  "Filter Coffee",
];

type Filter = "all" | "veg" | "rating" | "fast" | "offers";

const FILTERS: { id: Filter; label: string; icon?: typeof Leaf }[] = [
  { id: "all", label: "All" },
  { id: "veg", label: "Pure Veg", icon: Leaf },
  { id: "rating", label: "Rating 4.5+", icon: Star },
  { id: "fast", label: "Under 30 min", icon: Timer },
  { id: "offers", label: "Great Offers", icon: BadgePercent },
];

function RatingPill({ rating }: { rating: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-lg bg-leaf px-1.5 py-0.5 text-xs font-bold text-white">
      <Star className="h-3 w-3 fill-white" /> {rating}
    </span>
  );
}

function RestaurantCard({ r }: { r: RestaurantCardData }) {
  return (
    <Link href={`/restaurant/${r.slug}`} className="group block">
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-card">
        <Image
          src={r.imageUrl}
          alt={r.name}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          unoptimized={isRemoteImageUrl(r.imageUrl)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
        {r.promoted && (
          <span className="absolute left-3 top-3 rounded-full bg-ink/60 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
            Promoted
          </span>
        )}
        {r.pureVeg && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-paper px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-leaf">
            <Leaf className="h-3 w-3" /> Pure Veg
          </span>
        )}
        {r.offer && (
          <p className="absolute bottom-3 left-4 right-4 font-display text-xl font-extrabold tracking-tight text-white">
            {r.offer}
          </p>
        )}
      </div>
      <div className="mt-4 px-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate font-display text-lg font-bold transition-colors group-hover:text-flame">
            {r.name}
          </h3>
          <RatingPill rating={r.rating} />
        </div>
        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
          <Timer className="h-3.5 w-3.5 text-flame" />
          {r.deliveryTime}
          <span className="text-ink-soft/50">•</span>
          <span className="text-ink-soft">{formatINR(r.costForTwo)} for two</span>
        </p>
        <p className="mt-0.5 truncate text-sm text-ink-soft">
          {r.cuisines.join(", ")}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft/80">
          <MapPin className="h-3 w-3" /> {r.area}
        </p>
      </div>
    </Link>
  );
}

export function HomeClient({ restaurants }: { restaurants: RestaurantCardData[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const railRef = useRef<HTMLDivElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (q) {
        const hay = `${r.name} ${r.cuisines.join(" ")} ${r.area}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filter === "veg" && !r.pureVeg) return false;
      if (filter === "rating" && parseFloat(r.rating) < 4.5) return false;
      if (filter === "fast" && parseInt(r.deliveryTime) > 25) return false;
      if (filter === "offers" && !r.offer) return false;
      return true;
    });
  }, [restaurants, query, filter]);

  const applySearch = (value: string) => {
    setQuery(value);
    document.getElementById("restaurants")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollRail = (dir: number) => {
    railRef.current?.scrollBy({ left: dir * 400, behavior: "smooth" });
  };

  return (
    <>
      {/* ------------------------------- HERO ------------------------------- */}
      <section className="grain relative overflow-hidden">
        <div className="pointer-events-none absolute -left-40 top-24 h-[420px] w-[420px] rounded-full bg-flame/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 bottom-0 h-[380px] w-[380px] rounded-full bg-gold/20 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-32 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-40">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-flame/25 bg-flame/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-flame"
            >
              <Zap className="h-3.5 w-3.5 fill-flame" />
              Delhi NCR&rsquo;s most loved food app
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08 }}
              className="mt-6 font-display text-[13vw] font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.2rem]"
            >
              Every craving.
              <br />
              One <span className="scribble text-flame">chowk</span>.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16 }}
              className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft"
            >
              From Old Delhi&rsquo;s legendary biryani to midnight brownie runs —
              order from the city&rsquo;s best kitchens, delivered hot in minutes.
            </motion.p>

            <motion.form
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.24 }}
              onSubmit={(e) => {
                e.preventDefault();
                applySearch(query);
              }}
              className="mt-8 flex max-w-lg items-center gap-2 rounded-full border border-smoke bg-paper p-2 shadow-card focus-within:border-flame"
            >
              <Search className="ml-3 h-5 w-5 shrink-0 text-ink-soft" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search biryani, pizza, dosa…"
                className="w-full bg-transparent text-base font-medium outline-none placeholder:text-ink-soft/60"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-flame px-6 py-3 text-sm font-bold text-white transition-all hover:bg-flame-deep active:scale-95"
              >
                Find food
              </button>
            </motion.form>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32 }}
              className="mt-4 flex flex-wrap items-center gap-2 text-sm"
            >
              <span className="text-ink-soft">Trending:</span>
              {["Biryani", "Pizza", "Dosa", "Desserts"].map((t) => (
                <button
                  key={t}
                  onClick={() => applySearch(t)}
                  className="rounded-full border border-smoke bg-paper px-3.5 py-1.5 font-semibold text-ink-soft transition-all hover:border-flame hover:text-flame"
                >
                  {t}
                </button>
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-10 flex items-center gap-8"
            >
              {[
                ["80+", "dishes live"],
                ["32 min", "avg. delivery"],
                ["4.6", "avg. rating"],
              ].map(([num, label], i) => (
                <div key={label} className={cn(i > 0 && "border-l border-smoke pl-8")}>
                  <p className="font-display text-3xl font-extrabold">{num}</p>
                  <p className="text-sm text-ink-soft">{label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[520px]"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-b-[40px] rounded-t-[260px] shadow-pop ring-1 ring-ink/10">
              <Image
                src="/images/hero.svg"
                alt="A feast from Chowk"
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1024px) 90vw, 520px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/25 to-transparent" />
            </div>

            <div className="animate-floaty absolute -left-6 top-16 rounded-2xl bg-paper px-4 py-3 shadow-card sm:-left-10">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-gold text-gold" />
                <span className="font-display text-lg font-extrabold">4.6/5</span>
              </div>
              <p className="text-xs font-medium text-ink-soft">10L+ happy foodies</p>
            </div>

            <div className="animate-floaty-delayed absolute -right-4 bottom-16 rounded-2xl bg-paper px-4 py-3 shadow-card sm:-right-8">
              <div className="flex items-center gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-flame/10">
                  <Timer className="h-4.5 w-4.5 text-flame" />
                </span>
                <div>
                  <p className="font-display text-lg font-extrabold leading-none">30 min</p>
                  <p className="mt-0.5 text-xs font-medium text-ink-soft">hot at your door</p>
                </div>
              </div>
            </div>

            <div className="absolute -top-8 right-6 hidden h-28 w-28 sm:block">
              <div className="animate-spin-slow h-full w-full">
                <svg viewBox="0 0 100 100" className="h-full w-full">
                  <defs>
                    <path id="circlePath" d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0" />
                  </defs>
                  <text className="fill-ink text-[10.5px] font-bold uppercase tracking-[0.24em]">
                    <textPath href="#circlePath">
                      order now • fresh &amp; hot • order now •
                    </textPath>
                  </text>
                </svg>
              </div>
              <span className="absolute inset-0 grid place-items-center">
                <Flame className="h-6 w-6 fill-flame text-flame" />
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ------------------------------ MARQUEE ----------------------------- */}
      <div className="overflow-hidden bg-flame py-3.5">
        <div className="animate-marquee flex w-max items-center gap-8 pr-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className="flex items-center gap-8 whitespace-nowrap font-display text-lg font-bold text-cream">
              {item}
              <Flame className="h-4 w-4 fill-cream/60 text-cream/60" />
            </span>
          ))}
        </div>
      </div>

      {/* ---------------------------- CATEGORY RAIL --------------------------- */}
      <section id="cuisines" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-flame">Craving something?</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                What&rsquo;s on your mind?
              </h2>
            </div>
            <div className="hidden gap-2 sm:flex">
              <button
                onClick={() => scrollRail(-1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-smoke bg-paper transition-all hover:border-flame hover:text-flame"
                aria-label="Scroll left"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scrollRail(1)}
                className="grid h-11 w-11 place-items-center rounded-full border border-smoke bg-paper transition-all hover:border-flame hover:text-flame"
                aria-label="Scroll right"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div ref={railRef} className="no-scrollbar -mx-4 mt-8 flex gap-6 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
            {CATEGORIES.map((c, index) => (
              <button
                key={c.name}
                onClick={() => applySearch(c.match)}
                className="group w-28 shrink-0 text-center"
              >
                <div className="relative h-28 w-28 overflow-hidden rounded-full shadow-card ring-1 ring-ink/5 transition-all duration-300 group-hover:ring-4 group-hover:ring-flame/40">
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="112px"
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                </div>
                <p className="mt-3 text-sm font-bold text-ink-soft transition-colors group-hover:text-flame">
                  {c.name}
                </p>
              </button>
            ))}
          </div>
        </Reveal>
      </section>

      {/* --------------------------- RESTAURANT GRID -------------------------- */}
      <section id="restaurants" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-flame">Handpicked for you</p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Top restaurants near you
              </h2>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-smoke bg-paper px-4 py-2.5 shadow-sm focus-within:border-flame">
              <Search className="h-4 w-4 text-ink-soft" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search restaurants or dishes"
                className="w-48 bg-transparent text-sm font-medium outline-none placeholder:text-ink-soft/60 sm:w-56"
              />
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-6 flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const Icon = f.icon;
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition-all",
                    active
                      ? "border-ink bg-ink text-cream shadow-card"
                      : "border-smoke bg-paper text-ink-soft hover:border-ink/30 hover:text-ink"
                  )}
                >
                  {Icon && <Icon className={cn("h-3.5 w-3.5", active ? "text-gold" : "text-flame")} />}
                  {f.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-24 text-center">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-smoke">
              <SearchX className="h-10 w-10 text-ink-soft" />
            </span>
            <div>
              <p className="font-display text-2xl font-bold">No matches found</p>
              <p className="mt-1 text-ink-soft">
                We couldn&rsquo;t find anything for &ldquo;{query}&rdquo;. Try another craving.
              </p>
            </div>
            <button
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="rounded-full bg-flame px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 pb-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((r, i) => (
              <Reveal key={r.id} delay={(i % 4) * 0.06}>
                <RestaurantCard r={r} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------ FEATURES ----------------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Zap,
              title: "Lightning fast",
              copy: "Average delivery in 32 minutes. Hot food, zero patience required.",
            },
            {
              icon: ShieldCheck,
              title: "Safe & hygienic",
              copy: "Contactless delivery from FSSAI-verified kitchens, sealed with care.",
            },
            {
              icon: BadgePercent,
              title: "Real savings",
              copy: "Flat offers on every order. No coupon hunting, no fine print.",
            },
          ].map((f, i) => (
            <Reveal key={f.title} delay={i * 0.08}>
              <div className="group rounded-3xl border border-smoke bg-paper p-7 transition-all hover:-translate-y-1 hover:shadow-card">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-flame/10 text-flame transition-colors group-hover:bg-flame group-hover:text-white">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 font-display text-xl font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
