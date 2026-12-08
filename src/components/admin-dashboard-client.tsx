"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { formatINR } from "@/lib/format";

type RestaurantOption = { id: string; name: string };
type AdminMenuItem = {
  id: string;
  restaurantId: string;
  restaurantName: string;
  category: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isVeg: boolean;
  isBestseller: boolean;
};

export function AdminDashboardClient({
  admin,
  restaurants,
  menuItems: initialMenuItems,
}: {
  admin: { name: string; email: string };
  restaurants: RestaurantOption[];
  menuItems: AdminMenuItem[];
}) {
  const [menuItems, setMenuItems] = useState(initialMenuItems);
  const [restaurantId, setRestaurantId] = useState(restaurants[0]?.id ?? "");
  const [category, setCategory] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isVeg, setIsVeg] = useState(false);
  const [isBestseller, setIsBestseller] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const addItem = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/admin/menu-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId,
          category,
          name,
          description,
          price: Number(price),
          imageUrl,
          isVeg,
          isBestseller,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not add the menu item.");
        return;
      }
      const restaurant = restaurants.find((entry) => entry.id === restaurantId);
      setMenuItems((items) => [
        { ...result.item, restaurantName: restaurant?.name ?? "Restaurant" },
        ...items,
      ]);
      setName("");
      setDescription("");
      setPrice("");
      setImageUrl("");
      setIsVeg(false);
      setIsBestseller(false);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const deleteItem = async (item: AdminMenuItem) => {
    if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
    setError(null);
    try {
      const response = await fetch(`/api/admin/menu-items/${item.id}`, {
        method: "DELETE",
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not delete the menu item.");
        return;
      }
      setMenuItems((items) => items.filter((entry) => entry.id !== item.id));
    } catch {
      setError("Network error. Please try again.");
    }
  };

  const logout = async () => {
    const response = await fetch("/api/admin/logout", { method: "POST" });
    if (!response.ok) {
      setError("Could not sign out. Please try again.");
      return;
    }
    router.refresh();
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-flame">
            <ShieldCheck className="h-4 w-4" /> Admin dashboard
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight">
            Manage food items
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Signed in as {admin.name} ({admin.email})
          </p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-full border border-smoke bg-paper px-4 py-2.5 text-sm font-bold text-ink-soft transition-colors hover:text-flame"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <form onSubmit={addItem} className="space-y-4 rounded-3xl border border-smoke bg-paper p-6 shadow-card">
          <h2 className="font-display text-xl font-extrabold">Add a food item</h2>
          {restaurants.length === 0 ? (
            <p className="text-sm text-ink-soft">Add a restaurant before creating menu items.</p>
          ) : (
            <>
              <label className="block text-xs font-bold text-ink-soft">
                Restaurant
                <select
                  value={restaurantId}
                  onChange={(event) => setRestaurantId(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-smoke bg-cream px-3 py-3 text-sm text-ink"
                >
                  {restaurants.map((restaurant) => (
                    <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-ink-soft">
                  Food name
                  <input required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-smoke bg-cream px-3 py-3 text-sm text-ink" />
                </label>
                <label className="text-xs font-bold text-ink-soft">
                  Category
                  <input required maxLength={80} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Main course" className="mt-1.5 w-full rounded-xl border border-smoke bg-cream px-3 py-3 text-sm text-ink" />
                </label>
              </div>
              <label className="block text-xs font-bold text-ink-soft">
                Description
                <textarea maxLength={1000} value={description} onChange={(event) => setDescription(event.target.value)} rows={3} className="mt-1.5 w-full rounded-xl border border-smoke bg-cream px-3 py-3 text-sm text-ink" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-xs font-bold text-ink-soft">
                  Price (INR)
                  <input type="number" min="1" max="1000000" step="1" required value={price} onChange={(event) => setPrice(event.target.value)} className="mt-1.5 w-full rounded-xl border border-smoke bg-cream px-3 py-3 text-sm text-ink" />
                </label>
                <label className="text-xs font-bold text-ink-soft">
                  Image URL
                  <input required value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="/images/food.jpg" className="mt-1.5 w-full rounded-xl border border-smoke bg-cream px-3 py-3 text-sm text-ink" />
                </label>
              </div>
              <div className="flex flex-wrap gap-5 text-sm font-semibold text-ink-soft">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isVeg} onChange={(event) => setIsVeg(event.target.checked)} /> Vegetarian
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isBestseller} onChange={(event) => setIsBestseller(event.target.checked)} /> Bestseller
                </label>
              </div>
              <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-flame py-3.5 text-sm font-bold text-white transition-colors hover:bg-flame-deep disabled:opacity-60">
                <Plus className="h-4 w-4" /> {busy ? "Adding..." : "Add food item"}
              </button>
            </>
          )}
          {error && <p role="alert" className="rounded-xl bg-[#b03030]/10 px-4 py-3 text-sm font-semibold text-[#b03030]">{error}</p>}
        </form>

        <div className="rounded-3xl border border-smoke bg-paper p-6 shadow-card">
          <h2 className="font-display text-xl font-extrabold">
            Current menu <span className="text-ink-soft">({menuItems.length})</span>
          </h2>
          {menuItems.length === 0 ? (
            <p className="mt-5 text-sm text-ink-soft">No food items yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-smoke">
              {menuItems.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{item.name}</p>
                    <p className="mt-1 truncate text-xs text-ink-soft">
                      {item.restaurantName} · {item.category} · {formatINR(item.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteItem(item)}
                    aria-label={`Delete ${item.name}`}
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#b03030] transition-colors hover:bg-[#b03030]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
