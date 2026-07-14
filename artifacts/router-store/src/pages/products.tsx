import { Layout } from "@/components/layout/layout";
import { ProductCard } from "@/components/product-card";
import { useListProducts, useGetProductStats } from "@workspace/api-client-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);
  
  const { data: products, isLoading } = useListProducts({ category: activeCategory });
  const { data: stats } = useGetProductStats();

  return (
    <Layout>
      {/* Header */}
      <div className="bg-card border-b border-white/10 pt-24 pb-12">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl md:text-7xl font-heading font-black uppercase text-white mb-6">
            The Armory
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl">
            Select your weapon. Every piece of hardware below has been stress-tested for maximum throughput and reliability.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Filters Sidebar */}
          <div className="w-full md:w-64 shrink-0 space-y-8">
            <div>
              <h3 className="font-heading font-bold uppercase tracking-widest text-white mb-4 border-b border-white/10 pb-2">
                Categories
              </h3>
              <div className="space-y-2">
                <button
                  onClick={() => setActiveCategory(undefined)}
                  className={cn(
                    "block w-full text-left font-heading uppercase tracking-wider text-sm py-2 px-3 transition-colors clip-path-slant-btn",
                    activeCategory === undefined 
                      ? "bg-primary text-black font-bold" 
                      : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  All Hardware
                </button>
                {stats?.categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "block w-full text-left font-heading uppercase tracking-wider text-sm py-2 px-3 transition-colors clip-path-slant-btn",
                      activeCategory === cat 
                        ? "bg-primary text-black font-bold" 
                        : "text-muted-foreground hover:bg-white/5 hover:text-white"
                    )}
                  >
                    {cat} Series
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="flex-1">
            <div className="mb-6 flex justify-between items-center">
              <div className="text-muted-foreground text-sm font-mono">
                Showing {products?.length || 0} result{products?.length !== 1 ? 's' : ''}
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="aspect-[3/4] bg-white/5 animate-pulse clip-path-slant" />
                ))}
              </div>
            ) : products && products.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product, idx) => (
                  <ProductCard key={product.id} product={product} index={idx} />
                ))}
              </div>
            ) : (
              <div className="py-24 text-center border border-white/10 bg-white/5 clip-path-slant">
                <h3 className="text-2xl font-heading font-bold uppercase text-white mb-2">No hardware found</h3>
                <p className="text-muted-foreground">Try adjusting your filters.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
