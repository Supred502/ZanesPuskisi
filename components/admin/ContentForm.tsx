"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { User } from "firebase/auth";
import { getDoc } from "firebase/firestore";
import { ChevronLeft, ImagePlus } from "lucide-react";
import { contentDoc, saveContent, uploadImage } from "@/components/admin/db";
import { readable } from "@/lib/resize";
import { PHOTOS, PHOTO_KEYS, TEXT_KEYS, field, sharePhoto, toContent, type PhotoKey, type SiteContent, type TextKey } from "@/lib/content";

const GROUPS = [...new Set(TEXT_KEYS.map((k) => field(k).group))];

/** Edit the shop's texts and photos (site/content). Only what changed is written, so two admins don't undo each other. */
export function ContentForm({ user }: { user: User }) {
  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [texts, setTexts] = useState<Partial<Record<TextKey, string>>>({}); // edited only
  const [files, setFiles] = useState<Partial<Record<PhotoKey, { file: File; url: string }>>>({});
  const [status, setStatus] = useState<"" | "photo" | "busy" | "done">("");
  const [error, setError] = useState("");

  useEffect(() => {
    getDoc(contentDoc).then((s) => setSaved(toContent(s.data())), () => setError("Neizdevās ielādēt tekstus. Pārbaudi internetu un atver lapu vēlreiz."));
  }, []);

  // Free local previews when they leave the form
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  });
  useEffect(() => () => Object.values(filesRef.current).forEach((f) => URL.revokeObjectURL(f.url)), []);

  if (!saved) return <p className="wrap py-16 text-center text-ink-soft">{error || "Ielādē…"}</p>;

  const changed = TEXT_KEYS.filter((k) => texts[k] !== undefined && texts[k] !== saved.texts[k]);
  const newPhotos = PHOTO_KEYS.filter((k) => files[k]);
  const dirty = changed.length + newPhotos.length > 0;
  const busy = status === "busy" || status === "photo";

  async function pickPhoto(k: PhotoKey, picked: File) {
    setStatus("photo");
    setError("");
    try {
      const file = await readable(picked);
      if (files[k]) URL.revokeObjectURL(files[k].url);
      setFiles({ ...files, [k]: { file, url: URL.createObjectURL(file) } });
    } catch (err) {
      setError((err as Error).message);
    }
    setStatus("");
  }

  async function save(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!saved || !dirty || busy) return;
    setStatus("busy");
    setError("");
    try {
      const photos: Partial<Record<PhotoKey, string>> = {};
      for (const [n, k] of newPhotos.entries()) photos[k] = await uploadImage(files[k]!.file, user.uid, n);
      const newTexts = Object.fromEntries(changed.map((k) => [k, texts[k]!.trim()])) as Partial<Record<TextKey, string>>;
      await saveContent(newTexts, photos, newPhotos.map((k) => saved.photos[k]));
      newPhotos.forEach((k) => URL.revokeObjectURL(files[k]!.url));
      setSaved(toContent({ texts: { ...saved.texts, ...newTexts }, photos: { ...saved.photos, ...photos } }));
      setTexts({});
      setFiles({});
      setStatus("done");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error && err.message.startsWith("„") ? err.message : `Saglabāt neizdevās. Pārbaudi internetu un mēģini vēlreiz. (${(err as { code?: string }).code ?? err})`);
      setStatus("");
    }
  }

  return (
    <form onSubmit={save} className="wrap max-w-3xl py-8">
      <Link href="/admin" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-brand"><ChevronLeft className="size-4" aria-hidden />Visi produkti</Link>
      <h1 className="mt-3 text-2xl font-semibold">Teksti un bildes</h1>
      <p className="mt-2 text-ink-soft">Ja lauku atstāj tukšu, atgriežas sākotnējais teksts.</p>

      <fieldset disabled={busy} className="mt-8 space-y-10">
        <section aria-labelledby="bildes">
          <h2 id="bildes" className="text-lg font-semibold">Bildes</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {PHOTO_KEYS.map((k) => (
              <div key={k} className="rounded-md border border-line bg-surface p-3">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob previews can't go through next/image */}
                <img src={files[k]?.url ?? (k === "share" ? sharePhoto(saved.photos) : saved.photos[k])} alt="" className="aspect-[4/3] w-full rounded-md bg-soft object-cover" />
                <p className="mt-2 text-sm">{PHOTOS[k].label}</p>
                <label className="btn btn-ghost mt-3 w-full focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
                  <ImagePlus className="size-4" aria-hidden />Mainīt bildi
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    aria-label={`Mainīt: ${PHOTOS[k].label}`}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) pickPhoto(k, file);
                    }}
                  />
                </label>
              </div>
            ))}
          </div>
        </section>

        {GROUPS.map((g) => (
          <section key={g} aria-label={g}>
            <h2 className="text-lg font-semibold">{g}</h2>
            <div className="mt-4 space-y-5">
              {TEXT_KEYS.filter((k) => field(k).group === g).map((k) => {
                const f = field(k);
                const props = {
                  id: k,
                  className: "input",
                  value: texts[k] ?? saved.texts[k],
                  placeholder: f.text,
                  "aria-describedby": f.hint ? `${k}-hint` : undefined,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                    setTexts({ ...texts, [k]: e.target.value });
                    setStatus("");
                  },
                };
                return (
                  <div key={k}>
                    <label htmlFor={k} className="label">{f.label}</label>
                    {f.rows ? <textarea {...props} rows={f.rows} maxLength={5000} /> : <input {...props} maxLength={120} />}
                    {f.hint && <p id={`${k}-hint`} className="mt-1 text-sm text-ink-soft">{f.hint}</p>}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </fieldset>

      <div className="sticky bottom-0 mt-8 flex flex-wrap items-center gap-3 border-t border-line bg-bg/95 py-4 backdrop-blur">
        {error && <p role="alert" className="w-full rounded-md border border-danger/30 bg-danger/5 p-3 text-danger">{error}</p>}
        <button type="submit" className="btn btn-primary !px-8" disabled={busy || !dirty}>{status === "photo" ? "Sagatavo bildi…" : busy ? "Saglabā…" : "Saglabāt izmaiņas"}</button>
        <Link href="/admin" className="btn btn-ghost">{dirty ? "Atcelt" : "Atpakaļ"}</Link>
        <span aria-live="polite" className="text-sm text-ok">{status === "done" && "Saglabāts. Pārlādē veikala lapu, lai redzētu."}</span>
      </div>
    </form>
  );
}
