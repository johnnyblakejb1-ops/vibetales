// ============================================================
// /markets — ACT4 Onlineshop lives here: the boss's store
// (photo-scan catalog, cart, WhatsApp checkout) with the world
// crop-price watch kept below it. Store data: src/config/act4.ts
// (edit to refresh). Market data: src/config/markets.ts.
// ============================================================
import type { Metadata } from "next";
import { MARKET_DATA } from "@/config/markets";
import { Act4Store } from "@/components/vibetales/act4-store";
import { PageShell } from "@/components/vibetales/page-chrome";
import { SponsoredLink } from "@/components/vibetales/monetize";
import { ArrowDownRight, ArrowUpRight, Minus, Sprout, TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "ACT4 Shop & Market Prices — VibeTales",
  description:
    "Welcome to ACT4 — shop watches, fashion, electronics and more, ordered straight on WhatsApp. Plus cocoa, coffee, palm oil world prices converted to FCFA.",
};

export default function MarketsPage() {
  const d = MARKET_DATA;

  return (
    <PageShell backLabel="Back to stories">
      <div className="space-y-8">
        {/* ══════════ ACT4 ONLINESHOP ══════════ */}
        <Act4Store />

        {/* ══════════ market price watch ══════════ */}
        <div className="space-y-6 border-t border-white/[0.07] pt-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.7_0.17_162/0.4),transparent_65%)] blur-3xl" />
            <div className="relative">
              <p className="eyebrow mb-2">The feeds</p>
              <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                <TrendingUp className="h-8 w-8 text-emerald-400" />
                <span className="grad-kinetic">Market prices</span>
              </h1>
              <p className="mt-2 max-w-lg text-sm text-muted-foreground">
                What the world pays for what Cameroon grows — in FCFA, refreshed for you.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 font-medium text-emerald-500">
              Updated {d.updatedAt}
            </span>
            <span>1 USD ≈ {d.usdToFcfa} FCFA · {d.sources}</span>
          </div>

          {/* world prices */}
          <div className="grid gap-4 sm:grid-cols-2">
            {d.commodities.map((c) => {
              const fcfa = c.worldUsd * d.usdToFcfa;
              const fcfaStr = fcfa.toLocaleString("en-US", { maximumFractionDigits: 0 });
              const perKg = Math.round(fcfa / 1000);
              return (
                <article
                  key={c.name}
                  className="glass glass-top card-neon rounded-2xl p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-bold">{c.name}</h2>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{c.flag}</p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        c.trend === "up"
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-500"
                          : c.trend === "down"
                            ? "border-rose-500/40 bg-rose-500/10 text-rose-500"
                            : "border-border bg-muted text-muted-foreground"
                      }`}
                    >
                      {c.trend === "up" ? (
                        <ArrowUpRight className="h-3 w-3" />
                      ) : c.trend === "down" ? (
                        <ArrowDownRight className="h-3 w-3" />
                      ) : (
                        <Minus className="h-3 w-3" />
                      )}
                      {c.trend}
                    </span>
                  </div>
                  <p className="mt-4 text-2xl font-bold tracking-tight">
                    ${c.worldUsd.toLocaleString("en-US")}
                    <span className="ml-1.5 text-xs font-normal text-muted-foreground">{c.unit}</span>
                  </p>
                  <p className="mt-1 text-sm font-semibold text-emerald-500">
                    ≈ {fcfaStr} FCFA {c.unit.includes("tonne") ? `(about ${perKg.toLocaleString("en-US")} FCFA/kg)` : ""}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{c.note}</p>
                </article>
              );
            })}
          </div>

          {/* local watch */}
          <section className="glass glass-top rounded-2xl p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              <Sprout className="h-4 w-4 text-emerald-500" /> Local market watch
            </h2>
            <ul className="mt-3 space-y-2.5">
              {d.localWatch.map((l) => (
                <li key={l.item} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                  <span className="font-semibold">{l.item}:</span>
                  <span className="text-muted-foreground">{l.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* also worth watching */}
          <section className="glass glass-top rounded-2xl p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Also worth watching
            </h2>
            <ul className="mt-3 list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
              {d.alsoWorthWatching.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <p className="mt-4 rounded-lg bg-muted/60 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
              Prices are reference levels for orientation only — they move every day. Always confirm
              with your buyer, coop or the official board before selling.
            </p>
          </section>

          <SponsoredLink label="Sponsored picks for you" />
        </div>
      </div>
    </PageShell>
  );
}
