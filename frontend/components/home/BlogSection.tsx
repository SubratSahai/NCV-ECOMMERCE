import Link from 'next/link';
import { ArrowRight, Clock } from 'lucide-react';

const posts = [
  {
    slug: 'top-10-led-lighting-tips-for-offices',
    title: 'Top 10 LED Lighting Tips for Offices',
    category: 'Lighting Tips',
    readTime: '5 min read',
    date: 'Nov 12, 2026',
    excerpt:
      'Optimize workplace productivity and reduce energy overhead with practical colour temperature and lumen placement strategies.',
    gradient: 'from-nvc-navy via-blue-900 to-nvc-blue',
  },
  {
    slug: 'understanding-energy-star-ratings',
    title: 'Understanding Energy Star Ratings',
    category: 'Education',
    readTime: '3 min read',
    date: 'Nov 04, 2026',
    excerpt:
      'Learn how efficiency ratings translate into long-term power savings for commercial buildings and residential complexes.',
    gradient: 'from-slate-800 via-nvc-navy to-teal-700',
  },
  {
    slug: 'lucasta-powering-indias-infrastructure',
    title: "LUCASTA: Powering India's Infrastructure",
    category: 'Brand Story',
    readTime: '7 min read',
    date: 'Oct 28, 2026',
    excerpt:
      'Inside NVC’s journey since 2013 building high-durability LED luminaires for highways, factories, and modern cities.',
    gradient: 'from-nvc-navy via-amber-900/80 to-nvc-gold/70',
  },
];

export default function BlogSection() {
  return (
    <section className="py-16 px-4 bg-white" aria-labelledby="blog-heading">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2
              id="blog-heading"
              className="font-manrope font-bold text-2xl md:text-3xl text-nvc-navy"
            >
              Latest from Our Blog
            </h2>
            <p className="font-inter text-sm text-gray-600 mt-1">
              Insights, guides, and stories from the world of electrical &amp; LED engineering.
            </p>
          </div>
          <Link
            href="/blog"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-nvc-blue hover:underline font-inter"
          >
            All Articles <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group rounded-2xl border border-gray-100 bg-white overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 flex flex-col"
            >
              {/* Gradient image placeholder */}
              <div
                className={`h-48 w-full bg-gradient-to-br ${post.gradient} relative p-4 flex items-end`}
              >
                <span className="inline-block rounded-full bg-white/90 text-nvc-navy px-3 py-1 text-xs font-semibold font-inter">
                  {post.category}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 font-inter mb-2">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {post.readTime}
                    </span>
                  </div>
                  <h3 className="font-manrope font-bold text-lg text-nvc-navy group-hover:text-nvc-blue transition-colors mb-2">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="font-inter text-sm text-gray-600 leading-relaxed mb-4">
                    {post.excerpt}
                  </p>
                </div>

                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-nvc-blue hover:underline font-inter"
                >
                  Read More <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
