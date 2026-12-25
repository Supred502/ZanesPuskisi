"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { collection, onSnapshot } from "firebase/firestore";
import { Flower2, Pencil, Plus, Search, Star, Type } from "lucide-react";
import { contentDoc, db, saveHero, setAvailable } from "@/components/admin/db";
import { NEEDS_PRICE } from "@/components/AdminTools";
import { byNewest, currentPrice, formatPrice, toProduct, type Product } from "@/lib/catalog";
import { heroProducts, replaceHero, toContent } from "@/lib/content";

type Tab = "pieejami" | "galerija" | "visi";

export function ProductList() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("pieejami");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [heroIds, setHeroIds] = useState<string[] | null>(null);
  const [picking, setPicking] = useState<Product | null>(null); // product being put on the main page

  // Live from Firestore: always the true state, never a cached copy.
  useEffect(
    () =>
      onSnapshot(
        collection(db, "products"),
        (s) => setProducts(s.docs.map((d) => toProduct(d.id, d.data())).sort(byNewest)),
        () => setError("Neizdevās ielādēt produktus."),
      ),
    [],
  );
  useEffect(() => onSnapshot(contentDoc, (s) => setHeroIds(toContent(s.data()).hero), () => setError("Neizdevās ielādēt izlasi.")), []);

  async function toggle(p: Product) {
    if (!p.available && !p.price) return setError(`„${p.name}”: ${NEEDS_PRICE}`);
    setError("");
    setBusy(p.id);
    try {
      await setAvailable(p.id, !p.available);
    } catch {
      setError(`Neizdevās mainīt „${p.name}”.`);
    } finally {
      setBusy(null);
    }
  }

  if (!products) return <p className="wrap py-16 text-center text-ink-soft">{error || "Ielādē…"}</p>;

  const hero = heroIds && heroProducts(products, heroIds);

  async function pick(target: Product) {
    if (!hero || !picking) return;
    const p = picking;
    setPicking(null);
    setError("");
    setBusy(p.id);
    try {
      await saveHero(replaceHero(hero.map((h) => h.id), target.id, p.id));
    } catch {
      setError("Neizdevās mainīt izlasi. Pārbaudi internetu un mēģini vēlreiz.");
    } finally {
      setBusy(null);
    }
  }

  const counts = { pieejami: products.filter((p) => p.available).length, galerija: products.filter((p) => !p.available).length, visi: products.length };
  const needle = q.trim().toLocaleLowerCase("lv");
  const shown = products
    .filter((p) => (tab === "visi" ? true : tab === "pieejami" ? p.available : !p.available))
    .filter((p) => !needle || p.name.toLocaleLowerCase("lv").includes(needle) || p.category.toLocaleLowerCase("lv").includes(needle));

  return (
    <div className="wrap py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Produkti</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin?p=teksti" className="btn btn-ghost"><Type className="size-4" aria-hidden />Teksti un bildes</Link>
          <Link href="/admin?p=jauns" className="btn btn-primary"><Plus className="size-4" aria-hidden />Jauns produkts</Link>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2" role="group" aria-label="Filtrs">
          {([["pieejami", "Pieejamie"], ["galerija", "Galerija"], ["visi", "Visi"]] as const).map(([t, l]) => (
            <button key={t} aria-pressed={tab === t} className="chip" onClick={() => setTab(t)}>
              {l} <span className="ml-1.5 opacity-70">{counts[t]}</span>
            </button>
          ))}
        </div>
        <label className="relative sm:ml-auto sm:w-72">
          <span className="sr-only">Meklēt</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input className="input !pl-9" placeholder="Meklēt…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      {error && <p role="alert" className="mt-4 rounded-md border border-danger/30 bg-danger/5 p-3 text-danger">{error}</p>}

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-card border border-line bg-surface">
        {shown.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-end gap-2 p-3 sm:flex-nowrap sm:gap-4">
            <div className="relative size-16 shrink-0 overflow-hidden rounded-md bg-soft">
              {p.images[0] ? <Image src={p.images[0]} alt="" fill sizes="64px" className="object-cover" /> : <Flower2 className="absolute inset-0 m-auto size-6 text-brand/30" aria-hidden />}
            </div>
            <div className="min-w-0 flex-1 basis-[calc(100%-5rem)] sm:basis-0">
              <p className="truncate font-medium">{p.name}</p>
              <p className="truncate text-sm text-ink-soft">{p.price > 0 && `${formatPrice(currentPrice(p))} · `}{p.category}</p>
            </div>
            {hero && p.images[0] && (() => {
              const on = hero.some((h) => h.id === p.id);
              return (
                <button
                  className={`btn shrink-0 !min-h-9 min-w-9 !px-2.5 text-xs ${on ? "border-gold-bright bg-gold-bg text-gold" : "btn-ghost"}`}
                  onClick={() => setPicking(p)}
                  disabled={busy !== null}
                  aria-label={on ? `Izlasē: „${p.name}”. Mainīt vietu` : `Likt izlasē: „${p.name}”`}
                  title={on ? "Ir galvenajā lapā. Spied, lai mainītu vietu" : "Likt galvenajā lapā"}
                >
                  <Star className={`size-4 ${on ? "fill-current" : ""}`} aria-hidden /><span className="hidden sm:inline">Izlase</span>
                </button>
              );
            })()}
            <button
              className={`btn shrink-0 !min-h-9 !px-3 text-xs ${p.available ? "border-ok/30 bg-ok-bg text-ok" : "btn-ghost"}`}
              onClick={() => toggle(p)}
              disabled={busy === p.id}
              title="Mainīt: pieejams / galerijā"
            >
              {busy === p.id ? "…" : p.available ? "Pieejams" : "Galerijā"}
            </button>
            <Link href={`/admin?p=${p.id}`} className="btn-icon shrink-0" aria-label={`Rediģēt „${p.name}”`}><Pencil className="size-4" aria-hidden /></Link>
          </li>
        ))}
        {!shown.length && <li className="p-8 text-center text-ink-soft">Nekas nav atrasts.</li>}
      </ul>
      {picking && hero && <HeroPicker product={picking} hero={hero} onPick={pick} onClose={() => setPicking(null)} />}
    </div>
  );
}

/** "Which of the 3 main-page products should this one replace?" */
function HeroPicker({ product, hero, onPick, onClose }: { product: Product; hero: Product[]; onPick: (target: Product) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []); // native modal: focus trap, Escape and backdrop for free
  const swap = hero.some((h) => h.id === product.id);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="izlase" className="m-auto w-[min(34rem,calc(100vw-2rem))] rounded-card border border-line bg-surface p-0 text-ink shadow-xl backdrop:bg-brand/40">
      <div className="p-5">
        <h2 id="izlase" className="text-lg font-semibold">{swap ? "Ar kuru samainīt vietām?" : "Kuru aizstāt?"}</h2>
        <p className="mt-1 text-sm text-ink-soft">{swap ? `„${product.name}” jau ir galvenajā lapā.` : `„${product.name}” būs galvenajā lapā izvēlētā darba vietā.`} Pirmā bilde ir lielā.</p>
        <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
          {hero.map((h, i) => (
            <button key={h.id} type="button" disabled={h.id === product.id} onClick={() => onPick(h)} className="cursor-pointer rounded-md border border-line p-1.5 text-left text-sm hover:border-brand hover:bg-soft disabled:cursor-not-allowed disabled:opacity-50">
              <span className="relative block aspect-square overflow-hidden rounded-[4px] bg-soft">
                <Image src={h.images[0]} alt="" fill sizes="170px" className="object-cover" />
              </span>
              <span className="mt-1.5 line-clamp-2 leading-snug">{i + 1}. {h.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end border-t border-line bg-soft/60 px-5 py-3">
        <button type="button" className="btn btn-ghost" onClick={() => ref.current?.close()}>Atcelt</button>
      </div>
    </dialog>
  );
}
