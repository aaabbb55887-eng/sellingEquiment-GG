import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useGetFeaturedProducts, useGetProductStats } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { HeroBanner } from "@/components/hero-banner";

export function HomePage() {
  const { data: featuredProducts, isLoading: featuredLoading } = useGetFeaturedProducts();
  const { data: stats } = useGetProductStats();

  return (
    <Layout>
      {/* Hero Banner */}
      <HeroBanner products={featuredProducts} isLoading={featuredLoading} />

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
