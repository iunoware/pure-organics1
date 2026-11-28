import { Star, ShieldCheck } from "lucide-react";
import { useStore } from "../context/storecontext";
import SectionHeading from "./SectionHeading";

const DEFAULT_TESTIMONIALS = [
  {
    id: 1,
    rating: 5,
    headline: "Pure authentic village quality",
    review:
      "Good quality sesame oil and Karuppu Kavuni rice. Taste and smell are very authentic just like what we get in our village.",
    name: "SHRADHA RAJENDRRA",
    location: "Chennai",
    product: "Wood-Pressed Sesame Oil",
  },
  {
    id: 2,
    rating: 5,
    headline: "Arrived securely packed and pure",
    review:
      "Ordered raw honey and groundnut oil. Both arrived securely packed without any leakage. The honey taste is pure and not sugary.",
    name: "YUKTI S.",
    location: "Bengaluru",
    product: "Wild Raw Honey",
  },
  {
    id: 3,
    rating: 5,
    headline: "A wonderful homemade aroma",
    review:
      "The cow ghee has great homemade aroma and good grainy texture. Perfect for giving with hot rice and dosas for kids.",
    name: "RIDHIMA G.",
    location: "Coimbatore",
    product: "Desi Cow Ghee",
  },
  {
    id: 4,
    rating: 5,
    headline: "Clean grains with no stones",
    review:
      "Regularly buying unpolished barnyard millet and palm jaggery from here. Clean grains without stones or dust. Highly recommended.",
    name: "ANBAJAGANE R.",
    location: "Madurai",
    product: "Barnyard Millet & Karupatti",
  },
  {
    id: 5,
    rating: 5,
    headline: "Far better than refined packet oils",
    review:
      "Traditional aroma while cooking with this groundnut oil. Doesn't smoke quickly and food tastes much better compared to packet refined oils.",
    name: "PRIYA DHARSHINI",
    location: "Trichy",
    product: "Wood-Pressed Groundnut Oil",
  },
  {
    id: 6,
    rating: 5,
    headline: "Prompt delivery and great quality",
    review:
      "Fast delivery to Salem and cash on delivery option was very convenient. Good quality Kodo millet.",
    name: "KARTHIK VELAN",
    location: "Salem",
    product: "Kodo Millet",
  },
];

export default function CustomerTestimonials() {
  const store = useStore?.() || {};
  const { cmsData } = store;

  const heading =
    cmsData?.testimonialsSection?.heading || "What People Are Saying";

  const rawTestimonials =
    cmsData?.testimonials && cmsData.testimonials.length > 0
      ? cmsData.testimonials
      : store.testimonials && store.testimonials.length > 0
      ? store.testimonials
      : DEFAULT_TESTIMONIALS;

  const activeTestimonials = (rawTestimonials || []).map((t, idx) => ({
    id: t.id || idx + 1,
    rating: t.rating || 5,
    headline: t.headline || t.title || "Authentic quality & taste",
    review: t.review || t.comment || t.feedback || "",
    name: t.name || t.author || "Verified Buyer",
    location: t.location || "Tamil Nadu",
    product: t.product || "Native Cold-Pressed Harvest",
  }));

  const loopList = [
    ...activeTestimonials,
    ...activeTestimonials,
    ...activeTestimonials,
  ];

  return (
    <>
      <section className="w-full relative bg-[var(--color-canvas)] py-16 sm:py-20 overflow-hidden select-none m-0 font-sans">
        <style>{`
          @keyframes scrollMarquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-33.333%); }
          }
          .testimonial-marquee-track {
            display: flex;
            width: max-content;
            animation: scrollMarquee 50s linear infinite;
          }
          .testimonial-marquee-track:hover {
            animation-play-state: paused;
          }
        `}</style>

        {/* Main Section Headline with Micro-Interactions */}
        <SectionHeading
          eyebrow="Community Voices & Reviews"
          title={heading}
          highlight="Are Saying."
          subtext="Honest kitchen stories and authentic experiences from families across Tamil Nadu."
          className="mb-12 sm:mb-16"
        />

        {/* Edge gradient masks */}
        <div className="pointer-events-none absolute left-0 top-36 bottom-0 w-12 sm:w-28 bg-gradient-to-r from-[var(--color-canvas)] to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-36 bottom-0 w-12 sm:w-28 bg-gradient-to-l from-[var(--color-canvas)] to-transparent z-10" />

        {/* Looping Marquee Track */}
        <div className="w-full overflow-hidden flex">
          <div className="testimonial-marquee-track gap-10 sm:gap-14 lg:gap-16 py-2 px-6">
            {loopList.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className="w-[310px] sm:w-[380px] md:w-[420px] shrink-0 text-left flex flex-col justify-between space-y-3 cursor-grab active:cursor-grabbing bg-white/70 backdrop-blur-xs p-5 rounded-2xl border border-stone-200/90 shadow-2xs hover:shadow-md hover:border-[#008000]/60 transition-all"
              >
                {/* Star Rating */}
                <div className="flex items-center gap-1">
                  {[...Array(item.rating || 5)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-[#008000] text-[#008000]"
                    />
                  ))}
                </div>

                {/* Headline */}
                <h3 className="text-base sm:text-lg font-bold text-stone-950 tracking-tight leading-snug">
                  {item.headline}
                </h3>

                {/* Review Text */}
                <p className="text-xs sm:text-sm text-stone-700 leading-relaxed font-normal italic">
                  "{item.review}"
                </p>

                {/* Footer Meta */}
                <div className="pt-2 flex items-center justify-between text-[10px] sm:text-[11px] font-mono tracking-wider text-stone-500 uppercase border-t border-stone-100">
                  <span>{item.name}, {item.location}</span>
                  <span className="text-[#008000] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-[#008000]" />
                    Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
