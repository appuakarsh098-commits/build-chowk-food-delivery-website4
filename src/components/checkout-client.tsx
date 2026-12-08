"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Wallet,
  CreditCard,
  Banknote,
  ShoppingBag,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Minus,
  Plus,
  LogIn,
  LocateFixed,
} from "lucide-react";
import { useAuth, useCart, useToast } from "./providers";
import { formatINR, cn, isRemoteImageUrl } from "@/lib/format";
import {
  MAX_DELIVERY_ADDRESS_LENGTH,
  MAX_ORDER_ITEM_QUANTITY,
  MIN_DELIVERY_ADDRESS_LENGTH,
} from "@/lib/validation";

const PAYMENT_METHODS = [
  { id: "UPI", label: "UPI", hint: "GPay, PhonePe, Paytm & more", icon: Wallet },
  { id: "CARD", label: "Card", hint: "Credit / debit cards", icon: CreditCard },
  { id: "COD", label: "Cash on Delivery", hint: "Pay at your door", icon: Banknote },
] as const;

export function CheckoutClient() {
  const { user, loading } = useAuth();
  const { ready: cartReady, items, restaurant, subtotal, increment, decrement, clearCart, count } = useCart();
  const { push } = useToast();
  const router = useRouter();

  const [address, setAddress] = useState("H.No. 42, Connaught Place, New Delhi 110001");
  const [landmark, setLandmark] = useState("Near Central Park");
  const [payment, setPayment] = useState<string>("UPI");
  const [placing, setPlacing] = useState(false);
  const formattedAddress = `${address}${landmark ? ` (${landmark})` : ""}`;
  const addressLength = formattedAddress.trim().length;
  const addressMaxLength = Math.max(
    0,
    MAX_DELIVERY_ADDRESS_LENGTH - (landmark ? landmark.length + 3 : 0)
  );
  const landmarkMaxLength = Math.max(
    0,
    MAX_DELIVERY_ADDRESS_LENGTH - address.length - 3
  );

  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : restaurant?.deliveryFee ?? 30;
  const taxes = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + taxes;

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ id: i.id, qty: i.qty })),
          address: formattedAddress,
          paymentMethod: payment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error ?? "Could not place your order.", "error");
        return;
      }
      clearCart();
      router.push(`/order-success/${data.order.id}`);
    } catch {
      push("Network error. Please try again.", "error");
    } finally {
      setPlacing(false);
    }
  };

  if (loading || !cartReady) {
    return (
      <div className="grid min-h-[70vh] place-items-center pt-24">
        <Loader2 className="h-8 w-8 animate-spin text-flame" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-5 px-4 pt-24 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-smoke">
          <LogIn className="h-8 w-8 text-ink-soft" />
        </span>
        <h1 className="font-display text-3xl font-extrabold">Log in to check out</h1>
        <p className="text-ink-soft">
          You need an account to place an order. Log in or create an account to continue.
        </p>
        <Link
          href="/login?next=/checkout"
          className="rounded-full bg-flame px-8 py-3.5 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-95"
        >
          Go to login
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-5 px-4 pt-24 text-center">
        <span className="grid h-20 w-20 place-items-center rounded-full bg-smoke">
          <ShoppingBag className="h-8 w-8 text-ink-soft" />
        </span>
        <h1 className="font-display text-3xl font-extrabold">Nothing to check out</h1>
        <p className="text-ink-soft">Your cart is empty. Add something delicious first.</p>
        <Link
          href="/#restaurants"
          className="rounded-full bg-flame px-8 py-3.5 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-95"
        >
          Browse restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <Link href="/#restaurants" className="flex items-center gap-2 text-sm font-bold text-ink-soft transition-colors hover:text-flame">
        <ArrowLeft className="h-4 w-4" /> Back to restaurants
      </Link>
      <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight">Checkout</h1>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Left: address + payment */}
        <div className="space-y-6">
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border border-smoke bg-paper p-6 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-flame/10 text-flame">
                  <MapPin className="h-4.5 w-4.5" />
                </span>
                Delivery address
              </h2>
              <button
                onClick={() => setAddress("H.No. 42, Connaught Place, New Delhi 110001")}
                className="flex items-center gap-1.5 rounded-full border border-smoke px-3.5 py-1.5 text-xs font-bold text-ink-soft transition-colors hover:border-flame hover:text-flame"
              >
                <LocateFixed className="h-3.5 w-3.5" /> Use demo address
              </button>
            </div>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              maxLength={addressMaxLength}
              rows={3}
              className="mt-5 w-full resize-none rounded-2xl border border-smoke bg-cream px-4 py-3.5 text-sm font-medium outline-none focus:border-flame"
              placeholder="Flat / House no., Street, Area, City, PIN"
            />
            <input
              value={landmark}
              onChange={(e) => setLandmark(e.target.value)}
              maxLength={landmarkMaxLength}
              className="mt-3 w-full rounded-2xl border border-smoke bg-cream px-4 py-3.5 text-sm font-medium outline-none focus:border-flame"
              placeholder="Landmark (optional)"
            />
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-leaf-soft px-4 py-3 text-sm font-semibold text-leaf">
              <ShieldCheck className="h-4 w-4" />
              Delivering to {user.name} · {user.phone ?? "98765 43210"}
            </div>
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="rounded-3xl border border-smoke bg-paper p-6 sm:p-8"
          >
            <h2 className="flex items-center gap-2.5 font-display text-xl font-bold">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-flame/10 text-flame">
                <Wallet className="h-4.5 w-4.5" />
              </span>
              Payment method
            </h2>
            <div className="mt-5 space-y-3">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPayment(m.id)}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-all",
                    payment === m.id
                      ? "border-flame bg-flame/5"
                      : "border-smoke hover:border-ink/25"
                  )}
                >
                  <span
                    className={cn(
                      "grid h-11 w-11 place-items-center rounded-xl transition-colors",
                      payment === m.id ? "bg-flame text-white" : "bg-smoke text-ink-soft"
                    )}
                  >
                    <m.icon className="h-5 w-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block text-sm font-bold">{m.label}</span>
                    <span className="block text-xs text-ink-soft">{m.hint}</span>
                  </span>
                  <span
                    className={cn(
                      "h-5 w-5 rounded-full border-2 transition-all",
                      payment === m.id
                        ? "border-flame bg-flame shadow-[inset_0_0_0_3px_#fffdf9]"
                        : "border-smoke"
                    )}
                  />
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-ink-soft">
              This is a demo — no real payment is processed.
            </p>
          </motion.section>
        </div>

        {/* Right: order summary */}
        <motion.aside
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14 }}
          className="h-fit rounded-3xl border border-smoke bg-paper p-6 sm:p-8 lg:sticky lg:top-24"
        >
          <div className="flex items-center gap-3">
            {restaurant && (
              <div className="relative h-12 w-12 overflow-hidden rounded-xl">
                <Image
                  src={items[0]?.imageUrl ?? "/images/hero.svg"}
                  alt={restaurant.name}
                  fill
                  className="object-cover"
                  sizes="48px"
                  unoptimized={isRemoteImageUrl(items[0]?.imageUrl ?? "/images/hero.svg")}
                />
              </div>
            )}
            <div>
              <p className="font-display text-lg font-bold leading-tight">{restaurant?.name}</p>
              <p className="text-xs text-ink-soft">{count} item{count > 1 ? "s" : ""}</p>
            </div>
          </div>

          <ul className="mt-6 space-y-4">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <span
                  className={cn(
                    "relative inline-block h-3.5 w-3.5 shrink-0 rounded-[4px] border-2",
                    item.isVeg ? "border-leaf" : "border-[#a02c2c]"
                  )}
                >
                  <span
                    className={cn(
                      "absolute inset-[2.5px] rounded-full",
                      item.isVeg ? "bg-leaf" : "bg-[#a02c2c]"
                    )}
                  />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{item.name}</span>
                <span className="flex items-center gap-1 rounded-full border border-smoke px-1 py-0.5">
                  <button onClick={() => decrement(item.id)} className="grid h-5 w-5 place-items-center text-ink-soft hover:text-flame" aria-label="Decrease">
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-4 text-center text-xs font-bold">{item.qty}</span>
                  <button
                    onClick={() => increment(item.id)}
                    disabled={item.qty >= MAX_ORDER_ITEM_QUANTITY}
                    className="grid h-5 w-5 place-items-center text-ink-soft hover:text-leaf disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Increase"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </span>
                <span className="w-16 text-right text-sm font-bold">{formatINR(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="dashed-divider my-5" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-soft">Item total</span>
              <span className="font-semibold">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-soft">Delivery fee</span>
              <span className="font-semibold">
                {deliveryFee === 0 ? (
                  <>
                    <span className="mr-1.5 text-ink-soft/60 line-through">{formatINR(restaurant?.deliveryFee ?? 30)}</span>
                    <span className="text-leaf">FREE</span>
                  </>
                ) : (
                  formatINR(deliveryFee)
                )}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-soft">GST (5%)</span>
              <span className="font-semibold">{formatINR(taxes)}</span>
            </div>
          </div>

          <div className="dashed-divider my-5" />

          <div className="flex justify-between font-display text-xl font-extrabold">
            <span>To pay</span>
            <span>{formatINR(total)}</span>
          </div>

          <button
            onClick={placeOrder}
            disabled={
              placing ||
              addressLength < MIN_DELIVERY_ADDRESS_LENGTH ||
              addressLength > MAX_DELIVERY_ADDRESS_LENGTH
            }
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-flame py-4 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-[0.98] disabled:opacity-60"
          >
            {placing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Placing your order…
              </>
            ) : (
              <>Place order · {formatINR(total)}</>
            )}
          </button>
          {addressLength < MIN_DELIVERY_ADDRESS_LENGTH && (
            <p className="mt-2 text-center text-xs font-semibold text-[#b03030]">
              Please enter a complete delivery address
            </p>
          )}
          {addressLength > MAX_DELIVERY_ADDRESS_LENGTH && (
            <p className="mt-2 text-center text-xs font-semibold text-[#b03030]">
              Delivery address must be {MAX_DELIVERY_ADDRESS_LENGTH} characters or fewer
            </p>
          )}
        </motion.aside>
      </div>
    </div>
  );
}
