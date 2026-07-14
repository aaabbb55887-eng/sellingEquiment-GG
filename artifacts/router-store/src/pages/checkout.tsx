import { Layout } from "@/components/layout/layout";
import { useCartState } from "@/hooks/use-cart-state";
import { useGetCart, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldAlert } from "lucide-react";

const checkoutSchema = z.object({
  firstName: z.string().min(2, "Required"),
  lastName: z.string().min(2, "Required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(10, "Required"),
  address: z.string().min(5, "Required"),
  city: z.string().min(2, "Required"),
  state: z.string().min(2, "Required"),
  zip: z.string().min(4, "Required"),
  country: z.string().min(2, "Required"),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

export function CheckoutPage() {
  const { cartId, clearCartId } = useCartState();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: cart, isLoading } = useGetCart({ 
    query: { enabled: !!cartId, queryKey: getGetCartQueryKey() } 
  });

  const createOrder = useCreateOrder();

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zip: "",
      country: "US",
    }
  });

  if (!cartId || (!isLoading && (!cart || cart.items.length === 0))) {
    setLocation("/cart");
    return null;
  }

  const onSubmit = (data: CheckoutValues) => {
    if (!cartId) return;

    createOrder.mutate({
      data: {
        cartId: cartId,
        customer: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          phone: data.phone
        },
        shipping: {
          address: data.address,
          city: data.city,
          state: data.state,
          zip: data.zip,
          country: data.country
        }
      }
    }, {
      onSuccess: (order) => {
        clearCartId();
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        setLocation(`/order/${order.id}`);
      }
    });
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 lg:py-20 max-w-7xl">
        
        <div className="flex items-center gap-4 mb-12">
          <ShieldAlert className="w-10 h-10 text-primary" />
          <div>
            <h1 className="text-3xl font-heading font-black uppercase text-white">Secure Checkout</h1>
            <p className="text-muted-foreground font-mono text-sm">256-bit Encrypted Session</p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          
          {/* Form */}
          <div className="flex-1 order-2 lg:order-1">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
                
                {/* Contact Info */}
                <div className="bg-card border border-white/10 p-6 lg:p-8 clip-path-slant">
                  <h2 className="text-xl font-heading font-bold uppercase tracking-widest text-white mb-6 border-b border-white/10 pb-4">
                    01. Operator Credentials
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="firstName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">First Name</FormLabel>
                        <FormControl>
                          <Input placeholder="John" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="lastName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">Last Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="email" render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">Email Address</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="john@example.com" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="phone" render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">Comm Link (Phone)</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="+1 (555) 000-0000" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Shipping Info */}
                <div className="bg-card border border-white/10 p-6 lg:p-8 clip-path-slant">
                  <h2 className="text-xl font-heading font-bold uppercase tracking-widest text-white mb-6 border-b border-white/10 pb-4">
                    02. Deployment Coordinates
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="address" render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">Street Address</FormLabel>
                        <FormControl>
                          <Input placeholder="123 Network Way" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="city" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">City</FormLabel>
                        <FormControl>
                          <Input placeholder="San Francisco" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="state" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">State/Province</FormLabel>
                        <FormControl>
                          <Input placeholder="CA" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="zip" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">Postal Code</FormLabel>
                        <FormControl>
                          <Input placeholder="94105" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={form.control} name="country" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-heading uppercase tracking-widest text-muted-foreground">Country</FormLabel>
                        <FormControl>
                          <Input placeholder="US" className="bg-black border-white/10 focus-visible:ring-primary rounded-none" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                <div className="bg-black border border-primary/20 p-6 flex items-center justify-between">
                  <div className="font-heading uppercase tracking-widest text-muted-foreground">
                    Payment Gateway (Demo Mode)
                  </div>
                  <div className="text-primary font-mono text-sm">Bypass Active</div>
                </div>

                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full h-16 text-xl"
                  disabled={createOrder.isPending}
                >
                  {createOrder.isPending ? 'Initiating Deployment...' : 'Authorize Payload Drop'}
                </Button>
                
              </form>
            </Form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="w-full lg:w-[400px] shrink-0 order-1 lg:order-2">
            <div className="bg-card border border-white/10 p-6 lg:p-8 clip-path-slant sticky top-24">
              <h3 className="font-heading font-bold uppercase tracking-widest text-xl text-white mb-6 border-b border-white/10 pb-4">
                Manifest Summary
              </h3>
              
              {cart && (
                <div className="space-y-6 mb-8">
                  {cart.items.map(item => (
                    <div key={item.id} className="flex gap-4">
                      <div className="w-16 h-16 bg-black border border-white/5 flex items-center justify-center p-2 shrink-0">
                        <img src={item.productImage} alt={item.productName} className="object-contain max-h-full" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-heading font-bold uppercase text-white truncate max-w-[200px]">{item.productName}</h4>
                        <div className="text-xs text-muted-foreground mt-1">Qty: {item.quantity}</div>
                        <div className="font-mono text-sm text-white mt-1">${(item.unitPrice * item.quantity).toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 font-mono text-sm border-t border-white/10 pt-6 mb-6">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="text-white">${cart?.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Express Shipping</span>
                  <span className="text-white">$0.00</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Tax (8%)</span>
                  <span className="text-white">${((cart?.subtotal || 0) * 0.08).toLocaleString()}</span>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6 flex justify-between items-end">
                <span className="font-heading uppercase tracking-widest text-muted-foreground">Total Authorized</span>
                <span className="text-3xl text-white font-bold font-mono">${((cart?.subtotal || 0) * 1.08).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
