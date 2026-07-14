import { useEffect, useState, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@workspace/api-client-react";
import { useSiteSettings } from "@/hooks/use-site-settings";

interface HeroBannerProps {
  products?: Product[];
  isLoading?: boolean;
}

const ROTATE_MS = 6000;

export function HeroBanner({ products, isLoading }: HeroBannerProps) {
  const { data: settings } = useSiteSettings();
  const bgType = settings?.heroBgType;
  const bgImageUrl = settings?.heroBgImageUrl;
  const bgVideoUrl = settings?.heroBgVideoUrl;
  const customProductImage = settings?.heroProductImageUrl;
  const productImageX = Number(settings?.heroProductImageX ?? 50);
  const productImageY = Number(settings?.heroProductImageY ?? 50);
  const productImageZoom = Number(settings?.heroProductImageZoom ?? 100);
  const slides = products && products.length > 0 ? products : [];
  const [index, setIndex] = useState(0);
  const [progressKey, setProgressKey] = useState(0);

  const hasBg = (bgType === "video" && !!bgVideoUrl) || (bgType === "image" && !!bgImageUrl);

  const goTo = useCallback(
    (i: number) => {
      if (slides.length === 0) return;
      setIndex(((i % slides.length) + slides.length) % slides.length);
      setProgressKey((k) => k + 1);
    },
    [slides.length]
  );

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
      setProgressKey((k) => k + 1);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (isLoading || slides.length === 0) {
    return (
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-black border-b border-white/10">
        <div className="container mx-auto px-4 relative z-30 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-2xl space-y-6">
            <div className="h-6 w-64 bg-white/10 animate-pulse" />
            <div className="h-24 w-full bg-white/5 animate-pulse" />
            <div className="h-6 w-full bg-white/5 animate-pulse" />
          </div>
          <div className="hidden lg:block aspect-square bg-white/5 animate-pulse clip-path-slant" />
        </div>
      </section>
    );
  }

  const product = slides[index];
  const productImgSrc = customProductImage || product.images[0];

  /* ── CINEMATIC MODE: background + product image = full-bleed centered layout ── */
  if (hasBg && productImgSrc) {
    return (
      <section className="relative min-h-[100vh] flex flex-col overflow-hidden bg-black border-b border-white/10">
        {/* Full-bleed background */}
        <div className="absolute inset-0 z-0">
          {bgType === "video" && bgVideoUrl && (
            <video
              key={bgVideoUrl}
              className="absolute inset-0 w-full h-full object-cover"
              src={bgVideoUrl}
              autoPlay
              muted
              loop
              playsInline
            />
          )}
          {bgType === "image" && bgImageUrl && (
            <img
              key={bgImageUrl}
              src={bgImageUrl}
              alt="Hero background"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          {/* Top scrim for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/20 to-black/60" />
          {/* Side vignettes */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_40%,rgba(0,0,0,0.5)_100%)]" />
          {/* Noise */}
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
            }}
          />
        </div>

        {/* Text overlay — top */}
        <div className="relative z-30 container mx-auto px-4 pt-16 pb-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="text-center"
            >
              <div className="inline-flex items-center gap-2 mb-4">
                <span className="px-3 py-1 border border-primary/30 bg-primary/10 text-primary font-heading uppercase tracking-widest text-xs font-bold clip-path-slant-btn">
                  {product.badge || "Featured Build"}
                </span>
                <span className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
                  {product.category}
                </span>
              </div>
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-heading font-black uppercase text-white leading-[0.9] tracking-tight mb-4 drop-shadow-[0_2px_24px_rgba(0,0,0,0.9)]">
                {product.name}
              </h1>
              <p className="text-base md:text-lg text-white/70 mb-6 max-w-xl mx-auto leading-relaxed drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
                {product.shortDescription}
              </p>
              <div className="flex items-center justify-center gap-6 mb-6">
                <span className="font-mono text-3xl font-bold text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">
                  ${product.basePrice.toLocaleString()}
                </span>
                <span className="flex items-center gap-1 text-sm text-white/60">
                  <span className="text-primary font-bold">{(product.rating ?? 4.5).toFixed(1)}</span>
                  / 5 · {product.reviewCount} reviews
                </span>
              </div>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href={`/products/${product.id}`}>
                  <Button size="lg" className="font-bold text-lg shadow-[0_0_30px_rgba(0,255,136,0.3)] hover:shadow-[0_0_50px_rgba(0,255,136,0.5)] transition-shadow">
                    Configure Yours
                  </Button>
                </Link>
                <Link href="/products">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-white border-white/30 hover:bg-white/10 backdrop-blur-sm"
                  >
                    View Lineup
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Product image — large and centered, bottom portion of hero */}
        <div className="relative z-20 flex-1 flex items-end justify-center pb-0 mt-[-20px]">
          <div className="relative w-full max-w-4xl mx-auto px-4">
            {/* Glow beneath product */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[70%] h-32 bg-primary/20 blur-[60px] rounded-full" />
            {customProductImage ? (
              <div className="relative overflow-hidden" style={{ height: "clamp(280px, 45vh, 520px)" }}>
                <img
                  src={customProductImage}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
                  style={{
                    transform: `scale(${productImageZoom / 100}) translate(${productImageX - 50}%, ${productImageY - 50}%)`,
                    transformOrigin: "center bottom",
                  }}
                />
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.img
                  key={product.id}
                  src={product.images[0]}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 0.9, y: 30 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="w-full h-auto object-contain drop-shadow-[0_20px_60px_rgba(0,0,0,0.8)]"
                  style={{ maxHeight: "clamp(280px, 45vh, 520px)" }}
                />
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Slide indicators */}
        {slides.length > 1 && (
          <div className="absolute bottom-6 left-0 right-0 z-30 px-4">
            <div className="container mx-auto flex items-center justify-center gap-3">
              {slides.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => goTo(i)}
                  aria-label={`Show ${p.name}`}
                  className="relative h-1 w-14 bg-white/15 overflow-hidden"
                >
                  {i === index && (
                    <motion.div
                      key={progressKey}
                      className="absolute inset-y-0 left-0 bg-primary"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  /* ── DEFAULT MODE: side-by-side (no background, or background without product image) ── */
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-black border-b border-white/10">
      {/* Background elements */}
      <div className="absolute inset-0 z-0">
        {bgType === "video" && bgVideoUrl && (
          <video
            key={bgVideoUrl}
            className="absolute inset-0 w-full h-full object-cover"
            src={bgVideoUrl}
            autoPlay
            muted
            loop
            playsInline
          />
        )}
        {bgType === "image" && bgImageUrl && (
          <img
            key={bgImageUrl}
            src={bgImageUrl}
            alt="Hero background"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_50%,rgba(0,255,136,0.08),transparent_60%)]" />
        {hasBg && (
          <>
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/15 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
          </>
        )}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none z-20 mix-blend-overlay"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")',
          }}
        />
      </div>

      <div className="container mx-auto px-4 relative z-30 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id}
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 mb-6">
              <span className="px-3 py-1 border border-primary/30 bg-primary/10 text-primary font-heading uppercase tracking-widest text-xs font-bold clip-path-slant-btn">
                {product.badge || "Featured Build"}
              </span>
              <span className="text-xs font-heading uppercase tracking-widest text-muted-foreground">
                {product.category}
              </span>
            </div>
            <h1 className="text-5xl md:text-7xl font-heading font-black uppercase text-white leading-[0.9] tracking-tight mb-6">
              {product.name}
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
              {product.shortDescription}
            </p>
            <div className="flex items-center gap-6 mb-8">
              <span className="font-mono text-3xl font-bold text-white">
                ${product.basePrice.toLocaleString()}
              </span>
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <span className="text-primary font-bold">{(product.rating ?? 4.5).toFixed(1)}</span>
                / 5 · {product.reviewCount} reviews
              </span>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href={`/products/${product.id}`}>
                <Button size="lg" className="w-full sm:w-auto font-bold text-lg">
                  Configure Yours
                </Button>
              </Link>
              <Link href="/products">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto text-white border-white/20 hover:bg-white/5"
                >
                  View Lineup
                </Button>
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative order-first lg:order-last max-w-[260px] sm:max-w-sm lg:max-w-none mx-auto">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/20 rounded-full blur-[120px] -z-10" />
          {customProductImage ? (
            <div className="relative aspect-square overflow-hidden">
              <img
                src={customProductImage}
                alt={product.name}
                className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_0_50px_rgba(0,255,136,0.3)] filter brightness-110 contrast-125"
                style={{ transform: `scale(${productImageZoom / 100}) translate(${productImageX - 50}%, ${productImageY - 50}%)` }}
              />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.img
                key={product.id}
                src={product.images[0]}
                alt={product.name}
                initial={{ opacity: 0, scale: 0.85, rotate: -2 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="w-full h-auto drop-shadow-[0_0_50px_rgba(0,255,136,0.3)] filter brightness-110 contrast-125"
              />
            </AnimatePresence>
          )}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-8 left-0 right-0 z-30 px-4">
          <div className="container mx-auto flex items-center justify-between gap-6 flex-wrap">
            <div className="flex items-center gap-3">
              {slides.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => goTo(i)}
                  aria-label={`Show ${p.name}`}
                  className="group relative h-1 w-14 bg-white/15 overflow-hidden"
                >
                  {i === index && (
                    <motion.div
                      key={progressKey}
                      className="absolute inset-y-0 left-0 bg-primary"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="hidden md:flex items-center gap-3">
              {slides.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => goTo(i)}
                  className={`relative flex items-center gap-3 px-3 py-2 border transition-colors clip-path-slant-btn ${
                    i === index
                      ? "border-primary/60 bg-primary/10"
                      : "border-white/10 bg-black/40 hover:border-white/30"
                  }`}
                >
                  <img src={p.images[0]} alt={p.name} className="w-8 h-8 object-contain" />
                  <span
                    className={`text-xs font-heading uppercase tracking-widest font-bold ${
                      i === index ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {p.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
