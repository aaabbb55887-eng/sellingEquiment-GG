import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useGetFeaturedProducts, useGetProductStats } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { motion } from "framer-motion";
import heroImg from "@assets/76506852_1783994548223.webp";
import heroBg from "@assets/xiaomi-xiaomi-mi-router-ax9000_1783994548225.webp";

export function HomePage() {
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: stats } = useGetProductStats();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-black border-b border-white/10">
        {/* Background elements */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent z-10" />
          <img 
            src={heroBg} 
            alt="Router interior" 
            className="w-full h-full object-cover opacity-20 filter grayscale"
          />
          {/* Noise overlay */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-20 mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}></div>
        </div>

        <div className="container mx-auto px-4 relative z-30 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="inline-block px-3 py-1 mb-6 border border-primary/30 bg-primary/10 text-primary font-heading uppercase tracking-widest text-xs font-bold clip-path-slant-btn">
              Next Generation Connectivity
            </div>
            <h1 className="text-6xl md:text-8xl font-heading font-black uppercase text-white leading-[0.85] tracking-tight mb-6">
              Dominate <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-300">
                The Network
              </span>
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
              We build high-performance, military-grade networking hardware for enthusiasts who refuse to compromise on latency, bandwidth, or aesthetic.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/products/1">
                <Button size="lg" className="w-full sm:w-auto font-bold text-lg">
                  Configure Yours
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-white border-white/20 hover:bg-white/5">
                  View Lineup
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            className="relative hidden lg:block"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/20 rounded-full blur-[120px] -z-10" />
            <img 
              src={heroImg} 
              alt="NetForge AX9000 Flagship Router" 
              className="w-full h-auto drop-shadow-[0_0_50px_rgba(0,255,136,0.3)] filter brightness-110 contrast-125"
            />
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      {stats && (
        <section className="border-b border-white/10 bg-card py-12">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10">
              <div className="text-center px-4">
                <div className="text-4xl font-heading font-black text-white mb-2">{stats.totalProducts}</div>
                <div className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Premium Models</div>
              </div>
              <div className="text-center px-4">
                <div className="text-4xl font-heading font-black text-white mb-2">Wi-Fi 7</div>
                <div className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Latest Tech</div>
              </div>
              <div className="text-center px-4">
                <div className="text-4xl font-heading font-black text-white mb-2">&lt;1ms</div>
                <div className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Latency Goal</div>
              </div>
              <div className="text-center px-4">
                <div className="text-4xl font-heading font-black text-white mb-2">{stats.avgRating.toFixed(1)}/5</div>
                <div className="text-xs font-heading uppercase tracking-widest text-muted-foreground">Avg Rating</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl md:text-5xl font-heading font-bold uppercase text-white mb-2">Featured Builds</h2>
              <p className="text-muted-foreground">Hand-picked by our network engineers.</p>
            </div>
            <Link href="/products" className="hidden md:inline-flex text-primary font-heading uppercase tracking-widest font-bold hover:text-white transition-colors items-center gap-2">
              View All <span className="text-xl leading-none">→</span>
            </Link>
          </div>

          {featuredLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="aspect-[3/4] bg-white/5 animate-pulse clip-path-slant" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts?.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}
          
          <div className="mt-12 text-center md:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full">View All Products</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Us Strip */}
      <section className="py-24 bg-card border-y border-white/10 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mb-16">
            <h2 className="text-4xl md:text-5xl font-heading font-bold uppercase text-white mb-6">Engineered for Extremes</h2>
            <p className="text-lg text-muted-foreground">Standard consumer routers are built for standard consumers. NetForge is built for those who understand that in the digital world, speed is survival.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <div className="w-12 h-12 border border-primary/50 flex items-center justify-center text-primary clip-path-slant">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h3 className="text-xl font-heading font-bold uppercase text-white">Tri-Band Architecture</h3>
              <p className="text-muted-foreground text-sm">Dedicated bands for gaming traffic ensure your packets never wait in line behind a 4K stream.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 border border-primary/50 flex items-center justify-center text-primary clip-path-slant">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>
              </div>
              <h3 className="text-xl font-heading font-bold uppercase text-white">Military Grade Components</h3>
              <p className="text-muted-foreground text-sm">Oversized heatsinks and industrial-grade capacitors mean zero thermal throttling during intense sessions.</p>
            </div>
            <div className="space-y-4">
              <div className="w-12 h-12 border border-primary/50 flex items-center justify-center text-primary clip-path-slant">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
              </div>
              <h3 className="text-xl font-heading font-bold uppercase text-white">Bespoke Configurator</h3>
              <p className="text-muted-foreground text-sm">Customize firmware, select antenna loadouts, and add premium warranty options at checkout.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden flex items-center justify-center bg-black">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+PHBhdGggZD0iTTAgMGgyMHYyMEgwem0xMCAxMGgxMHYxMEgxMHoiIGZpbGw9IiMxMTEiIGZpbGwtb3BhY2l0eT0iMC41IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiLz48L3N2Zz4=')] opacity-20" />
        <div className="relative z-10 text-center max-w-2xl px-4">
          <h2 className="text-5xl md:text-7xl font-heading font-black uppercase text-white mb-6">Stop Lagging.</h2>
          <p className="text-xl text-muted-foreground mb-10">Deploy a NetForge system and take absolute control of your network environment.</p>
          <Link href="/products/1">
            <Button size="lg" className="h-16 px-12 text-xl shadow-[0_0_30px_rgba(0,255,136,0.3)] hover:shadow-[0_0_50px_rgba(0,255,136,0.5)] transition-shadow">
              Build Your Router
            </Button>
          </Link>
        </div>
      </section>
    </Layout>
  );
}
