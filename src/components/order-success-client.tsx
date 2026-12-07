"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  MapPin,
  ArrowRight,
  ReceiptText,
} from "lucide-react";
import { formatINR, formatDate } from "@/lib/format";
import type { OrderItemSnapshot } from "@/db/schema";
import { OrderActions, type ReviewDTO } from "./order-actions";

type Props = {
  order: {
    id: string;
    restaurantName: string;
    items: OrderItemSnapshot[];
    total: number;
    status: string;
    review: ReviewDTO | null;
    address: string;
    paymentMethod: string;
    createdAt: string;
  };
  userName: string;
};

export function OrderSuccessClient({ order, userName }: Props) {
  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-32 sm:px-6">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.1 }}
        className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-leaf text-white shadow-pop"
      >
        <CheckCircle2 className="h-12 w-12" strokeWidth={2.2} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
        className="mt-8 text-center"
      >
        <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-flame">
          <ReceiptText className="h-4 w-4" /> Order details
        </p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Thank you, {userName.split(" ")[0]}!
        </h1>
        <p className="mt-3 text-ink-soft">
          Manage delivery and share feedback for your order from{" "}
          <span className="font-bold text-ink">{order.restaurantName}</span>.
        </p>
        <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-smoke px-4 py-1.5 font-mono text-xs font-semibold text-ink-soft">
          Order #{order.id.slice(0, 8).toUpperCase()}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.6 }}
        className="mt-10"
      >
        <OrderActions
          orderId={order.id}
          initialStatus={order.status}
          initialReview={order.review}
        />
      </motion.div>

      {/* Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="mt-6 rounded-3xl border border-smoke bg-paper p-7"
      >
        <p className="flex items-center gap-2 font-display text-lg font-bold">
          <ReceiptText className="h-5 w-5 text-flame" /> Order summary
        </p>
        <ul className="mt-4 space-y-2.5 text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span className="text-ink-soft">
                <span className="font-bold text-ink">{item.qty} ×</span> {item.name}
              </span>
              <span className="font-semibold">{formatINR(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="dashed-divider my-4" />
        <div className="flex justify-between text-sm">
          <span className="text-ink-soft">Paid via {order.paymentMethod}</span>
          <span className="font-display text-lg font-extrabold">{formatINR(order.total)}</span>
        </div>
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream px-4 py-3 text-xs text-ink-soft">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-flame" />
          {order.address} · {formatDate(order.createdAt)}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75, duration: 0.6 }}
        className="mt-8 flex flex-col gap-3 sm:flex-row"
      >
        <Link
          href="/#restaurants"
          className="group flex flex-1 items-center justify-center gap-2 rounded-2xl bg-flame py-4 text-sm font-bold text-white shadow-pop transition-all hover:bg-flame-deep active:scale-[0.98]"
        >
          Order more food
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
        <Link
          href="/orders"
          className="flex flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-smoke bg-paper py-4 text-sm font-bold transition-colors hover:border-ink"
        >
          View all orders
        </Link>
      </motion.div>
    </div>
  );
}
