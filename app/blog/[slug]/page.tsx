import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Calendar, Eye } from "lucide-react";
import { getPost, getPosts, repo } from "@/lib/server/repo";
import { ShareButton } from "@/components/ui/Actions";
import NewsletterForm from "@/components/ui/NewsletterForm";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPost((await params).slug);
  return p ? { title: p.title, description: p.excerpt, openGraph: { images: [p.image] } } : { title: "Article introuvable" };
}

/** Rendu Markdown minimal : titres ##, paragraphes, **gras**. */
function renderMarkdown(md: string) {
  return md.split(/\n{2,}/).map((block, i) => {
    const lines = block.split("\n");
    const out: React.ReactNode[] = [];
    lines.forEach((line, j) => {
      const parts = line.replace(/^##\s+/, "").split(/(\*\*[^*]+\*\*)/g).map((seg, k) =>
        seg.startsWith("**") ? <strong key={k} className="text-moroccan-800">{seg.slice(2, -2)}</strong> : seg);
      if (line.startsWith("## ")) out.push(<h2 key={j} className="text-2xl font-bold text-moroccan-black mt-8 mb-3" style={{ fontFamily: "var(--font-display)" }}>{parts}</h2>);
      else out.push(<p key={j} className="text-moroccan-700 leading-relaxed text-[17px] mb-2">{parts}</p>);
    });
    return <div key={i}>{out}</div>;
  });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post || post.status !== "publié") notFound();
  repo.posts().update(post.id, { views: (post.views ?? 0) + 1 });
  const related = getPosts().filter((p) => p.id !== post.id && (p.category === post.category || p.tags?.some((t) => post.tags?.includes(t)))).slice(0, 3);

  return (
    <article className="min-h-screen bg-cream pt-16">
      <div className="relative h-[52vh] min-h-[340px] overflow-hidden">
        <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(28,5,5,.92), rgba(28,5,5,.2))" }} />
        <div className="absolute inset-x-0 bottom-0 max-w-3xl mx-auto px-4 pb-10">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-white/75 text-sm mb-4 hover:text-white"><ArrowLeft size={14} /> Tous les articles</Link>
          <span className="block w-fit px-3 py-1 rounded-full text-xs font-bold mb-3" style={{ background: "#C9A227", color: "#1C0505" }}>{post.category}</span>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight" style={{ fontFamily: "var(--font-display)" }}>{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-white/75 text-sm mt-4">
            <span>Par <b className="text-white">{post.author}</b></span>
            <span className="flex items-center gap-1"><Calendar size={13} /> {new Date(`${post.publishedAt}T12:00:00`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</span>
            <span className="flex items-center gap-1"><Clock size={13} /> {post.readTime}</span>
            <span className="flex items-center gap-1"><Eye size={13} /> {(post.views + 1).toLocaleString("fr-FR")} lectures</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">
        <p className="text-xl text-moroccan-800 leading-relaxed font-medium mb-8 border-l-4 pl-5" style={{ borderColor: "#C9A227" }}>{post.excerpt}</p>
        <div>{renderMarkdown(post.content)}</div>
        <div className="flex flex-wrap items-center gap-2 mt-10 pt-6 border-t border-moroccan-200">
          {post.tags?.map((t) => <span key={t} className="px-3 py-1 rounded-full bg-moroccan-100 text-moroccan-600 text-xs">#{t}</span>)}
          <ShareButton title={post.title} label className="ml-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-moroccan-200 text-sm text-moroccan-700 hover:text-primary" />
        </div>
        <div className="mt-10 rounded-3xl p-6 text-white" style={{ background: "linear-gradient(135deg,#1C0505,#3A0D0D)" }}>
          <h3 className="text-xl font-bold mb-1" style={{ fontFamily: "var(--font-display)" }}>Recevez nos meilleurs guides</h3>
          <p className="text-white/70 text-sm mb-4">Un email par mois, des idées de voyage et des offres réservées aux abonnés.</p>
          <NewsletterForm source="blog" dark />
        </div>
      </div>

      {related.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <h2 className="text-2xl font-bold text-moroccan-black mb-6" style={{ fontFamily: "var(--font-display)" }}>À lire aussi</h2>
          <div className="grid sm:grid-cols-3 gap-5">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="card-hover bg-white rounded-2xl overflow-hidden border border-moroccan-200">
                <img src={r.image} alt={r.title} className="w-full h-40 object-cover" />
                <div className="p-4">
                  <span className="text-xs text-primary font-semibold">{r.category}</span>
                  <h3 className="font-bold text-moroccan-800 line-clamp-2 mt-1">{r.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  );
}
