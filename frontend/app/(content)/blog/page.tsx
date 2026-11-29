'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'

const posts = [
  {
    slug: 'top-10-led-lighting-tips-for-offices',
    title: 'Top 10 LED Lighting Tips for Modern Offices',
    category: 'Lighting Tips',
    readTime: 5,
    date: '15 Nov 2024',
    excerpt: 'Improve workplace productivity and cut energy bills by up to 60% with proper colour temperature and glare control.',
  },
  {
    slug: 'understanding-energy-star-ratings',
    title: 'Understanding Energy Meter Accuracy & Star Ratings',
    category: 'Education',
    readTime: 3,
    date: '08 Nov 2024',
    excerpt: 'A practical guide to Class 1.0 and Class 0.5s energy meters for commercial and industrial sub-metering.',
  },
  {
    slug: 'lucasta-powering-indias-infrastructure',
    title: 'LUCASTA: Powering India’s Industrial Infrastructure',
    category: 'Brand Story',
    readTime: 7,
    date: '01 Nov 2024',
    excerpt: 'How IP65/IP66 flood lights and high-bay luminaires from LUCASTA withstand harsh Indian industrial environments.',
  },
]

const categories = ['All', 'Lighting Tips', 'Education', 'Brand Story']

export default function BlogListingPage() {
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState('All')

  const filtered = posts.filter((p) => {
    const matchCat = activeCat === 'All' || p.category === activeCat
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div className="bg-nvc-grey min-h-screen py-10">
      <div className="container mx-auto px-4 max-w-5xl">
        <h1 className="text-3xl font-manrope font-bold text-nvc-navy mb-2">NVC Knowledge Hub &amp; Blog</h1>
        <p className="text-gray-600 text-sm mb-6">
          Insights on LED lighting design, energy metering, and industrial electrical standards.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center mb-8">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCat(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  activeCat === cat
                    ? 'bg-nvc-navy text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <Input
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="h-40 bg-gradient-to-br from-nvc-navy to-nvc-blue p-4 flex items-end">
                <span className="px-2.5 py-1 bg-nvc-gold text-nvc-navy text-xs font-semibold rounded-full">
                  {post.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="font-manrope font-bold text-lg text-nvc-navy mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-gray-600 line-clamp-3">{post.excerpt}</p>
                </div>
                <div className="text-xs text-gray-400 mt-4 flex justify-between">
                  <span>{post.date}</span>
                  <span>{post.readTime} min read</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
