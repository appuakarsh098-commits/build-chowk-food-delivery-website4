"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ReceiptText, RotateCcw, MapPin, ChevronRight, Package } from "lucide-react";
import { formatINR, formatDate, isRemoteImageUrl } from "@/lib/format";
import { useCart, useToast } from "./providers";
import { OrderActions, type ReviewDTO } from "./order-actions";
import type { OrderItemSnapshot } from "@/db/schema";

export type OrderDTO = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantImage: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  total: number;
  status: string;
  address: string;
  paymentMethod: string;
  createdAt: string;
  review: ReviewDTO | null;
};

export function OrdersClient({
  orders,
  userName,
}: {
  orders: OrderDTO[];
  userName: string;
}) {
  const { ready: cartReady, loadCart, openCart } = useCart();
  const { push } = useToast();

  const reorder = (order: OrderDTO) => {
    loadCart(
      order.items.map((i) => ({
        id: i.id,
        name: i.name,
        price: i.price,
        qty: i.qty,
        isVeg: i.isVeg,
        imageUrl: i.imageUrl,
      })),
      {
        id: order.restaurantId,
        name: order.restaurantName,
        slug: "",
        deliveryFee: order.deliveryFee,
      }
    );
    push(`${order.restaurantName} added back to cart`);
    openCart();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-32 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-flame">Order history</p>
      <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
        {userName.split(" ")[0]}&rsquo;s orders
      </h1>

      {orders.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <span className="grid h-24 w-24 place-items-center rounded-full bg-smoke">
            <Package className="h-10 w-10 text-ink-soft" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold">No orders yet</p>
            <p className="mt-1 text-ink-soft">
              Your delicious history will live here. Time to break it in.
            </p>
          </div>
          <Link
            href="/#restaurants"
            className="rounded-full bg-flame px-8 py-3.5 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-95"
          >
            Order something
          </Link>
        </div>
      ) : (
        <div className="mt-10 space-y-5">
          {orders.map((order, idx) => (
            <motion.article
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.5 }}
              className="overflow-hidden rounded-3xl border border-smoke bg-paper shadow-sm transition-shadow hover:shadow-card"
            >
              <div className="flex items-center gap-4 border-b border-smoke px-6 py-4">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                  <Image
                    src={order.restaurantImage}
                    alt={order.restaurantName}
                    fill
                    className="object-cover"
                    sizes="48px"
                    unoptimized={isRemoteImageUrl(order.restaurantImage)}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-lg font-bold">{order.restaurantName}</p>
                  <p className="text-xs text-ink-soft">{formatDate(order.createdAt)}</p>
                </div>
              </div>

              <div className="px-6 py-5">
                <ul className="space-y-1.5 text-sm text-ink-soft">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4">
                      <span className="truncate">
                        <span className="font-bold text-ink">{item.qty} ×</span> {item.name}
                      </span>
                      <span className="font-semibold text-ink">{formatINR(item.price * item.qty)}</span>
                    </li>
                  ))}
                </ul>

                <div className="dashed-divider my-4" />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm">
                    <span className="text-ink-soft">Total paid · {order.paymentMethod}</span>
                    <span className="ml-2 font-display text-lg font-extrabold">{formatINR(order.total)}</span>
                  </div>
                  <button
                    onClick={() => reorder(order)}
                    disabled={!cartReady}
                    className="flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-cream transition-all hover:bg-flame active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reorder
                  </button>
                </div>

                <div className="mt-5">
                  <OrderActions
                    orderId={order.id}
                    initialStatus={order.status}
                    initialReview={order.review}
                  />
                </div>

                <p className="mt-4 flex items-start gap-1.5 text-xs text-ink-soft">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-flame" />
                  {order.address}
                </p>
              </div>

              <div className="flex items-center justify-between bg-cream px-6 py-3 text-xs font-semibold text-ink-soft">
                <span className="flex items-center gap-1.5">
                  <ReceiptText className="h-3.5 w-3.5" />
                  Order #{order.id.slice(0, 8).toUpperCase()}
                </span>
                <span className="flex items-center gap-0.5 text-ink-soft/60">
                  Chowk support <ChevronRight className="h-3 w-3" />
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
