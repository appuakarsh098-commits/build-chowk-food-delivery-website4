"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  MapPin,
  Search,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  ReceiptText,
  BadgePercent,
  ShieldCheck,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth, useCart, type AuthUser } from "./providers";

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-flame text-white shadow-pop transition-transform duration-300 group-hover:-rotate-6">
        <UtensilsCrossed className="h-5 w-5" strokeWidth={2.4} />
      </span>
      <span className="font-display text-[26px] font-extrabold leading-none tracking-tight text-ink">
        chowk<span className="text-flame">.</span>
      </span>
    </Link>
  );
}

function AccountMenu({
  user,
  logout,
}: {
  user: AuthUser;
  logout: () => Promise<void>;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setMenuOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-smoke bg-paper py-1.5 pl-1.5 pr-3 transition-shadow hover:shadow-card"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-flame text-sm font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-[100px] truncate text-sm font-semibold sm:inline">
          {user.name.split(" ")[0]}
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
      </button>
      {menuOpen && (
        <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-2xl border border-smoke bg-paper p-1.5 shadow-card">
          <div className="px-3 py-2.5">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-ink-soft">{user.email}</p>
          </div>
          <div className="dashed-divider mx-2" />
          <Link
            href="/orders"
            className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-smoke hover:text-ink"
          >
            <ReceiptText className="h-4 w-4" /> My Orders
          </Link>
          <button
            onClick={async () => {
              await logout();
              setMenuOpen(false);
              router.refresh();
            }}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-flame transition-colors hover:bg-flame/10"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const { ready: cartReady, count, openCart } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-cream/90 shadow-[0_1px_0_rgba(28,19,13,0.08),0_12px_32px_-16px_rgba(28,19,13,0.25)] backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Logo />

        <button className="ml-2 hidden items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-ink lg:flex">
          <MapPin className="h-4 w-4 text-flame" />
          <span className="max-w-[180px] truncate font-semibold text-ink">
            Connaught Place
          </span>
          <span className="text-ink-soft">New Delhi</span>
          <ChevronDown className="h-4 w-4" />
        </button>

        <div className="flex-1" />

        <nav className="hidden items-center gap-1 md:flex">
          <Link
            href="/#restaurants"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-smoke hover:text-ink"
          >
            <Search className="h-4 w-4" /> Search
          </Link>
          <Link
            href="/#restaurants"
            className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-smoke hover:text-ink"
          >
            <BadgePercent className="h-4 w-4 text-flame" /> Offers
          </Link>
          {user && (
            <Link
              href="/orders"
              className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-ink-soft transition-colors hover:bg-smoke hover:text-ink"
            >
              <ReceiptText className="h-4 w-4" /> Orders
            </Link>
          )}
        </nav>

        <button
          onClick={openCart}
          disabled={!cartReady}
          className="relative flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-flame active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="hidden sm:inline">Cart</span>
          {count > 0 && (
            <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-6 place-items-center rounded-full bg-flame px-1 text-[11px] font-bold text-white ring-2 ring-cream">
              {count}
            </span>
          )}
        </button>

        {loading ? (
          <div className="h-10 w-10 animate-pulse rounded-full bg-smoke" />
        ) : user ? (
          <AccountMenu key={pathname} user={user} logout={logout} />
        ) : (
          <>
            <Link
              href="/login"
              className="inline-flex rounded-full px-2 py-2.5 text-sm font-bold text-ink-soft transition-colors hover:text-flame sm:px-3"
            >
              Log in
            </Link>
            <Link
              href="/admin"
              aria-label="Admin sign in"
              className="hidden items-center gap-1.5 rounded-full px-2 py-2.5 text-sm font-bold text-ink-soft transition-colors hover:text-flame sm:inline-flex sm:px-3"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
            <Link
              href="/login?mode=signup"
              aria-label="Create account"
              className="flex items-center gap-2 rounded-full bg-flame px-4 py-2.5 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-95"
            >
              <UserIcon className="h-4 w-4" />
              <span className="hidden sm:inline">Create account</span>
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
