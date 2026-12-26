// Texts and photos the admin can change (/admin?p=teksti), plus the 3 main-page picks ("Izlase").
// Firestore site/content stores only what was changed; everything else falls back to the defaults here.
import type { Product } from "./catalog";

type Field = { group: string; label: string; text: string; rows?: number; hint?: string };

const LIST = "Katra rinda ir atsevišķs punkts.";

export const TEXTS = {
  heroTitle: { group: "Galvenā lapa", label: "Lielais virsraksts", text: "Roku darbi ar mazliet" },
  heroGold: { group: "Galvenā lapa", label: "Virsraksta beigas zelta krāsā", text: "maģijas" },
  heroText: { group: "Galvenā lapa", label: "Teksts zem virsraksta", rows: 3, text: "Ziedi, dāvanas un dekori, kas tapuši ar rokām, ar rūpību un mīlestību. Dzimšanas dienai, svētkiem vai vienkārši tāpat." },
  emptyTitle: { group: "Galvenā lapa", label: "Kad nav gatavu darbu: virsraksts", text: "Šobrīd gatavu darbu nav" },
  emptyText: { group: "Galvenā lapa", label: "Kad nav gatavu darbu: teksts", rows: 2, text: "Bet jaunu var izveidot tieši tev: izvēlies krāsas un stilu." },
  step1Title: { group: "Kā pasūtīt", label: "1. solis: virsraksts", text: "Izvēlies" },
  step1Text: { group: "Kā pasūtīt", label: "1. solis: teksts", rows: 2, text: "Paņem kādu no pieejamajiem darbiem vai iedvesmojies no iepriekšējiem." },
  step2Title: { group: "Kā pasūtīt", label: "2. solis: virsraksts", text: "Uzraksti" },
  step2Text: { group: "Kā pasūtīt", label: "2. solis: teksts", rows: 2, text: "Spied „Pasūtīt”, un WhatsApp atvērsies ar gatavu ziņu. Vienojamies par krāsām un termiņu." },
  step3Title: { group: "Kā pasūtīt", label: "3. solis: virsraksts", text: "Saņem" },
  step3Text: { group: "Kā pasūtīt", label: "3. solis: teksts", rows: 2, text: "Vienojamies par saņemšanu, un darbs ir tavs: gatavs dāvināšanai." },
  teaserTitle: { group: "Par mani", label: "Galvenajā lapā: virsraksts", text: "Viss sākās ar manām kāzām" },
  teaserText: { group: "Par mani", label: "Galvenajā lapā: īsais teksts", rows: 4, text: "Pirmos ziedus veidoju savām kāzām, pirmos satīna pušķīšus kolēģēm Sieviešu dienā. Kopš tā laika katrs darbs top nesteidzīgi, ar uzmanību pret detaļām un sirds siltumu." },
  aboutTitle: { group: "Par mani", label: "Lapas virsraksts", text: "Roku darbs ar mīlestību" },
  aboutIntro: { group: "Par mani", label: "Ievads", rows: 8, text: "Es veidoju satīna lentīšu ziedu pušķus ar lielu rūpību un mīlestību. Man patīk darboties ar rokām, radīt ko jaunu un ļaut idejām pārtapt skaistos, unikālos darbos. Katrs pušķis top nesteidzīgi, ar uzmanību pret detaļām un sirds siltumu.\n\nLaika gaitā esmu lēnām augusi un pilnveidojusies, izveidojot daudzveidīgu darbu galeriju. Tajā ikviens var smelties iedvesmu un atrast sev piemērotāko: gan dāvanai, gan īpašiem dzīves mirkļiem." },
  workshopCaption: { group: "Par mani", label: "Paraksts zem darbnīcas bildes", text: "Aizkulises: vieta, kur top pušķi un dekori." },
  storyTitle: { group: "Par mani", label: "Stāsta virsraksts", text: "Mans stāsts" },
  story: { group: "Par mani", label: "Stāsts", rows: 14, text: "Mans radošais ceļš ziedu un pušķu veidošanā sākās pavisam personiski: ar manām kāzām. Toreiz vēl nestrādāju ar satīna lentēm, bet gan ar krepapīru, un visas kāzu dekorācijas veidoju pati. Tajā brīdī sapratu, cik ļoti mani aizrauj radīšanas process un cik daudz prieka sniedz iespēja ar saviem darbiem radīt svētku sajūtu.\n\nAr ziedu veidošanu atkal sastapos Sieviešu dienā, strādājot kolektīvā, kurā esam tikai meitenes. Iedvesmojoties no video, kur no satīna lentēm tika veidotas skaistas rozes, nolēmu pamēģināt pati. Tā tapa mani pirmie satīna lentīšu pušķīši: katrai kolēģei kā neliela, sirsnīga dāvana.\n\nŠie pušķi kļuva par sākumu kam lielākam. Kolēģes iedvesmojās un arvien biežāk lūdza izveidot pušķus dāvanām. Ar katru darbu pilnveidoju savas prasmes, meklēju jaunus risinājumus un dizainus, un pamazām mana aizraušanās pārtapa par mazu, sirds darbu pilnu biznesu." },
  quote: { group: "Par mani", label: "Citāts", text: "Skaistas lietas rodas tad, ja tās veido no sirds." },
  offer: { group: "Par mani", label: "Ko es piedāvāju", rows: 5, hint: LIST, text: "Satīna lentīšu pušķi un ziedi\nDāvanas un dekori svētkiem un ikdienai\nIndividuāli pasūtījumi (krāsas, stils, budžets)\nDāvanu noformējums" },
  contactText: { group: "Par mani", label: "Teksts pie „Sazinies”", rows: 2, text: "Raksti, un kopā izdomāsim tieši tev piemērotu darbu." },
  productsText: { group: "Produkti un galerija", label: "Produktu lapas ievads", rows: 2, text: "Gatavi darbi, ko var paņemt uzreiz." },
  galleryText: { group: "Produkti un galerija", label: "Galerijas ievads", rows: 2, text: "Iepriekš veidoti darbi iedvesmai. Līdzīgu var izveidot arī tev. Atver kādu un spied „Pasūtīt līdzīgu”." },
  galleryNote: { group: "Produkti un galerija", label: "Piezīme pie katra galerijas darba", rows: 2, text: "Šis ir iepriekš veidots darbs iedvesmai. Varu izveidot līdzīgu, arī citās krāsās." },
  productPoints: { group: "Produkti un galerija", label: "Punkti pie katra produkta", rows: 4, hint: LIST, text: "Roku darbs, katrs ir unikāls\nKrāsas, stilu un budžetu var pielāgot\nDāvanu noformējums pēc vēlēšanās" },
  footerText: { group: "Lapas apakša", label: "Teksts zem logo", rows: 2, text: "Roku darbi, dāvanas un dekori, kas top Latvijā. Katrs darbs ir unikāls." },
  seller: { group: "Lapas apakša", label: "Pārdevēja informācija", rows: 4, hint: "Vārds, adrese, e-pasts, tālrunis. Būs redzama visiem katras lapas apakšā. Kamēr tukšs, nerādās.", text: "" },
} satisfies Record<string, Field>;

export const PHOTOS = {
  workshop: { label: "Darbnīcas bilde (galvenajā lapā un „Par mani”)", src: "/darbnica.jpeg" },
  portrait: { label: "Tava bilde („Par mani”)", src: "/zane.jpg" },
  share: { label: "Bilde, ko rāda, kad kādam nosūta veikala saiti (WhatsApp, Facebook)", src: "/darbnica.jpeg" },
};

export type TextKey = keyof typeof TEXTS;
export type PhotoKey = keyof typeof PHOTOS;
export type SiteContent = { hero: string[]; texts: Record<TextKey, string>; photos: Record<PhotoKey, string> };

export const TEXT_KEYS = Object.keys(TEXTS) as TextKey[];
export const PHOTO_KEYS = Object.keys(PHOTOS) as PhotoKey[];
export const field = (k: TextKey): Field => TEXTS[k];

// Main-page picks until the admin changes them
const DEFAULT_HERO = ["iBhpSYspYyWrGFsnWD5C", "9258owmOaWxGqLrdmf8d", "5ed4WVxsVNH4Dppuv7jF"];

// next/image only serves this bucket (next.config.ts); a photo from anywhere else would show as broken
const PHOTO_HOST = "https://firebasestorage.googleapis.com/v0/b/zanes-puskisi-web.firebasestorage.app/o/";

const map = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

/** Turn the raw site/content document (or nothing) into complete content. A blank text means "use the default". */
export function toContent(d: Record<string, unknown> | undefined): SiteContent {
  const texts = map(d?.texts);
  const photos = map(d?.photos);
  const text = (k: TextKey) => (typeof texts[k] === "string" && texts[k].trim() ? texts[k] : TEXTS[k].text);
  const photo = (k: PhotoKey) => (typeof photos[k] === "string" && photos[k].startsWith(PHOTO_HOST) ? photos[k] : PHOTOS[k].src);
  return {
    hero: Array.isArray(d?.hero) ? d.hero.filter((x): x is string => typeof x === "string") : DEFAULT_HERO,
    texts: Object.fromEntries(TEXT_KEYS.map((k) => [k, text(k)])) as SiteContent["texts"],
    photos: Object.fromEntries(PHOTO_KEYS.map((k) => [k, photo(k)])) as SiteContent["photos"],
  };
}

/** Link-preview photo: follows the workshop photo until it gets its own. */
export const sharePhoto = (photos: SiteContent["photos"]) => (photos.share === PHOTOS.share.src ? photos.workshop : photos.share);

/** The 3 main-page products. A pick that was deleted or has no photo is filled in with the newest other work. */
export function heroProducts(products: Product[], ids: string[]): Product[] {
  const withPhoto = products.filter((p) => p.images[0]);
  const picked = ids.map((id) => withPhoto.find((p) => p.id === id)).filter((p): p is Product => !!p);
  const rest = [...withPhoto.filter((p) => !p.available), ...withPhoto.filter((p) => p.available)];
  return [...new Set([...picked, ...rest])].slice(0, 3);
}

/** Put `id` in the place of `target`; if it is already one of the picks, the two swap places. */
export const replaceHero = (hero: string[], target: string, id: string) =>
  hero.map((h) => (h === target ? id : h === id ? target : h));

export const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
