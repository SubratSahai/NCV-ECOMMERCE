'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/product/ProductCard';
import { useFeaturedProducts } from '@/lib/queries/products';

const TABS = [
  { key: 'best_sellers', label: 'Best Sellers', href: '/c/led-lighting?sort=best_sellers' },
  { key: 'new_arrivals', label: 'New Arrivals', href: '/c/led-lighting?sort=newest' },
  { key: 'featured', label: 'Featured', href: '/c/led-lighting?featured=true' },
  { key: 'trending', label: 'Trending', href: '/c/led-lighting?trending=true' },
  { key: 'special_offers', label: 'Special Offers', href: '/c/led-lighting?offers=true' },
] as const;

function ProductTabGrid({ tabKey, viewAllHref }: { tabKey: string; viewAllHref: string }) {
  const { data: products, isLoading, isError } = useFeaturedProducts(tabKey);

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="rounded-xl border border-gray-100 bg-white p-4 space-y-3">
            <Skeleton className="w-full aspect-square rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-9 w-full rounded-md" />
          </div>
        ))}
      </div>
    );
  }

  const list = Array.isArray(products) ? products.slice(0, 8) : [];

  if (isError || list.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-200 bg-nvc-grey/50 py-12 text-center">
        <p className="text-sm text-gray-500 font-inter mb-4">
          Products for this collection are currently being updated.
        </p>
        <Button asChild variant="outline">
          <Link href={viewAllHref}>Browse All Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {list.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <div className="flex justify-center">
        <Button asChild variant="outline" size="lg" className="border-nvc-blue text-nvc-blue hover:bg-nvc-blue hover:text-white">
          <Link href={viewAllHref} className="inline-flex items-center gap-1.5">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function FeaturedProducts() {
  const [activeTab, setActiveTab] = useState<string>(TABS[0].key);

  return (
    <section className="py-14 px-4 bg-nvc-grey" aria-labelledby="featured-products-heading">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2
              id="featured-products-heading"
              className="font-manrope font-bold text-2xl md:text-3xl text-nvc-navy"
            >
              Featured Products
            </h2>
            <p className="font-inter text-sm text-gray-600 mt-1">
              Explore top-performing lighting &amp; electrical solutions engineered for reliability.
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start overflow-x-auto bg-white border border-gray-200 p-1.5 rounded-xl mb-8 h-auto flex-nowrap">
            {TABS.map((tab) => (
              <TabsTrigger
                key={tab.key}
                value={tab.key}
                className="font-inter text-sm px-4 py-2 rounded-lg data-[state=active]:bg-nvc-navy data-[state=active]:text-white"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {TABS.map((tab) => (
            <TabsContent key={tab.key} value={tab.key} className="mt-0">
              <ProductTabGrid tabKey={tab.key} viewAllHref={tab.href} />
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
