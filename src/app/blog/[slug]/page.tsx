import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import blogs from "@/data/blogs.json";
import { decodeSlug, encodeSlug } from "@/lib/slugs";
import { zhDate } from "@/lib/dates";

interface BlogData {
  slug: string;
  title: string;
  metaDescription: string;
  subtitle: string;
  date: string;
  keywords: string[];
  cover: string;
  readMinutes: number;
  faq: { q: string; a: string }[];
  contentHtml: string;
}

const blogsData = blogs as BlogData[];

/**
 * 相關文章: the 3 posts that share the most distinctive Chinese wording
 * (IDF-weighted bigram cosine on title + subtitle + meta description), so
 * every post links to topical neighbours instead of the same 3 newest posts.
 */
const bigramsOf = (b: BlogData) => {
  const text = `${b.title}${b.subtitle}${b.metaDescription}`.replace(/[^\u4e00-\u9fff]/g, "");
  const grams = new Set<string>();
  for (let i = 0; i < text.length - 1; i++) grams.add(text.slice(i, i + 2));
  return grams;
};
const postGrams = new Map(blogsData.map((b) => [b.slug, bigramsOf(b)]));
const docFreq = new Map<string, number>();
for (const grams of postGrams.values())
  for (const g of grams) docFreq.set(g, (docFreq.get(g) ?? 0) + 1);
const weight = (g: string) => Math.log(blogsData.length / (docFreq.get(g) ?? 1)) ** 2;
const postNorm = new Map(
  [...postGrams].map(([slug, grams]) => [
    slug,
    Math.sqrt([...grams].reduce((sum, g) => sum + weight(g), 0)) || 1,
  ])
);

function relatedPosts(blog: BlogData, count = 3): BlogData[] {
  const mine = postGrams.get(blog.slug) ?? new Set<string>();
  const myNorm = postNorm.get(blog.slug) ?? 1;
  return blogsData
    .filter((b) => b.slug !== blog.slug)
    .map((b) => {
      let dot = 0;
      for (const g of postGrams.get(b.slug) ?? []) if (mine.has(g)) dot += weight(g);
      return { b, score: dot / ((postNorm.get(b.slug) ?? 1) * myNorm) };
    })
    .sort((x, y) => y.score - x.score || y.b.date.localeCompare(x.b.date))
    .slice(0, count)
    .map((x) => x.b);
}

/**
 * Blog content is injected via dangerouslySetInnerHTML. Content created
 * outside this repo occasionally ships HTML-entity-escaped anchors
 * (e.g. &lt;a href="..."&gt;), which would render as visible "<a ...>"
 * text instead of links. Decode the common entities once at render time.
 * (&amp; is decoded last so &amp;lt;-style text isn't double-decoded.)
 */
function decodeHtmlEntities(html: string): string {
  return html
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * The same externally-authored content also ships inline Markdown — links
 * like [香港天文台](https://www.hko.gov.hk/) and *emphasis* around
 * disclaimers — which would render as literal "[text](url)" and visible
 * asterisks. The content is HTML, so convert just these inline forms rather
 * than parsing the whole string as Markdown. Link targets are restricted to
 * http(s) so a javascript: URL can't be smuggled in. Links to this site's own
 * articles open in the same tab (Back returns to the article, and the lead-
 * source tag in sessionStorage survives); other sites open in a new tab.
 */
function renderInlineMarkdown(html: string): string {
  return html
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      (_m: string, text: string, url: string) => {
        const own = url.match(/^https?:\/\/(?:www\.)?tarotinft\.net(\/[^\s]*)?$/);
        return own
          ? `<a href="${own[1] ?? "/"}">${text}</a>`
          : `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`;
      }
    )
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>");
}

/**
 * Final touches on the article HTML (server-side, so no hydration mismatch):
 * - every table goes in a sideways scroller (.table-scroll in globals.css), so
 *   4–6 column tables stay readable on phones;
 * - the plain-text "WhatsApp 4647 6921" call to action in newer posts becomes
 *   the same wa.me link as everywhere else, so the ref tag and GTM's WhatsApp
 *   trigger apply. Whole links and tags are matched first and kept as they are,
 *   so the phrase is never linked inside an existing link or an attribute.
 */
function prepareContent(html: string): string {
  return html
    .replace(/<table\b[^>]*>/g, '<div class="table-scroll">$&')
    .replace(/<\/table\s*>/g, "$&</div>")
    .replace(
      /(<a\b[\s\S]*?<\/a>|<[^>]*>)|WhatsApp 4647 6921/g,
      (_m: string, skip?: string) =>
        skip ?? '<a href="https://wa.me/85246476921" target="_blank" rel="noopener noreferrer">WhatsApp 4647 6921</a>'
    );
}

/**
 * FAQ questions and answers are rendered as plain text (in the visible
 * accordion and in the FAQPage JSON-LD), so strip the same Markdown emphasis
 * markers instead of turning them into tags.
 */
function stripInlineMarkdown(text: string): string {
  return text.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "$1");
}

export function generateStaticParams() {
  return blogsData.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const blog = blogsData.find((b) => b.slug === decodeSlug(slug));
  if (!blog) return {};
  const url = `https://www.tarotinft.net/blog/${encodeSlug(blog.slug)}`;
  return {
    title: `${blog.title} - Tarot INFT 奇門遁甲`,
    description: blog.metaDescription,
    keywords: blog.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: blog.title,
      description: blog.metaDescription,
      type: "article",
      url,
      siteName: "Tarot INFT 奇門遁甲",
      images: [{ url: `https://www.tarotinft.net${blog.cover}`, width: 1200, height: 630 }],
      publishedTime: blog.date,
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.metaDescription,
      images: [`https://www.tarotinft.net${blog.cover}`],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = blogsData.find((b) => b.slug === decodeSlug(slug));
  if (!blog) notFound();

  const postUrl = `https://www.tarotinft.net/blog/${encodeSlug(blog.slug)}`;
  const related = relatedPosts(blog);
  // The 【…】 topic label the H1 drops, e.g. 富貴竹 — shown as the eyebrow
  const kicker = blog.title.match(/^【([^】]*)】/)?.[1];

  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.metaDescription,
    datePublished: blog.date,
    dateModified: blog.date,
    author: { "@type": "Organization", name: "Tarot INFT 奇門遁甲" },
    publisher: { "@type": "Organization", name: "Tarot INFT 奇門遁甲" },
    image: `https://www.tarotinft.net${blog.cover}`,
    mainEntityOfPage: postUrl,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "首頁", item: "https://www.tarotinft.net/" },
      { "@type": "ListItem", position: 2, name: "博客", item: "https://www.tarotinft.net/blog" },
      {
        "@type": "ListItem",
        position: 3,
        name: blog.title.replace(/【[^】]*】/, ""),
        item: postUrl,
      },
    ],
  };

  const faqJsonLd =
    blog.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: blog.faq.map((f) => ({
            "@type": "Question",
            name: stripInlineMarkdown(f.q),
            acceptedAnswer: { "@type": "Answer", text: stripInlineMarkdown(f.a) },
          })),
        }
      : null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen overflow-hidden" style={{ backgroundColor: "#08080C" }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(blogPostingJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        {faqJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
          />
        )}

        <article className="mx-auto max-w-3xl px-4 pt-28 pb-16 sm:px-6">
          {/* Breadcrumb */}
          <nav aria-label="頁面路徑" className="mb-6 flex items-center gap-2 text-xs" style={{ color: "#8B8B96" }}>
            <Link href="/" className="hover:text-[#E8D48B]">首頁</Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="hover:text-[#E8D48B]">博客</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" style={{ color: "#A1A1AA" }}>本文</span>
          </nav>

          {/* Header */}
          <header className="mb-8">
            {kicker && (
              <p className="mb-3 text-xs tracking-[0.2em]" style={{ color: "#C9A84C" }}>
                {kicker}
              </p>
            )}
            <h1
              className="font-serif text-2xl leading-snug text-balance sm:text-3xl lg:text-4xl"
              style={{
                background:
                  "linear-gradient(135deg, #E8D48B 0%, #C9A84C 50%, #8B7332 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              {blog.title.replace(/【[^】]*】/, "")}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs" style={{ color: "#8B8B96" }}>
              <time dateTime={blog.date}>{zhDate(blog.date)}</time>
              <span>·</span>
              <span>{blog.readMinutes} 分鐘閱讀</span>
              <span>·</span>
              <span>Tarot INFT 奇門遁甲</span>
            </div>
          </header>

          {/* Cover */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={blog.cover}
            alt={blog.title}
            width={1200}
            height={630}
            fetchPriority="high"
            className="mb-10 h-auto w-full rounded-2xl"
            style={{ border: "1px solid rgba(201, 168, 76, 0.25)" }}
          />

          {/* Content */}
          <div
            className="blog-content"
            dangerouslySetInnerHTML={{
              __html: prepareContent(renderInlineMarkdown(decodeHtmlEntities(blog.contentHtml))),
            }}
          />

          {/* FAQ section (visible + FAQPage schema) */}
          {blog.faq.length > 0 && (
            <section className="mt-12">
              <h2
                className="font-serif mb-6 text-xl"
                style={{
                  background:
                    "linear-gradient(135deg, #E8D48B 0%, #C9A84C 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                常見問題
              </h2>
              <div className="space-y-3">
                {blog.faq.map((f, i) => (
                  <details
                    key={i}
                    className="rounded-xl p-4"
                    style={{ backgroundColor: "#131320", border: "1px solid #1F1F2E" }}
                  >
                    <summary
                      className="cursor-pointer font-serif text-base"
                      style={{ color: "#E8D48B" }}
                    >
                      {stripInlineMarkdown(f.q)}
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed" style={{ color: "#A1A1AA" }}>
                      {stripInlineMarkdown(f.a)}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* CTA banner */}
          <div
            className="mt-14 rounded-2xl px-5 py-8 text-center sm:p-8"
            style={{
              backgroundColor: "rgba(19, 19, 32, 0.7)",
              border: "1px solid rgba(201, 168, 76, 0.3)",
            }}
          >
            <p className="font-serif text-xl" style={{ color: "#F5F5F7" }}>
              想知你嘅問題答案？
            </p>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: "#A1A1AA" }}>
              一對一私密諮詢，唔使八字。網上評測 $1,388 起，7 天內免費跟進一次。
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://wa.me/85246476921"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                WhatsApp 4647 6921 立即預約
              </a>
              <Link href="/#pricing" className="btn-secondary">
                查看服務方案
              </Link>
            </div>
            <p className="mt-4 text-xs" style={{ color: "#8B8B96" }}>
              本文內容僅供參考，不構成醫療、法律或投資建議。結果因人而異。
            </p>
          </div>

          {/* Related posts */}
          {related.length > 0 && (
            <section className="mt-14">
              <h2
                className="font-serif mb-6 text-xl"
                style={{
                  background:
                    "linear-gradient(135deg, #E8D48B 0%, #C9A84C 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                相關文章
              </h2>
              <div className="grid gap-5 sm:grid-cols-3">
                {related.map((b) => (
                  <Link
                    key={b.slug}
                    href={`/blog/${encodeSlug(b.slug)}`}
                    className="group overflow-hidden rounded-xl transition-all duration-300 hover:-translate-y-1"
                    style={{ backgroundColor: "#131320", border: "1px solid #1F1F2E" }}
                  >
                    <div className="aspect-[1200/630] w-full overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.cover}
                        alt=""
                        width={1200}
                        height={630}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <p className="p-3 font-serif text-sm leading-snug text-balance group-hover:text-[#E8D48B]" style={{ color: "#F5F5F7" }}>
                      {b.title.replace(/【[^】]*】/, "")}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="mt-10 text-center">
            <Link href="/blog" className="text-sm hover:text-[#E8D48B]" style={{ color: "#A1A1AA" }}>
              ← 返回全部文章
            </Link>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
