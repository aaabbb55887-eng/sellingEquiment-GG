import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="group block relative"
    >
      <Link
        href={`/products/${product.id}`}
        className="block h-full border border-white/10 bg-card hover:border-primary/40 transition-all duration-300 relative overflow-hidden"
      >
        {/* Hover glow overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-10" />

        {/* Top-left corner accent on hover */}
        <div className="absolute top-0 left-0 w-8 h-[2px] bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left z-20" />
        <div className="absolute top-0 left-0 h-8 w-[2px] bg-primary scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top z-20" />

        {/* Badges */}
        <div className="absolute top-4 left-4 z-20 flex flex-col gap-1.5">
          {product.badge && (
            <Badge className="bg-primary text-black text-[10px] font-heading tracking-widest uppercase px-2 py-0.5 pointer-events-none">
              {product.badge}
            </Badge>
          )}
          {product.featured && !product.badge && (
            <Badge variant="secondary" className="bg-white/10 text-white/70 text-[10px] font-heading tracking-widest uppercase px-2 py-0.5 backdrop-blur-sm border-0 pointer-events-none">
              Featured
            </Badge>
          )}
        </div>

        {/* Image */}
        <div className="aspect-square p-8 bg-gradient-to-b from-white/[0.03] to-transparent flex items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/8 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <img
            src={product.images[0]}
            alt={product.name}
            className="object-contain w-full h-full drop-shadow-2xl transform group-hover:scale-[1.07] transition-transform duration-700 ease-out z-10 relative"
          />
        </div>

        {/* Content */}
        <div className="p-5 border-t border-white/8 relative z-20 bg-card">
          <div className="text-[10px] font-heading tracking-[0.18em] uppercase text-primary/60 mb-1.5">
            {product.category}
          </div>
          <h3 className="font-heading font-bold text-xl uppercase tracking-wide text-white mb-2 group-hover:text-primary transition-colors duration-200 leading-tight">
            {product.name}
          </h3>
          <p className="text-[13px] text-muted-foreground line-clamp-2 mb-5 leading-relaxed">
            {product.shortDescription}
          </p>

          <div className="flex items-center justify-between">
            <span className="font-mono text-xl font-bold text-white">
              ${product.basePrice.toLocaleString()}
            </span>
            <span className="text-[11px] font-heading font-bold uppercase tracking-[0.15em] text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-3 group-hover:translate-x-0">
              Configure <span>→</span>
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
