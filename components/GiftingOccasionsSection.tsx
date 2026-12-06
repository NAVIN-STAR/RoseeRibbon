"use client";

import React, { useState } from "react";
import { ChevronDown, Gift, Heart, Flame, Flower2, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CategoryId } from "@/types/product";
import { SEO_FAQS } from "@/lib/seo";

const GIFT_GUIDES: {
  title: string;
  eyebrow: string;
  description: string;
  category: CategoryId;
  icon: React.ReactNode;
}[] = [
  {
    eyebrow: "Birthday Gift",
    title: "Birthday Gifts & Keepsake Boxes",
    description:
      "Thoughtful birthday gifts pairing scented botanical soy candles, pastel crochet tulip bouquets, and custom ribbon-wrapped gift hampers.",
    category: "hampers",
    icon: <Gift className="w-4 h-4 text-[#4A121A]" />,
  },
  {
    eyebrow: "Valentine Gift",
    title: "Valentine's & Romantic Bouquets",
    description:
      "Everlasting crimson crochet rose bouquets, sculpted peony soy candles, and Love Beneath heart gel candles made to outlast fresh flowers.",
    category: "crochet-bouquets",
    icon: <Heart className="w-4 h-4 text-[#4A121A]" />,
  },
  {
    eyebrow: "Soy Candles",
    title: "Pure Botanical Soy Wax Candles",
    description:
      "Hand-poured soy candles including sculpted peonies, brass lotus urlis, iced matcha latte tumblers, and daisy favors with clean cotton wicks.",
    category: "candles",
    icon: <Flame className="w-4 h-4 text-[#4A121A]" />,
  },
  {
    eyebrow: "Crochet Flowers",
    title: "Everlasting Crochet Flower Stems",
    description:
      "Single stems and wrapped bouquets crocheted petal by petal from soft combed milk cotton—ideal for desk styling, anniversaries, and gifting.",
    category: "crochet-flowers",
    icon: <Flower2 className="w-4 h-4 text-[#4A121A]" />,
  },
];

export function GiftingOccasionsSection() {
  const { setActiveCategory } = useCart();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const jumpToCategory = (category: CategoryId) => {
    setActiveCategory(category);
    const el = document.getElementById("catalog");
    if (el) {
      const yOffset = -90;
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <section
      id="gifting-guide"
      aria-labelledby="gifting-guide-heading"
      className="py-14 md:py-20 px-4 sm:px-6 lg:px-8 border-t border-[#E8DFD3] bg-[#FAF6F0]"
    >
      <div className="max-w-7xl mx-auto space-y-14">
        {/* Curated Occasion Guide */}
        <div>
          <div className="max-w-2xl mb-8">
            <div className="text-[11px] font-sans font-bold tracking-wider uppercase text-[#4A121A] mb-2">
              Gifting For Every Occasion
            </div>
            <h2
              id="gifting-guide-heading"
              className="font-serif text-3xl sm:text-4xl font-medium sm:font-semibold text-[#14080A] leading-tight mb-3"
            >
              Handcrafted gifts for birthdays, Valentine&apos;s Day, and everyday keepsakes.
            </h2>
            <p className="text-sm text-[#2D1C1F] leading-relaxed font-sans">
              Whether you are shopping at Rosee Ribbon for botanical soy candles, everlasting
              crochet flowers, or a personalized hamper in Bangalore or anywhere across India,
              each order arrives wrapped in our signature silk ribbon.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {GIFT_GUIDES.map((guide) => (
              <button
                key={guide.eyebrow}
                type="button"
                onClick={() => jumpToCategory(guide.category)}
                className="text-left bg-white rounded-[24px] p-6 border border-[#E8DFD3] hover:border-[#4A121A] shadow-subtle hover:shadow-card transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#4A121A] bg-[#FAF6F0] px-2.5 py-1 rounded-full border border-[#E8DFD3]">
                      {guide.eyebrow}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-[#FAF6F0] flex items-center justify-center border border-[#E8DFD3]">
                      {guide.icon}
                    </div>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#14080A] mb-2 group-hover:text-[#4A121A] transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[#2D1C1F] leading-relaxed font-sans">
                    {guide.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-[#E8DFD3] flex items-center gap-1.5 text-xs font-semibold text-[#4A121A]">
                  <span>Explore collection</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Frequently Asked Questions */}
        <div className="bg-white rounded-[28px] p-6 sm:p-10 border border-[#E8DFD3] shadow-subtle">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <div className="text-[11px] font-sans font-bold tracking-wider uppercase text-[#4A121A] mb-2">
                Studio Guide &amp; FAQ
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14080A] leading-tight mb-3">
                Questions about our candles, crochet blooms &amp; gifting.
              </h2>
              <p className="text-xs sm:text-sm text-[#2D1C1F] leading-relaxed font-sans">
                Everything you need to know about soy wax burns, handmade crochet flowers,
                custom gift hampers, and doorstep delivery across India.
              </p>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#E8DFD3]">
              {SEO_FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-start justify-between gap-4 text-left py-1 group"
                    >
                      <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#14080A] group-hover:text-[#4A121A] transition-colors">
                        {faq.question}
                      </h3>
                      <ChevronDown
                        className={`w-4 h-4 text-[#4A121A] shrink-0 mt-1.5 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="mt-2 text-xs sm:text-sm text-[#2D1C1F] leading-relaxed font-sans pr-6">
                        {faq.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
