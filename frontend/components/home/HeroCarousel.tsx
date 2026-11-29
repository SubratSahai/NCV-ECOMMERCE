'use client';

import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

const slides = [
  {
    heading: 'Powering Progress. Illuminating Possibilities.',
    subtext:
      'Discover innovative electrical and lighting solutions for homes, businesses, and industries.',
  },
  {
    heading: 'Brighter Spaces. Smarter Living.',
    subtext:
      'Experience energy-efficient lighting solutions that transform your living and working spaces.',
  },
  {
    heading: 'Precision in Every Unit.',
    subtext:
      'Discover reliable energy metering solutions engineered for accuracy and long-term performance.',
  },
  {
    heading: 'Built for Performance. Designed to Last.',
    subtext:
      'Explore powerful lighting solutions built to withstand demanding environments and heavy usage.',
  },
  {
    heading: 'Big Projects. Better Solutions.',
    subtext:
      'Get customised electrical and lighting solutions tailored to the scale and scope of your project.',
  },
];

export default function HeroCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [
    Autoplay({ delay: 6000, stopOnInteraction: false }),
  ]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi]
  );

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    onSelect();
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  return (
    <section className="relative w-full overflow-hidden" aria-label="Hero carousel">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide, i) => (
            <div
              key={i}
              className="relative flex-[0_0_100%] min-w-0"
              style={{ background: 'linear-gradient(135deg, #0B1F3A 0%, #132b52 60%, #0d2440 100%)' }}
            >
              <div className="flex flex-col items-center justify-center min-h-[520px] md:min-h-[640px] px-6 py-20 text-center mx-auto max-w-5xl">
                <h1
                  className="font-bold text-4xl md:text-6xl text-white leading-tight mb-6"
                  style={{ fontFamily: 'var(--font-manrope)' }}
                >
                  {slide.heading}
                </h1>
                <p className="text-white/70 text-lg md:text-xl max-w-2xl mb-10" style={{ fontFamily: 'var(--font-inter)' }}>
                  {slide.subtext}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href="/c/led-lighting"
                    className="inline-flex items-center justify-center rounded-lg px-8 py-3 font-semibold text-white transition-all hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2"
                    style={{ backgroundColor: '#2563EB', fontFamily: 'var(--font-inter)' }}
                  >
                    Shop Now
                  </Link>
                  <Link
                    href="/business/request-a-quote"
                    className="inline-flex items-center justify-center rounded-lg px-8 py-3 font-semibold transition-all hover:bg-yellow-400/10 focus:outline-none focus:ring-2 focus:ring-offset-2"
                    style={{
                      border: '2px solid #D4AF37',
                      color: '#D4AF37',
                      fontFamily: 'var(--font-inter)',
                    }}
                  >
                    Get a Quote
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Prev Arrow */}
      <button
        onClick={scrollPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {/* Next Arrow */}
      <button
        onClick={scrollNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
        aria-label="Next slide"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      {/* Dot nav */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={cn(
              'w-2.5 h-2.5 rounded-full transition-all',
              i === selectedIndex ? 'bg-white scale-125' : 'bg-white/40'
            )}
          />
        ))}
      </div>
    </section>
  );
}
