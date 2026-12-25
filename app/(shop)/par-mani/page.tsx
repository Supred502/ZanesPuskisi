import type { Metadata } from "next";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import { PageHead } from "@/components/PageHead";
import { lines } from "@/lib/content";
import { getContent } from "@/lib/data";
import { TIKTOK_URL, waHref } from "@/lib/site";

export const metadata: Metadata = { title: "Par mani", description: "Kā radās Zanes Maģija: roku darbi, kas top ar rūpību un sirdi." };

export default async function AboutPage() {
  const { texts: t, photos } = await getContent();
  return (
    <div className="wrap max-w-5xl">
      <PageHead eyebrow="Par mani" title={t.aboutTitle} />

      <section className="grid items-start gap-8 md:grid-cols-2">
        <Photo src={photos.workshop} alt="Darbnīca, kur top pušķi un dekori" caption={t.workshopCaption} />
        <p className="text-lg whitespace-pre-line text-ink-soft">{t.aboutIntro}</p>
      </section>

      <section className="mt-16 grid items-start gap-8 md:grid-cols-2">
        <div className="space-y-4 text-ink-soft md:order-2">
          <h2 className="font-display text-4xl leading-[1.2] text-ink md:text-5xl">{t.storyTitle}</h2>
          <p className="whitespace-pre-line">{t.story}</p>
          <p className="text-xl font-medium text-gold italic">{t.quote}</p>
        </div>
        <Photo src={photos.portrait} alt="Zane" />
      </section>

      <section className="card mt-16 grid gap-8 p-6 sm:p-10 md:grid-cols-2">
        <div>
          <h2 className="font-display text-4xl">Ko es piedāvāju</h2>
          <ul className="mt-4 list-disc space-y-1 pl-5 text-ink-soft">
            {lines(t.offer).map((l, i) => <li key={i}>{l}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-4xl">Sazinies</h2>
          <p className="mt-4 text-ink-soft">{t.contactText}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={waHref()} target="_blank" rel="noopener"><MessageCircle className="size-4" aria-hidden />Rakstīt WhatsApp</a>
            <a className="btn btn-ghost" href={TIKTOK_URL} target="_blank" rel="noopener">TikTok</a>
          </div>
        </div>
      </section>
    </div>
  );
}

function Photo({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure>
      <div className="relative aspect-[4/5] overflow-hidden rounded-card border border-line bg-soft">
        <Image src={src} alt={alt} fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
      </div>
      {caption && <figcaption className="mt-2 text-sm text-ink-soft">{caption}</figcaption>}
    </figure>
  );
}
