import { products } from "@/data/products";

export const SITE_URL = "https://roseeribbon.in";
export const BRAND_NAME = "Rosee Ribbon";
export const GTM_ID = "GTM-MT42PJK4";

export interface FaqItem {
  question: string;
  answer: string;
}

export const SEO_FAQS: FaqItem[] = [
  {
    question: "Why choose Rosee Ribbon for soy candles, crochet flowers, and gift hampers?",
    answer:
      "Rosee Ribbon (often searched as Rose Ribbon) handcrafts 100% pure botanical soy wax candles, everlasting crochet flowers from combed milk cotton, and signature satin-tied gift boxes in Bangalore. Every piece is made in small batches with clean-burning wicks and keepsake packaging.",
  },
  {
    question: "What are the best birthday gift and Valentine gift ideas in your store?",
    answer:
      "For a birthday gift, our Rosee Reverie Signature Box, Iced Matcha Latte Candle, and Pastel Tulip Bouquet are customer favorites. For a Valentine gift or anniversary surprise, couples love The Sculpted Peony Blossom Candle in Crimson Red, The Love Beneath Heart Jelly Candle, and Velvet Crochet Rose Bouquets with a handwritten keepsake card.",
  },
  {
    question: "Do your crochet flower bouquets wilt, and what yarn do you use?",
    answer:
      "Never. Every crochet rose, tulip, sunflower, lily, and daisy is hand-stitched petal by petal from soft 4-ply combed milk cotton over a flexible internal wire stem so you can shape them naturally for vases or keep them wrapped as an everlasting bouquet.",
  },
  {
    question: "Are your scented candles made from 100% soy wax?",
    answer:
      "Yes. All Rosee Ribbon candles are hand-poured using natural botanical soy wax (plus crystal gel wax in our layered parfait glass candles) with braided cotton wicks and phthalate-free fragrance oils—producing a clean burn without paraffin soot.",
  },
  {
    question: "Do you deliver handmade gifts across Bangalore and all over India?",
    answer:
      "Yes! We pack orders with care from our Sarjapura, Bangalore studio and deliver pan-India. Orders above ₹999 qualify for free delivery across India, and you can confirm fragrance colors and custom card notes directly via WhatsApp.",
  },
];

/**
 * Generates JSON-LD structured data graph for Google Rich Results:
 * Store/LocalBusiness, WebSite, ItemList of Products, and FAQPage.
 */
export function getStructuredDataJsonLd() {
  const storeId = `${SITE_URL}/#store`;
  const websiteId = `${SITE_URL}/#website`;

  const sharedReturnPolicy = {
    "@type": "MerchantReturnPolicy",
    applicableCountry: "IN",
    returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  };

  const productItems = products.map((product, index) => {
    const productUrl = `${SITE_URL}/#${product.slug}`;
    return {
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Product",
        name: product.name,
        url: productUrl,
        description: product.description,
        image: `${SITE_URL}${product.image}`,
        sku: product.id,
        category: product.categoryLabel,
        brand: {
          "@type": "Brand",
          name: BRAND_NAME,
        },
        offers: {
          "@type": "Offer",
          url: productUrl,
          priceCurrency: "INR",
          price: product.basePrice,
          availability: "https://schema.org/InStock",
          hasMerchantReturnPolicy: sharedReturnPolicy,
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: product.basePrice >= 999 ? 0 : 100,
              currency: "INR",
            },
            shippingDestination: {
              "@type": "DefinedRegion",
              addressCountry: "IN",
            },
          },
          seller: {
            "@id": storeId,
          },
        },
      },
    };
  });

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        "@id": storeId,
        name: BRAND_NAME,
        alternateName: ["Rose Ribbon", "RoseeRibbon", "Rosee Ribbon Bangalore"],
        url: SITE_URL,
        logo: `${SITE_URL}/images/brand/logo-stacked.png`,
        image: `${SITE_URL}/images/hampers/premium-box.jpg`,
        description:
          "Artisanal Bangalore studio crafting 100% botanical soy candles, everlasting crochet flowers and bouquets, and bespoke birthday, Valentine's, and anniversary gift hampers delivered across India.",
        telephone: "+91-8431941172",
        priceRange: "₹₹",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Sarjapura",
          addressLocality: "Bengaluru",
          addressRegion: "Karnataka",
          addressCountry: "IN",
        },
        areaServed: {
          "@type": "Country",
          name: "India",
        },
        sameAs: ["https://wa.me/918431941172"],
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: `${BRAND_NAME} — Botanical Soy Candles, Crochet Flowers & Gift Hampers`,
        publisher: {
          "@id": storeId,
        },
      },
      {
        "@type": "ItemList",
        name: "Rosee Ribbon Handcrafted Soy Candles, Crochet Flowers & Gift Hampers",
        itemListOrder: "https://schema.org/ItemListOrderAscending",
        numberOfItems: productItems.length,
        itemListElement: productItems,
      },
      {
        "@type": "FAQPage",
        mainEntity: SEO_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
