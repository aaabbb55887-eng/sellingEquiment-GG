import { Layout } from "@/components/layout/layout";
import { useParams, useLocation } from "wouter";
import { 
  useGetProduct, 
  useGetProductOptions, 
  useAddCartItem,
  getGetProductQueryKey,
  getGetProductOptionsQueryKey
} from "@workspace/api-client-react";
import { useState, useMemo, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Info } from "lucide-react";
import { useCartState } from "@/hooks/use-cart-state";

export function ProductDetailPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [, setLocation] = useLocation();
  const { setCartId } = useCartState();

  const { data: product, isLoading: productLoading } = useGetProduct(id, { 
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) } 
  });
  
  const { data: optionGroups, isLoading: optionsLoading } = useGetProductOptions(id, {
    query: { enabled: !!id, queryKey: getGetProductOptionsQueryKey(id) }
  });

  const addCartItem = useAddCartItem();

  const [activeImage, setActiveImage] = useState<string>("");
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>({});
  const [activeTab, setActiveTab] = useState<"build" | "specs" | "overview">("build");

  // Initialize defaults
  useEffect(() => {
    if (product && !activeImage) {
      setActiveImage(product.images[0]);
    }
    
    if (optionGroups && Object.keys(selectedOptions).length === 0) {
      const defaults: Record<number, number> = {};
      optionGroups.forEach(group => {
        const defaultOpt = group.options.find(o => o.default) || group.options[0];
        if (defaultOpt) {
          defaults[group.id] = defaultOpt.id;
        }
      });
      setSelectedOptions(defaults);
    }
  }, [product, optionGroups, activeImage, selectedOptions]);

  const handleOptionSelect = (groupId: number, optionId: number) => {
    setSelectedOptions(prev => ({ ...prev, [groupId]: optionId }));
  };

  const currentPrice = useMemo(() => {
    if (!product || !optionGroups) return 0;
    
    let total = product.basePrice;
    
    optionGroups.forEach(group => {
      const selectedId = selectedOptions[group.id];
      if (selectedId) {
        const opt = group.options.find(o => o.id === selectedId);
        if (opt) {
          total += opt.priceDelta;
        }
      }
    });
    
    return total;
  }, [product, optionGroups, selectedOptions]);

  const handleAddToCart = () => {
    if (!product) return;
    
    const optionIds = Object.values(selectedOptions);
    
    addCartItem.mutate({
      data: {
        productId: product.id,
        quantity: 1,
        selectedOptionIds: optionIds
      }
    }, {
      onSuccess: (cart) => {
        setCartId(cart.id);
        setLocation("/cart");
      }
    });
  };

  if (productLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container py-32 text-center">
          <h1 className="text-4xl font-heading font-bold text-white mb-4">Hardware Not Found</h1>
          <p className="text-muted-foreground">The requested configuration could not be located.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Product Header (Mobile only) */}
      <div className="lg:hidden bg-card border-b border-white/10 p-4 sticky top-16 z-40">
        <h1 className="text-2xl font-heading font-bold uppercase text-white truncate">{product.name}</h1>
        <div className="font-mono font-bold text-primary">${currentPrice.toLocaleString()}</div>
      </div>

      <div className="flex flex-col lg:flex-row min-h-[calc(100vh-64px)]">
        {/* Left: Gallery Area */}
        <div className="w-full lg:w-1/2 xl:w-7/12 bg-black relative flex flex-col border-r border-white/10">
          
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 via-black to-black pointer-events-none" />
          
          <div className="flex-1 p-8 lg:p-16 flex items-center justify-center relative min-h-[50vh] lg:min-h-0">
            <AnimatePresence mode="wait">
              <motion.img 
                key={activeImage}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.3 }}
                src={activeImage || product.images[0]} 
                alt={product.name}
                className="w-full h-full max-h-[600px] object-contain drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-10"
              />
            </AnimatePresence>
            
            {product.badge && (
              <div className="absolute top-8 left-8 z-20">
                <Badge className="text-sm px-3 py-1 bg-primary text-black">{product.badge}</Badge>
              </div>
            )}
          </div>

          {/* Thumbnail Rail */}
          <div className="p-4 lg:p-8 bg-black/50 backdrop-blur-sm border-t border-white/5 flex gap-4 overflow-x-auto relative z-20">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImage(img)}
                className={cn(
                  "shrink-0 w-20 h-20 lg:w-24 lg:h-24 border bg-card clip-path-slant transition-all p-2 flex items-center justify-center",
                  activeImage === img 
                    ? "border-primary shadow-[0_0_15px_rgba(0,255,136,0.3)]" 
                    : "border-white/10 opacity-60 hover:opacity-100 hover:border-white/30"
                )}
              >
                <img src={img} alt={`View ${idx+1}`} className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Configurator / Details */}
        <div className="w-full lg:w-1/2 xl:w-5/12 bg-card flex flex-col relative h-[calc(100vh-64px)] lg:sticky lg:top-16">
          
          {/* Header */}
          <div className="p-8 pb-0 hidden lg:block shrink-0">
            <div className="text-muted-foreground font-heading tracking-widest uppercase text-sm mb-2">
              {product.category} Series
            </div>
            <h1 className="text-4xl xl:text-5xl font-heading font-black uppercase text-white leading-tight mb-2">
              {product.name}
            </h1>
            <p className="text-muted-foreground text-sm xl:text-base">{product.shortDescription}</p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-white/10 px-4 lg:px-8 mt-6 shrink-0">
            <button 
              onClick={() => setActiveTab("build")}
              className={cn(
                "py-4 px-6 font-heading uppercase tracking-widest text-sm font-bold border-b-2 transition-colors",
                activeTab === "build" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-white"
              )}
            >
              Configure
            </button>
            <button 
              onClick={() => setActiveTab("overview")}
              className={cn(
                "py-4 px-6 font-heading uppercase tracking-widest text-sm font-bold border-b-2 transition-colors",
                activeTab === "overview" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-white"
              )}
            >
              Overview
            </button>
            <button 
              onClick={() => setActiveTab("specs")}
              className={cn(
                "py-4 px-6 font-heading uppercase tracking-widest text-sm font-bold border-b-2 transition-colors",
                activeTab === "specs" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-white"
              )}
            >
              Specs
            </button>
          </div>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar">
            
            {activeTab === "build" && (
              <div className="space-y-10 pb-24 lg:pb-0">
                {optionsLoading ? (
                  <div className="space-y-8 animate-pulse">
                    {[1,2,3].map(i => (
                      <div key={i}>
                        <div className="h-6 w-32 bg-white/10 mb-4 clip-path-slant-btn"></div>
                        <div className="space-y-3">
                          <div className="h-16 bg-white/5 clip-path-slant"></div>
                          <div className="h-16 bg-white/5 clip-path-slant"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : optionGroups?.map(group => (
                  <div key={group.id} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <h3 className="font-heading font-bold uppercase tracking-widest text-white text-lg">
                        {group.name}
                      </h3>
                    </div>
                    
                    <div className="space-y-3">
                      {group.options.map(option => {
                        const isSelected = selectedOptions[group.id] === option.id;
                        return (
                          <div 
                            key={option.id}
                            onClick={() => handleOptionSelect(group.id, option.id)}
                            className={cn(
                              "relative p-4 border clip-path-slant cursor-pointer transition-all group overflow-hidden",
                              isSelected 
                                ? "border-primary bg-primary/5" 
                                : "border-white/10 bg-black hover:border-white/30 hover:bg-white/5"
                            )}
                          >
                            <div className="flex justify-between items-start mb-1 relative z-10">
                              <div className="flex items-center gap-3">
                                <div className={cn(
                                  "w-5 h-5 border rounded-full flex items-center justify-center shrink-0",
                                  isSelected ? "border-primary bg-primary" : "border-white/30"
                                )}>
                                  {isSelected && <Check className="w-3 h-3 text-black" strokeWidth={3} />}
                                </div>
                                <span className={cn(
                                  "font-bold transition-colors",
                                  isSelected ? "text-white" : "text-muted-foreground group-hover:text-white"
                                )}>
                                  {option.label}
                                </span>
                              </div>
                              <span className="font-mono text-sm text-white">
                                {option.priceDelta > 0 ? `+$${option.priceDelta}` : option.priceDelta < 0 ? `-$${Math.abs(option.priceDelta)}` : 'Included'}
                              </span>
                            </div>
                            
                            {option.description && (
                              <div className="pl-8 text-xs text-muted-foreground mt-2 relative z-10">
                                {option.description}
                              </div>
                            )}
                            
                            {isSelected && (
                              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-[30px] rounded-full pointer-events-none" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "overview" && (
              <div className="prose prose-invert prose-p:text-muted-foreground prose-headings:font-heading prose-headings:uppercase prose-headings:tracking-wider max-w-none pb-24 lg:pb-0">
                <h2 className="text-2xl text-white">Engineering Philosophy</h2>
                <div dangerouslySetInnerHTML={{ __html: product.description.replace(/\n/g, '<br/>') }} />
              </div>
            )}

            {activeTab === "specs" && (
              <div className="pb-24 lg:pb-0">
                <table className="w-full text-left border-collapse">
                  <tbody>
                    {product.specs.map((spec, i) => (
                      <tr key={i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <th className="py-4 px-2 font-heading uppercase tracking-widest text-muted-foreground text-sm font-normal w-1/3">
                          {spec.label}
                        </th>
                        <td className="py-4 px-2 text-white font-mono text-sm">
                          {spec.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>

          {/* Action Bar (Sticky Bottom) */}
          <div className="border-t border-white/10 bg-background/95 backdrop-blur-xl p-4 lg:p-8 shrink-0 flex items-center justify-between sticky bottom-0 z-30 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
            <div>
              <div className="text-xs font-heading uppercase tracking-widest text-muted-foreground mb-1">Total Configuration</div>
              <div className="font-mono text-3xl lg:text-4xl font-bold text-white">${currentPrice.toLocaleString()}</div>
            </div>
            <Button 
              size="lg" 
              className="px-8 lg:px-12 text-lg shadow-[0_0_20px_rgba(0,255,136,0.2)] hover:shadow-[0_0_30px_rgba(0,255,136,0.4)]"
              onClick={handleAddToCart}
              disabled={addCartItem.isPending}
            >
              {addCartItem.isPending ? 'Deploying...' : 'Add to Cart'}
            </Button>
          </div>

        </div>
      </div>
    </Layout>
  );
}
