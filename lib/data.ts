import { cacheLife, cacheTag } from "next/cache";
import { getFirestore, collection, doc, getDoc, getDocs } from "firebase/firestore/lite";
import { app } from "@/lib/firebase";
import { byNewest, toProduct, type Product } from "@/lib/catalog";
import { toContent, type SiteContent } from "@/lib/content";

// Products are public (firestore.rules), so the server reads them with the web SDK, no service account needed.
// The admin clears the "products" tag on every save (app/admin/actions.ts). The cache lives in the server's memory
// (apphosting.yaml keeps one instance). After a restart the server only has the pages from the last deploy: the short
// `expire` makes it re-read Firestore before answering, so nobody sees old picks or prices.
// shortcut: loads the whole catalogue in one read (~50 docs); add queries/pagination past ~1000 products.
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("products");
  const snap = await getDocs(collection(getFirestore(app), "products"));
  return snap.docs.map((d) => toProduct(d.id, d.data())).sort(byNewest);
}

/** Admin-edited texts, photos and main-page picks. Shares the "products" tag, so any admin save refreshes both. */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 600 });
  cacheTag("products");
  return toContent((await getDoc(doc(getFirestore(app), "site", "content"))).data());
}

export async function getProduct(id: string): Promise<Product | null> {
  return (await getProducts()).find((p) => p.id === id) ?? null;
}
