'use client';

import { useState, FormEvent } from 'react';
import { toast } from 'sonner';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success('Thank you for subscribing! Check your inbox for updates.');
    setEmail('');
  };

  return (
    <section
      className="w-full bg-nvc-blue py-14 px-4 text-white"
      aria-labelledby="newsletter-heading"
    >
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/15 mb-4">
          <Mail className="w-6 h-6 text-white" />
        </div>
        <h2
          id="newsletter-heading"
          className="font-manrope font-bold text-2xl md:text-4xl text-white mb-2"
        >
          Stay Connected. Stay Ahead.
        </h2>
        <p className="font-inter text-white/85 text-sm md:text-base mb-8">
          Subscribe for exclusive deals, new arrivals, and lighting tips.
        </p>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            aria-label="Email address"
            className="flex-1 h-12 rounded-lg px-4 text-nvc-navy bg-white placeholder:text-gray-400 font-inter text-sm focus:outline-none focus:ring-2 focus:ring-nvc-gold"
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 px-8 bg-white text-nvc-blue hover:bg-white/90 font-inter font-semibold rounded-lg"
          >
            Subscribe
          </Button>
        </form>
      </div>
    </section>
  );
}
