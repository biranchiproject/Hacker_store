import { useState, useEffect } from "react";
import { useApps } from "@/hooks/use-apps";
import { AppCard, AppCardSkeleton } from "@/components/app-card";
import { APP_CATEGORIES } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useSearch } from "wouter";

const HERO_SLIDES = [
  {
    titleHTML: (
      <>
        Access the <span className="text-gradient drop-shadow-[0_0_20px_rgba(0,255,159,0.8)]">Future</span> of Cyber Tools
      </>
    ),
    description: "Explore ethical hacking tools, AI security, and labs...",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2070",
    accent: "bg-primary"
  },
  {
    titleHTML: (
      <>
        Master the Art of <span className="text-secondary drop-shadow-[0_0_20px_rgba(0,195,255,0.8)]">Exploitation</span>
      </>
    ),
    description: "Advanced reconnaissance and professional security kits.",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=2070",
    accent: "bg-secondary"
  },
  {
    titleHTML: (
      <>
        Secure Your <span className="text-accent drop-shadow-[0_0_20px_rgba(255,0,255,0.8)]">Digital</span> Fortress
      </>
    ),
    description: "Enterprise-grade protection systems and audits.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc51?auto=format&fit=crop&q=80&w=2070",
    accent: "bg-accent"
  },
  {
    titleHTML: (
      <>
        Interactive <span className="text-primary glow">Cyber Labs</span> for All
      </>
    ),
    description: "Learn and practice in real-world simulated environments.",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&q=80&w=2070",
    accent: "bg-primary"
  }
];

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrent((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%',
      opacity: 0
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? '100%' : '-100%',
      opacity: 0
    })
  };

  return (
    <section className="relative rounded-3xl overflow-hidden min-h-[300px] md:h-[400px] border border-primary/30 neon-shadow bg-black shadow-[0_0_50px_rgba(0,0,0,1)]">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={current}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: "spring", stiffness: 300, damping: 30 },
            opacity: { duration: 0.5 }
          }}
          className="absolute inset-0"
        >
          <div 
            className="absolute inset-0 bg-cover bg-center" 
            style={{ backgroundImage: `url(${HERO_SLIDES[current].image})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent opacity-60"></div>
            <div className="absolute inset-0 bg-grid opacity-20"></div>
          </div>

          <div className="relative z-10 h-full flex flex-col justify-center px-6 md:px-16 max-w-4xl">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
            >
              <h1 className="text-3xl md:text-5xl font-display font-black mb-4 tracking-tighter text-white leading-[1.1] drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)]">
                {HERO_SLIDES[current].titleHTML}
              </h1>
              
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8, duration: 0.8 }}
                className={`flex items-center gap-3 text-xs md:text-lg text-muted-foreground mb-6 font-mono bg-black/70 backdrop-blur-xl border-l-4 border-primary p-3 rounded-r-2xl inline-flex shadow-2xl`}
              >
                <div className={`w-2 h-2 ${HERO_SLIDES[current].accent} rounded-full animate-pulse shadow-[0_0_15px_rgba(0,255,159,1)]`}></div>
                <span className="tracking-wide">{HERO_SLIDES[current].description}</span>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-6 md:left-12 z-20 flex gap-2">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setDirection(i > current ? 1 : -1);
              setCurrent(i);
            }}
            className={`h-1.5 transition-all duration-300 rounded-full ${i === current ? "w-8 bg-primary" : "w-2 bg-white/20 hover:bg-white/40"}`}
          />
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const searchString = useSearch();
  const [activeCategory, setActiveCategory] = useState<string>("All");

  // Extract search from URL reactively
  const searchParams = new URLSearchParams(searchString);
  const searchQuery = searchParams.get("search") || undefined;

  // Reset category when searching to ensure global search
  useEffect(() => {
    if (searchQuery) {
      setActiveCategory("All");
    }
  }, [searchQuery]);

  const { data: apps, isLoading, error } = useApps({
    category: activeCategory === "All" ? undefined : activeCategory,
    search: searchQuery
  });

  const publishedApps = apps?.filter(app => app.status === "approved") || [];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="space-y-8">
      {/* Hero Section Carousel */}
      {!searchQuery && (
        <HeroCarousel />
      )}

      {/* Category Pills */}
      <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
        <Button
          variant={activeCategory === "All" ? "default" : "outline"}
          onClick={() => setActiveCategory("All")}
          className={`rounded-full px-6 transition-all ${activeCategory === "All" ? "bg-primary text-black hover:bg-primary/90" : "border-white/10 hover:border-primary/50"}`}
        >
          All
        </Button>
        {APP_CATEGORIES.map((cat) => (
          <Button
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-6 transition-all whitespace-nowrap ${activeCategory === cat ? "bg-primary text-black hover:bg-primary/90" : "border-white/10 hover:border-primary/50"}`}
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* App Grid */}
      <section>
        <div className="flex items-center justify-between mb-6 border-b border-primary/20 pb-2">
          <h2 className="text-2xl font-display font-semibold flex items-center gap-2">
            <span className="w-2 h-6 bg-primary animate-pulse inline-block"></span>
            {searchQuery ? `Search results for "${searchQuery}"` :
              activeCategory === "All" ? "Trending Architectures" : `${activeCategory}`}
          </h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <AppCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-400">
            Failed to load apps. Please try again later.
          </div>
        ) : publishedApps.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {searchQuery ? (
              <>
                <p className="text-xl mb-2">No results found for "{searchQuery}"</p>
                <p className="text-sm">Try searching for a different app or category.</p>
              </>
            ) : (
              "No apps found. Be the first to submit one!"
            )}
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          >
            {publishedApps.map((app) => (
              <motion.div key={app.id} variants={item}>
                <AppCard app={app} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
}
