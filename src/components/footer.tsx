import Link from "next/link";
import { UtensilsCrossed, MapPin, Globe, AtSign, Share2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink text-cream">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-flame text-white">
                <UtensilsCrossed className="h-5 w-5" strokeWidth={2.4} />
              </span>
              <span className="font-display text-3xl font-extrabold tracking-tight">
                chowk<span className="text-flame">.</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">
              Every craving, one chowk. The flavours of your city delivered hot,
              fast and fresh — from legendary street corners to cloud kitchens.
            </p>
            <div className="mt-5 flex items-center gap-2 text-sm text-cream/60">
              <MapPin className="h-4 w-4 text-flame" />
              Serving across New Delhi NCR
            </div>
            <div className="mt-5 flex gap-2">
              {[Globe, AtSign, Share2].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="grid h-10 w-10 place-items-center rounded-full border border-cream/15 text-cream/70 transition-all hover:border-flame hover:bg-flame hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cream/40">Company</p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
              {["About us", "Careers", "Chowk for Business", "Partner with us", "Ride with us"].map((l) => (
                <li key={l}>
                  <a href="#" className="transition-colors hover:text-flame">{l}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cream/40">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
              <li><Link href="/#restaurants" className="transition-colors hover:text-flame">Top restaurants</Link></li>
              <li><Link href="/#cuisines" className="transition-colors hover:text-flame">Cuisines</Link></li>
              <li><Link href="/orders" className="transition-colors hover:text-flame">Track order</Link></li>
              <li><Link href="/login" className="transition-colors hover:text-flame">Log in</Link></li>
              <li><Link href="/login?mode=signup" className="transition-colors hover:text-flame">Create account</Link></li>
              <li><Link href="/admin" className="transition-colors hover:text-flame">Admin sign in</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-cream/40">Legal</p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/70">
              {["Terms & Conditions", "Privacy Policy", "Refund Policy", "Cookie Policy"].map((l) => (
                <li key={l}>
                  <a href="#" className="transition-colors hover:text-flame">{l}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-cream/10 pt-6 text-center text-xs text-cream/40">
          © {new Date().getFullYear()} Chowk Technologies Pvt. Ltd. Made fresh in New Delhi.
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none select-none text-center font-display text-[26vw] font-extrabold leading-[0.72] tracking-tight text-cream/[0.045]"
      >
        chowk
      </div>
    </footer>
  );
}
