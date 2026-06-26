import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listPostSlugs, loadPost, type PostContent } from "../../../lib/content";

export function generateStaticParams() {
  return listPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  try {
    const data = loadPost(slug);
    return {
      title: data.seo.title,
      description: data.seo.description,
      alternates: { canonical: data.seo.canonical },
    };
  } catch {
    return { title: "Blog | Orca Intelligence Inc" };
  }
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let data: PostContent;
  try {
    data = loadPost(slug);
  } catch {
    return notFound();
  }

  return (
    <main className="w-full py-16 sm:py-20">
      <article className="mx-auto max-w-3xl px-6">
        <Link href="/blog" className="text-sm text-foreground/60 hover:text-foreground underline underline-offset-4">
          ← Back to blog
        </Link>

        <header className="mt-6">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">{data.title}</h1>
          <p className="mt-3 text-sm text-foreground/60">
            {data.author}
            {data.date ? ` · ${formatDate(data.date)}` : ""}
          </p>
        </header>

        {data.image ? (
          <div className="relative mt-6 h-56 sm:h-72 w-full overflow-hidden rounded-xl border border-foreground/10">
            <Image src={data.image} alt="" fill className="object-cover" />
          </div>
        ) : null}

        <div className="mt-8 space-y-5">
          {data.paragraphs.map((p, i) => (
            <p key={i} className="text-foreground/80 leading-relaxed">
              {p}
            </p>
          ))}
        </div>

        <div className="mt-10 border-t border-foreground/10 pt-6">
          <Link href="/contact" className="text-sm text-foreground/80 hover:text-foreground underline underline-offset-4">
            See how much you&apos;re overpaying →
          </Link>
        </div>
      </article>
    </main>
  );
}
