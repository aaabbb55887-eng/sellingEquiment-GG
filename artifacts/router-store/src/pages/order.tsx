import { Layout } from "@/components/layout/layout";
import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { CheckCircle, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

export function OrderPage() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  
  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      </Layout>
    );
  }

  if (!order) {
    return (
      <Layout>
        <div className="container py-32 text-center">
          <ShieldAlert className="w-16 h-16 text-destructive mx-auto mb-6" />
          <h1 className="text-4xl font-heading font-bold text-white mb-4">Transmission Lost</h1>
          <p className="text-muted-foreground">Could not locate order coordinates.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-16 lg:py-24 max-w-4xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-24 h-24 bg-primary/10 border border-primary text-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(0,255,136,0.2)]">
            <CheckCircle className="w-12 h-12" />
          </div>
          <h1 className="text-5xl md:text-7xl font-heading font-black uppercase text-white mb-4">
            Deployment <span className="text-primary">Authorized</span>
          </h1>
          <p className="text-xl text-muted-foreground font-mono">
            Transaction ID: {order.id.toString().padStart(8, '0')}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Operator Intel */}
          <div className="bg-card border border-white/10 p-8 clip-path-slant">
            <h3 className="font-heading font-bold uppercase tracking-widest text-xl text-white mb-6 border-b border-white/10 pb-4">
              Operator Intel
            </h3>
            <div className="space-y-4 font-mono text-sm text-muted-foreground">
              <div>
                <strong className="text-white">Name:</strong> {order.customer.firstName} {order.customer.lastName}
              </div>
              <div>
                <strong className="text-white">Comms:</strong> {order.customer.email}<br/>{order.customer.phone}
              </div>
              <div>
                <strong className="text-white">Drop Zone:</strong><br/>
                {order.shipping.address}<br/>
                {order.shipping.city}, {order.shipping.state} {order.shipping.zip}<br/>
                {order.shipping.country}
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="bg-card border border-white/10 p-8 clip-path-slant flex flex-col justify-between">
            <div>
              <h3 className="font-heading font-bold uppercase tracking-widest text-xl text-white mb-6 border-b border-white/10 pb-4">
                Logistics Status
              </h3>
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-4 h-4 bg-primary rounded-full shadow-[0_0_10px_rgba(0,255,136,0.5)]" />
                  <div className="font-mono text-sm text-white">Order Received</div>
                </div>
                <div className="flex items-center gap-4 opacity-50">
                  <div className="w-4 h-4 border-2 border-white/50 rounded-full" />
                  <div className="font-mono text-sm text-white">Assembly & Testing</div>
                </div>
                <div className="flex items-center gap-4 opacity-50">
                  <div className="w-4 h-4 border-2 border-white/50 rounded-full" />
                  <div className="font-mono text-sm text-white">In Transit</div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-white/10 flex justify-between items-end font-mono">
              <span className="text-muted-foreground">Amount Paid</span>
              <span className="text-2xl text-white font-bold">${order.total.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-card border border-white/10 p-8 clip-path-slant mb-12">
          <h3 className="font-heading font-bold uppercase tracking-widest text-xl text-white mb-6 border-b border-white/10 pb-4">
            Hardware Manifest
          </h3>
          <div className="space-y-6">
            {order.items.map(item => (
              <div key={item.id} className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className="w-20 h-20 bg-black p-2 border border-white/5 shrink-0">
                  <img src={item.productImage} alt={item.productName} className="object-contain w-full h-full" />
                </div>
                <div className="flex-1">
                  <h4 className="font-heading font-bold uppercase text-white text-lg">{item.productName}</h4>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm">
                    {item.selectedOptions.map((opt, i) => (
                      <span key={i} className="text-muted-foreground font-mono">
                        {opt.groupName}: <span className="text-white/80">{opt.optionLabel}</span>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="font-mono text-white text-right">
                  <div className="text-muted-foreground text-xs mb-1">Qty: {item.quantity}</div>
                  <div>${(item.unitPrice * item.quantity).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link href="/">
            <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10">
              Return to Base
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
