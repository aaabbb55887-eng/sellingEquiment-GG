import { Layout } from "@/components/layout/layout";
import { Link } from "wouter";
import { useCartState } from "@/hooks/use-cart-state";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2, ShieldCheck, ArrowRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export function CartPage() {
  const { cartId } = useCartState();
  const queryClient = useQueryClient();
  
  const { data: cart, isLoading } = useGetCart({ 
    query: { enabled: !!cartId, queryKey: getGetCartQueryKey() } 
  });
  
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  const handleUpdateQuantity = (itemId: number, currentQty: number, delta: number) => {
    const newQty = currentQty + delta;
    if (newQty < 1) return;
    
    updateItem.mutate({
      itemId,
      data: { quantity: newQty }
    }, {
      onSuccess: (newCart) => {
        queryClient.setQueryData(getGetCartQueryKey(), newCart);
      }
    });
  };

  const handleRemove = (itemId: number) => {
    removeItem.mutate({ itemId }, {
      onSuccess: (newCart) => {
        queryClient.setQueryData(getGetCartQueryKey(), newCart);
      }
    });
  };

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 lg:py-24 max-w-6xl">
        <h1 className="text-4xl lg:text-6xl font-heading font-black uppercase text-white mb-12 border-b border-white/10 pb-6">
          System Payload
        </h1>

        {isLoading ? (
          <div className="animate-pulse space-y-8">
            <div className="h-32 bg-white/5 clip-path-slant"></div>
            <div className="h-32 bg-white/5 clip-path-slant"></div>
          </div>
        ) : isEmpty ? (
          <div className="text-center py-24 bg-card border border-white/10 clip-path-slant">
            <div className="w-20 h-20 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6 text-muted-foreground">
              <Trash2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-heading font-bold uppercase text-white mb-4">Payload Empty</h2>
            <p className="text-muted-foreground mb-8">Your configuration queue is clear. Time to build.</p>
            <Link href="/products">
              <Button size="lg">Browse Hardware</Button>
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Cart Items */}
            <div className="flex-1 space-y-6">
              {cart.items.map(item => (
                <div key={item.id} className="bg-card border border-white/10 clip-path-slant flex flex-col sm:flex-row overflow-hidden group">
                  <div className="sm:w-48 bg-black p-4 flex items-center justify-center border-b sm:border-b-0 sm:border-r border-white/5 shrink-0 relative">
                    <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <img src={item.productImage} alt={item.productName} className="w-full h-auto object-contain max-h-32 drop-shadow-xl relative z-10" />
                  </div>
                  
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-2">
                      <Link href={`/products/${item.productId}`} className="hover:text-primary transition-colors">
                        <h3 className="text-2xl font-heading font-bold uppercase text-white">{item.productName}</h3>
                      </Link>
                      <button 
                        onClick={() => handleRemove(item.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors p-2 -mr-2 -mt-2"
                        title="Remove item"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="space-y-1 mb-6 flex-1">
                      {item.selectedOptions.map((opt, i) => (
                        <div key={i} className="text-sm flex items-start">
                          <span className="text-muted-foreground font-mono text-xs w-24 shrink-0">{opt.groupName}:</span>
                          <span className="text-white/80">{opt.optionLabel}</span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="flex items-end justify-between mt-auto">
                      <div className="flex items-center gap-1 border border-white/10 bg-black p-1 clip-path-slant-btn">
                        <button 
                          className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity, -1)}
                          disabled={item.quantity <= 1 || updateItem.isPending}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-mono font-bold text-white">
                          {item.quantity}
                        </span>
                        <button 
                          className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-white hover:bg-white/5 transition-colors"
                          onClick={() => handleUpdateQuantity(item.id, item.quantity, 1)}
                          disabled={updateItem.isPending}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground font-mono mb-1">Unit: ${item.unitPrice.toLocaleString()}</div>
                        <div className="font-mono text-2xl font-bold text-white">
                          ${(item.unitPrice * item.quantity).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary Sidebar */}
            <div className="w-full lg:w-[380px] shrink-0">
              <div className="bg-card border border-white/10 p-8 clip-path-slant sticky top-24">
                <h3 className="font-heading font-bold uppercase tracking-widest text-xl text-white mb-6 border-b border-white/10 pb-4">
                  Logistics
                </h3>
                
                <div className="space-y-4 font-mono text-sm mb-8">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Hardware Subtotal</span>
                    <span className="text-white">${cart.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Shipping</span>
                    <span className="text-primary uppercase">Calculated at Checkout</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground pb-4 border-b border-white/5">
                    <span>Est. Tax</span>
                    <span className="text-white">${(cart.subtotal * 0.08).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-end pt-2">
                    <span className="font-heading uppercase tracking-widest text-muted-foreground font-bold">Estimated Total</span>
                    <span className="text-3xl text-white font-bold">${(cart.subtotal * 1.08).toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-4 bg-primary/10 border border-primary/20 text-primary mb-8 clip-path-slant-btn">
                  <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-xs leading-relaxed">
                    All custom configurations include our lifetime technical support and 3-year advanced replacement warranty.
                  </p>
                </div>

                <Link href="/checkout">
                  <Button size="lg" className="w-full text-lg h-14 group">
                    Proceed to Deployment
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </Link>
                
                <div className="text-center mt-4">
                  <Link href="/products" className="text-xs font-heading uppercase tracking-widest text-muted-foreground hover:text-white transition-colors">
                    Return to Armory
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
