import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useGetFeaturedProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { HeroBanner } from "@/components/hero-banner";
import { motion } from "framer-motion";

const WHY_US = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "Tri-Band Architecture",
    body: "Dedicated bands for gaming traffic ensure your packets never wait in line behind a 4K stream.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
      </svg>
    ),
    title: "Military-Grade Components",
    body: "Oversized heatsinks and industrial capacitors deliver zero thermal throttling under sustained load.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
      </svg>
    ),
    title: "Bespoke Configurator",
    body: "Customize firmware, antenna loadouts, and premium warranty tiers — all at checkout.",
  },
];

export function HomePage() {
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();

  return (
    <Layout>
      {/* Hero Banner — stats bar is now inside the hero */}
      <HeroBanner products={featuredProducts} isLoading={featuredLoading} />

      {/* Featured Products */}
      <section className="py-28 bg-background">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex justify-between items-end mb-14">
            <div>
              <p className="text-[11px] font-heading uppercase tracking-[0.2em] text-primary mb-3">
                — Hand-picked by engineers
              </p>
              <h2 className="text-4xl md:text-5xl font-heading font-black uppercase text-white leading-tight">
                Featured Builds
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden md:inline-flex items-center gap-2 text-[11px] font-heading uppercase tracking-[0.18em] font-bold text-white/40 hover:text-primary transition-colors"
            >
              View All <span>→</span>
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="aspect-[3/4] bg-white/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts?.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}

          <div className="mt-10 text-center md:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/5">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Us */}
      <section className="py-28 bg-card border-y border-white/8 relative overflow-hidden">
        {/* Background accent */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_50%,rgba(0,255,136,0.04),transparent_60%)] pointer-events-none" />

        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            {/* Left label + heading */}
            <div>
              <p className="text-[11px] font-heading uppercase tracking-[0.2em] text-primary mb-4">
                — The NetForge difference
              </p>
              <h2 className="text-4xl md:text-5xl font-heading font-black uppercase text-white leading-tight mb-6">
                Engineered<br />for Extremes
              </h2>
              <p className="text-[15px] text-muted-foreground leading-relaxed max-w-sm">
                Standard consumer routers are built for standard consumers. NetForge is built for those who understand that in the digital world, speed is survival.
              </p>

              <Link href="/products" className="inline-block mt-8">
                <Button
                  variant="outline"
                  className="font-heading font-bold text-xs tracking-[0.15em] uppercase px-7 h-11 border-white/20 text-white hover:bg-white/5 hover:border-primary/50 transition-colors"
                >
                  See All Hardware →
                </Button>
              </Link>
            </div>

            {/* Right: feature cards */}
            <div className="grid grid-cols-1 gap-6">
              {WHY_US.map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="flex items-start gap-5 p-6 border border-white/8 bg-background/50 hover:border-primary/25 hover:bg-primary/5 transition-colors group"
                >
                  <div className="flex-none w-10 h-10 border border-white/10 group-hover:border-primary/40 flex items-center justify-center text-primary transition-colors">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold uppercase tracking-wide text-white text-sm mb-1">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-muted-foreground leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-36 overflow-hidden bg-black flex items-center justify-center">
        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        {/* Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(0,255,136,0.08),transparent_65%)] pointer-events-none" />

        <div className="relative z-10 text-center max-w-2xl px-6">
          <p className="text-[11px] font-heading uppercase tracking-[0.22em] text-primary mb-5">
            — Zero compromise networking
          </p>
          <h2 className="text-5xl md:text-7xl font-heading font-black uppercase text-white leading-[0.9] mb-6">
            Stop<br />Lagging.
          </h2>
          <p className="text-[15px] text-white/50 mb-10 max-w-md mx-auto leading-relaxed">
            Deploy a NetForge system and take absolute control of your network environment.
          </p>
          <Link href="/products/1">
            <Button
              size="lg"
              className="h-14 px-14 font-heading font-bold text-sm tracking-[0.15em] uppercase shadow-[0_0_40px_rgba(0,255,136,0.3)] hover:shadow-[0_0_70px_rgba(0,255,136,0.5)] transition-all duration-400"
            >
              Build Your Router →
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
