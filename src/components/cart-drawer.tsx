"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCart } from "./providers";
import { formatINR, isRemoteImageUrl } from "@/lib/format";
import { MAX_ORDER_ITEM_QUANTITY } from "@/lib/validation";

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    restaurant,
    subtotal,
    increment,
    decrement,
    removeItem,
    count,
  } = useCart();
  const router = useRouter();

  const deliveryFee = subtotal >= 499 || subtotal === 0 ? 0 : restaurant?.deliveryFee ?? 30;
  const taxes = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + taxes;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-paper shadow-pop"
          >
            <div className="flex items-center justify-between border-b border-smoke px-6 py-5">
              <div>
                <h2 className="font-display text-2xl font-extrabold">Your cart</h2>
                {restaurant && (
                  <p className="text-sm text-ink-soft">
                    from <span className="font-semibold text-flame">{restaurant.name}</span>
                  </p>
                )}
              </div>
              <button
                onClick={closeCart}
                className="grid h-10 w-10 place-items-center rounded-full bg-smoke transition-colors hover:bg-flame hover:text-white"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <span className="grid h-24 w-24 place-items-center rounded-full bg-smoke">
                  <ShoppingBag className="h-10 w-10 text-ink-soft" />
                </span>
                <div>
                  <p className="font-display text-xl font-bold">Your cart is empty</p>
                  <p className="mt-1 text-sm text-ink-soft">
                    Good food is one tap away. Go find something delicious.
                  </p>
                </div>
                <button
                  onClick={() => {
                    closeCart();
                    router.push("/#restaurants");
                  }}
                  className="rounded-full bg-flame px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95"
                >
                  Browse restaurants
                </button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <ul className="space-y-5">
                    {items.map((item) => (
                      <motion.li
                        layout
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-3"
                      >
                        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="64px"
                            unoptimized={isRemoteImageUrl(item.imageUrl)}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-block h-3.5 w-3.5 rounded-[4px] border-2 ${
                                item.isVeg ? "border-leaf" : "border-[#a02c2c]"
                              } relative`}
                            >
                              <span
                                className={`absolute inset-[2.5px] rounded-full ${
                                  item.isVeg ? "bg-leaf" : "bg-[#a02c2c]"
                                }`}
                              />
                            </span>
                            <p className="truncate text-sm font-bold">{item.name}</p>
                          </div>
                          <p className="mt-0.5 text-sm text-ink-soft">{formatINR(item.price)}</p>
                        </div>
                        <div className="flex items-center gap-1 rounded-full border border-smoke bg-cream px-1 py-1">
                          <button
                            onClick={() => decrement(item.id)}
                            className="grid h-7 w-7 place-items-center rounded-full text-ink-soft transition-colors hover:bg-smoke hover:text-flame"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-5 text-center text-sm font-bold">{item.qty}</span>
                          <button
                            onClick={() => increment(item.id)}
                            disabled={item.qty >= MAX_ORDER_ITEM_QUANTITY}
                            className="grid h-7 w-7 place-items-center rounded-full text-ink-soft transition-colors hover:bg-smoke hover:text-leaf disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Increase"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="grid h-8 w-8 place-items-center rounded-full text-ink-soft/60 transition-colors hover:bg-flame/10 hover:text-flame"
                          aria-label="Remove"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </motion.li>
                    ))}
                  </ul>

                  <div className="mt-8 rounded-2xl border border-smoke bg-cream p-5">
                    <p className="font-display text-lg font-bold">Bill details</p>
                    <div className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-ink-soft">Item total</span>
                        <span className="font-semibold">{formatINR(subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-ink-soft">Delivery fee</span>
                        <span className="font-semibold">
                          {deliveryFee === 0 ? (
                            <>
                              <span className="mr-1.5 text-ink-soft/60 line-through">
                                {formatINR(restaurant?.deliveryFee ?? 30)}
                              </span>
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
                    <div className="dashed-divider my-3" />
                    <div className="flex justify-between text-base font-bold">
                      <span>To pay</span>
                      <span>{formatINR(total)}</span>
                    </div>
                    {subtotal < 499 && subtotal > 0 && (
                      <p className="mt-3 rounded-xl bg-leaf-soft px-3 py-2 text-xs font-semibold text-leaf">
                        Add {formatINR(499 - subtotal)} more to get FREE delivery
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-smoke p-5">
                  <button
                    onClick={() => {
                      closeCart();
                      router.push("/checkout");
                    }}
                    className="group flex w-full items-center justify-between rounded-2xl bg-flame px-6 py-4 text-white shadow-pop transition-all hover:bg-flame-deep active:scale-[0.98]"
                  >
                    <span className="text-left">
                      <span className="block text-xs font-medium opacity-80">
                        {count} item{count === 1 ? "" : "s"}
                      </span>
                      <span className="block text-lg font-bold">{formatINR(total)}</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm font-bold">
                      Checkout
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
