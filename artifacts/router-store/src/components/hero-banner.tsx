import { useEffect, useState, useCallback, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";
import type { Product } from "@workspace/api-client-react";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useGetProductStats } from "@workspace/api-client-react";

interface HeroBannerProps {
  products?: Product[];
  isLoading?: boolean;
}

const ROTATE_MS = 5000;

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-6 first:pl-0 last:pr-0">
      <span className="font-heading font-black text-2xl md:text-3xl text-white tracking-tight leading-none">
        {value}
      </span>
      <span className="text-[10px] font-heading uppercase tracking-[0.15em] text-white/40">
        {label}
      </span>
    </div>
  );
}

export function HeroBanner({ products, isLoading }: HeroBannerProps) {
  const { data: settings } = useSiteSettings();
  const { data: stats } = useGetProductStats();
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
  const videoRef = useRef<HTMLVideoElement>(null);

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
      <section className="relative min-h-[100vh] flex items-center overflow-hidden bg-black">
        <div className="container mx-auto px-6 lg:px-12 relative z-30 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="h-4 w-32 bg-white/10 animate-pulse" />
            <div className="h-28 w-full bg-white/5 animate-pulse" />
            <div className="h-4 w-3/4 bg-white/5 animate-pulse" />
            <div className="h-4 w-2/3 bg-white/5 animate-pulse" />
            <div className="flex gap-4 pt-2">
              <div className="h-12 w-36 bg-white/10 animate-pulse" />
              <div className="h-12 w-32 bg-white/5 animate-pulse" />
            </div>
          </div>
          <div className="hidden lg:block aspect-square bg-white/5 animate-pulse" />
        </div>
      </section>
    );
  }

  const product = slides[index];
  const productImgSrc = customProductImage || product.images[0];

  /* ── CINEMATIC MODE: full-bleed background ── */
  if (hasBg) {
    return (
      <section className="relative min-h-[100vh] flex flex-col overflow-hidden bg-black">
        {/* ── Background layer ── */}
        <div className="absolute inset-0 z-0">
          {bgType === "video" && bgVideoUrl && (
            <video
              ref={videoRef}
              key={bgVideoUrl}
              className="absolute inset-0 w-full h-full object-cover scale-105"
              style={{
                filter: "brightness(0.55) saturate(1.1)",
                // Force the video into its own GPU compositing layer so that
                // product-image animations on the z-30 layer never trigger a
                // repaint or layer-squash on the video — critical on mobile.
                transform: "translateZ(0)",
                willChange: "transform",
                backfaceVisibility: "hidden",
              }}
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
              className="absolute inset-0 w-full h-full object-cover scale-105"
              style={{ filter: "brightness(0.5) saturate(1.1)" }}
            />
          )}

          {/* Left editorial vignette – makes text crisp against any background */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent" />
          {/* Top fade */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
          {/* Bottom solid band for stats */}
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black to-transparent" />

          {/* Subtle noise grain */}
          <div
            className="absolute inset-0 opacity-[0.025] pointer-events-none mix-blend-overlay"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/%3E%3C/svg%3E")',
            }}
          />
        </div>

        {/* ── Decorative accent line ── */}
        <div className="absolute left-0 top-0 bottom-0 w-[3px] z-20 overflow-hidden">
          <motion.div
            className="w-full bg-gradient-to-b from-transparent via-primary to-transparent"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "100%", opacity: 1 }}
            transition={{ duration: 1.4, ease: "easeOut", delay: 0.3 }}
          />
        </div>

        {/* ── Main content ── */}
        <div className="relative z-30 flex-1 flex items-center">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-4 items-center min-h-[75vh] py-20">

              {/* Left: text block */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-xl"
                >
                  {/* Eyebrow */}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    className="flex items-center gap-3 mb-6"
                  >
                    <div className="h-px w-8 bg-primary" />
                    <span className="text-[11px] font-heading uppercase tracking-[0.2em] text-primary font-bold">
                      {product.badge || "Featured Build"}
                    </span>
                    <span className="text-[11px] font-heading uppercase tracking-[0.2em] text-white/30">
                      · {product.category}
                    </span>
                  </motion.div>

                  {/* Title */}
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[clamp(2.8rem,7vw,5.5rem)] font-heading font-black uppercase leading-[0.88] tracking-tight text-white mb-6 drop-shadow-[0_2px_30px_rgba(0,0,0,0.8)]"
                  >
                    {product.name}
                  </motion.h1>

                  {/* Description */}
                  <motion.p
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22, duration: 0.55 }}
                    className="text-[15px] text-white/60 mb-5 leading-relaxed max-w-md"
                  >
                    {product.shortDescription}
                  </motion.p>

                  {/* Spec pills */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.28, duration: 0.5 }}
                    className="flex flex-wrap gap-2 mb-8"
                  >
                    {[
                      { icon: "◉", label: "Wi-Fi 7" },
                      { icon: "⚡", label: "<1ms Latency" },
                      { icon: "▣", label: "Tri-Band" },
                    ].map((spec) => (
                      <span
                        key={spec.label}
                        className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-heading uppercase tracking-widest text-white/50 border border-white/10 bg-white/5 backdrop-blur-sm"
                      >
                        <span className="text-primary text-[10px]">{spec.icon}</span>
                        {spec.label}
                      </span>
                    ))}
                  </motion.div>

                  {/* Price + rating */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32, duration: 0.5 }}
                    className="flex items-baseline gap-5 mb-8"
                  >
                    <span className="font-mono text-4xl font-bold text-white tracking-tight">
                      ${product.basePrice.toLocaleString()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-primary font-bold font-mono text-sm">
                        {(product.rating ?? 4.5).toFixed(1)}
                      </span>
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <svg key={i} className={`w-3 h-3 ${i < Math.round(product.rating ?? 4.5) ? "text-primary" : "text-white/15"}`} viewBox="0 0 20 20" fill="currentColor">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-white/30 text-xs ml-1">{product.reviewCount} reviews</span>
                    </div>
                  </motion.div>

                  {/* CTAs */}
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.38, duration: 0.5 }}
                    className="flex flex-wrap gap-3"
                  >
                    <Link href={`/products/${product.id}`}>
                      <Button
                        size="lg"
                        className="font-heading font-bold text-sm tracking-widest uppercase px-8 h-12 shadow-[0_0_40px_rgba(0,255,136,0.25)] hover:shadow-[0_0_60px_rgba(0,255,136,0.45)] transition-all duration-300"
                      >
                        Configure Yours →
                      </Button>
                    </Link>
                    <Link href="/products">
                      <Button
                        size="lg"
                        variant="outline"
                        className="font-heading font-bold text-sm tracking-widest uppercase px-8 h-12 border-white/20 text-white/70 hover:text-white hover:border-white/40 hover:bg-white/5 backdrop-blur-sm transition-all duration-300"
                      >
                        View Lineup
                      </Button>
                    </Link>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Right: product image */}
              <div className="relative flex items-center justify-center lg:justify-end order-first lg:order-last">
                {/* Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] rounded-full bg-primary/10 blur-[80px] pointer-events-none" />

                <AnimatePresence mode="wait">
                  {customProductImage ? (
                    <motion.div
                      key="custom"
                      // Mobile: opacity-only transition — scale/y transforms on
                      // mobile create GPU layer conflicts that visually disturb the
                      // background video. Desktop keeps the full cinematic entrance.
                      initial={{ opacity: 0, scale: 1, y: 0 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 1, y: 0 }}
                      whileInView={undefined}
                      variants={{
                        hidden: { opacity: 0, scale: 0.92, y: 20 },
                        visible: { opacity: 1, scale: 1, y: 0 },
                        exit: { opacity: 0, scale: 0.95, y: 0 },
                      }}
                      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      className="relative w-[55vw] max-w-[220px] sm:max-w-xs lg:w-full lg:max-w-md xl:max-w-lg"
                      style={{ aspectRatio: "1 / 1", willChange: "opacity" }}
                    >
                      <img
                        src={customProductImage}
                        alt={product.name}
                        className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.9)] filter brightness-110"
                        style={{
                          transform: `scale(${productImageZoom / 100}) translate(${productImageX - 50}%, ${productImageY - 50}%)`,
                          transformOrigin: "center center",
                        }}
                      />
                    </motion.div>
                  ) : (
                    <motion.img
                      key={product.id}
                      src={product.images[0]}
                      alt={product.name}
                      // Opacity-only on mobile so the GPU doesn't composite the
                      // product image on the same layer as the background video.
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.6, ease: "easeInOut" }}
                      className="relative w-[55vw] max-w-[220px] sm:max-w-xs lg:w-full lg:max-w-md xl:max-w-lg h-auto object-contain drop-shadow-[0_30px_80px_rgba(0,0,0,0.9)] filter brightness-110 contrast-105"
                      style={{ willChange: "opacity" }}
                    />
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* ── Bottom stats bar ── */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="relative z-30 border-t border-white/10 bg-black/50 backdrop-blur-sm"
          >
            <div className="container mx-auto px-6 lg:px-12 py-5 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center divide-x divide-white/10">
                <StatItem value={String(stats.totalProducts)} label="Premium Models" />
                <StatItem value="Wi-Fi 7" label="Latest Standard" />
                <StatItem value="<1ms" label="Latency Target" />
                <StatItem value={`${stats.avgRating.toFixed(1)}/5`} label="Avg Rating" />
              </div>

              {/* Slide indicators */}
              {slides.length > 1 && (
                <div className="flex items-center gap-2">
                  {slides.map((p, i) => (
                    <button
                      key={p.id}
                      onClick={() => goTo(i)}
                      aria-label={`Show ${p.name}`}
                      className="relative h-[2px] w-12 bg-white/15 overflow-hidden"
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
              )}
            </div>
          </motion.div>
        )}
      </section>
    );
  }

  /* ── DEFAULT MODE: no background ── */
  return (
    <section className="relative min-h-[100vh] flex flex-col overflow-hidden bg-black border-b border-white/10">
      {/* Radial glow */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_65%_40%,rgba(0,255,136,0.06),transparent_60%)]" />

      <div className="relative z-30 flex-1 flex items-center">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center min-h-[75vh] py-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={product.id}
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-xl"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px w-8 bg-primary" />
                  <span className="text-[11px] font-heading uppercase tracking-[0.2em] text-primary font-bold">
                    {product.badge || "Featured Build"}
                  </span>
                  <span className="text-[11px] font-heading uppercase tracking-[0.2em] text-muted-foreground">
                    · {product.category}
                  </span>
                </div>

                <h1 className="text-[clamp(2.8rem,7vw,5.5rem)] font-heading font-black uppercase leading-[0.88] tracking-tight text-white mb-6">
                  {product.name}
                </h1>
                <p className="text-[15px] text-muted-foreground mb-8 max-w-md leading-relaxed">
                  {product.shortDescription}
                </p>

                <div className="flex items-baseline gap-5 mb-8">
                  <span className="font-mono text-4xl font-bold text-white">
                    ${product.basePrice.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <span className="text-primary font-bold">{(product.rating ?? 4.5).toFixed(1)}</span>
                    / 5 · {product.reviewCount} reviews
                  </span>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link href={`/products/${product.id}`}>
                    <Button size="lg" className="font-heading font-bold text-sm tracking-widest uppercase px-8 h-12">
                      Configure Yours →
                    </Button>
                  </Link>
                  <Link href="/products">
                    <Button size="lg" variant="outline" className="font-heading font-bold text-sm tracking-widest uppercase px-8 h-12 border-white/20 text-white hover:bg-white/5">
                      View Lineup
                    </Button>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="relative flex items-center justify-center lg:justify-end order-first lg:order-last">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full bg-primary/15 blur-[100px] pointer-events-none" />
              <AnimatePresence mode="wait">
                {customProductImage ? (
                  <motion.div
                    key="custom"
                    initial={{ opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="relative aspect-square w-full max-w-sm lg:max-w-md"
                  >
                    <img
                      src={customProductImage}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_0_60px_rgba(0,255,136,0.3)] brightness-110 contrast-110"
                      style={{
                        transform: `scale(${productImageZoom / 100}) translate(${productImageX - 50}%, ${productImageY - 50}%)`,
                      }}
                    />
                  </motion.div>
                ) : (
                  <motion.img
                    key={product.id}
                    src={product.images[0]}
                    alt={product.name}
                    initial={{ opacity: 0, scale: 0.85, rotate: -2 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                    className="w-full max-w-sm lg:max-w-md h-auto drop-shadow-[0_0_60px_rgba(0,255,136,0.25)] brightness-110 contrast-110"
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      {stats && (
        <div className="relative z-30 border-t border-white/10 bg-black/30">
          <div className="container mx-auto px-6 lg:px-12 py-5 flex items-center divide-x divide-white/10">
            <StatItem value={String(stats.totalProducts)} label="Premium Models" />
            <StatItem value="Wi-Fi 7" label="Latest Standard" />
            <StatItem value="<1ms" label="Latency Target" />
            <StatItem value={`${stats.avgRating.toFixed(1)}/5`} label="Avg Rating" />
          </div>
        </div>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-[88px] right-0 z-30 pr-6 lg:pr-12">
          <div className="flex flex-col items-end gap-2">
            {slides.map((p, i) => (
              <button
                key={p.id}
                onClick={() => goTo(i)}
                aria-label={`Show ${p.name}`}
                className="relative h-[2px] w-12 bg-white/15 overflow-hidden"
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
