import { motion } from "framer-motion";
import FestiveAndHero from "../../components/FestiveAndHero";
import ShopOurBestSellers from "../../components/ShopOurBestSellers";
import FeaturedHarvests from "../../components/FeaturedHarvests";
import GiftingAndLists from "../../components/GiftingAndLists";
import DietPreferences from "../../components/DietPreference";
import AlsoAvailableOn from "../../components/AlsoAvailableOn";
import MillHeritage from "../../components/MillHeritage";
import NilaAssistantCallout from "../../components/NilaAssistantCallout";
import CustomerTestimonials from "../../components/CustomerTestimonials";
import ErrorBoundary from "../../components/ErrorBoundary";
import { useStore } from "../../context/storecontext";

const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function Home() {
  const { products } = useStore();
  const featuredProducts = (products || []).slice(0, 3);

  return (
    <div className="w-full min-h-screen bg-[var(--color-canvas)] text-[var(--color-primary-dark)] font-body overflow-x-clip selection:bg-[var(--color-primary)] selection:text-white">
      {/* 3. HERO SECTION */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <FestiveAndHero />
      </motion.div>

      {/* 4. OUR BEST SELLERS */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-canvas)] py-8 sm:py-12"
      >
        <ShopOurBestSellers />
      </motion.section>

      {/* 5. FEATURED FARM HARVESTS */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-canvas)] py-8 sm:py-12"
      >
        <FeaturedHarvests products={featuredProducts} />
      </motion.section>

      {/* 6. GIFTING SECTION (VALUE ADDED COMBO) */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-surface)] py-8 sm:py-12 border-y border-stone-200"
      >
        <ErrorBoundary fallback={<div className="text-center py-12 text-sm text-stone-500">Combos & Gifting will appear here once loaded.</div>}>
          <GiftingAndLists />
        </ErrorBoundary>
      </motion.section>

      {/* 7. DIET CONCERN */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full py-8 sm:py-12 bg-[var(--color-canvas)]"
      >
        <DietPreferences />
      </motion.section>

      {/* 8. ALSO AVAILABLE ON SECTION */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-surface)] py-8 sm:py-12 border-y border-stone-200"
      >
        <AlsoAvailableOn />
      </motion.section>

      {/* 9. MILL HERITAGE */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-canvas)] py-8 sm:py-12"
      >
        <MillHeritage />
      </motion.section>

      {/* 10. NILA CALL OUT */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-surface)] py-8 sm:py-12 border-y border-stone-200"
      >
        <NilaAssistantCallout />
      </motion.section>

      {/* 11. CUSTOMERS TESTIMONIAL */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={sectionVariants}
        className="w-full bg-[var(--color-canvas)] py-8 sm:py-12"
      >
        <CustomerTestimonials />
      </motion.section>
    </div>
  );
}
