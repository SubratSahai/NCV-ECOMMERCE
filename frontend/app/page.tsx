import type { Metadata } from 'next';
import HeroCarousel from '@/components/home/HeroCarousel';
import OffersCarousel from '@/components/home/OffersCarousel';
import TrustStrip from '@/components/home/TrustStrip';
import CategoryGrid from '@/components/home/CategoryGrid';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import ApplicationGrid from '@/components/home/ApplicationGrid';
import BrandBanner from '@/components/home/BrandBanner';
import B2BSection from '@/components/home/B2BSection';
import AboutSection from '@/components/home/AboutSection';
import BlogSection from '@/components/home/BlogSection';
import NewsletterSection from '@/components/home/NewsletterSection';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'NVC Electrical & Lighting Solutions | Home',
    description:
      'Discover innovative electrical and LED lighting solutions from NVC & LUCASTA. Shop indoor, outdoor, industrial lighting, energy meters, and B2B bulk orders.',
  };
}

export default function HomePage() {
  return (
    <div className="flex flex-col w-full">
      <OffersCarousel />
      <TrustStrip />
      <HeroCarousel />
      <CategoryGrid />
      <FeaturedProducts />
      <ApplicationGrid />
      <BrandBanner />
      <B2BSection />
      <AboutSection />
      <BlogSection />
      <NewsletterSection />
    </div>
  );
}
