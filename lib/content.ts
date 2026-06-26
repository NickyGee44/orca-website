import fs from "fs";
import path from "path";

export type Seo = { title: string; description: string; canonical?: string };
export type HeroCta = { label: string; href: string };
export type Hero = { title: string; subtitle: string; primaryCta?: HeroCta; secondaryCta?: HeroCta };
export type HomeContent = { seo: Seo; hero: Hero; aboutTeaser?: { title?: string; subtitle?: string; body?: string; cta?: { label?: string; href?: string } }; testimonial?: { title: string; quote: string; cite: string } };
export type BlogPost = { title: string; blurb: string; image: string; href: string; author?: string; date?: string };
export type BlogContent = { seo: Seo; posts: BlogPost[] };
export type PostContent = { seo: Seo; title: string; date: string; author: string; blurb: string; image: string; paragraphs: string[] };
export type FAQItem = { q: string; a: string };
export type FAQContent = { seo: Seo; items: FAQItem[] };
export type ContactContent = { seo: Seo; heading: string; blurb?: string };

export function readJson<T = unknown>(p: string): T {
  // Resolve relative to the Next app root (web/)
  const file = path.join(process.cwd(), p.replace(/^\/?/, ""));
  const raw = fs.readFileSync(file, "utf-8");
  return JSON.parse(raw) as T;
}

export function loadPage<T = unknown>(slug: string): T {
  return readJson<T>(`content/pages/${slug}.json`);
}

// Blog article store: one JSON per post under content/posts/.
export function listPostSlugs(): string[] {
  try {
    const dir = path.join(process.cwd(), "content/posts");
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => f.replace(/\.json$/, ""));
  } catch {
    return [];
  }
}

export function loadPost(slug: string): PostContent {
  return readJson<PostContent>(`content/posts/${slug}.json`);
}

export function listPosts(): PostContent[] {
  return listPostSlugs()
    .map((slug) => {
      try {
        return loadPost(slug);
      } catch {
        return null;
      }
    })
    .filter((p): p is PostContent => p !== null)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
}

export function seoMetadataFrom(slug: string): Seo | null {
  try {
    const data = loadPage<{ seo?: Seo }>(slug);
    return data?.seo ?? null;
  } catch {
    return null;
  }
}


