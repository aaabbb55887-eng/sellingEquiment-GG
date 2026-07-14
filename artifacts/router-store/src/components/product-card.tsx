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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      className="group block relative"
    >
      <Link href={`/products/${product.id}`} className="block h-full border border-white/10 bg-card hover:border-primary/50 transition-colors clip-path-slant relative overflow-hidden">
        
        {/* Badges */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
          {product.badge && (
            <Badge className="bg-primary text-black pointer-events-none">
              {product.badge}
            </Badge>
          )}
          {product.featured && (
            <Badge variant="secondary" className="bg-white/10 text-white backdrop-blur-sm border-0 pointer-events-none">
              Featured
            </Badge>
          )}
        </div>

        {/* Image */}
        <div className="aspect-square p-8 bg-gradient-to-b from-white/5 to-transparent flex items-center justify-center relative">
          <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <img 
            src={product.images[0]} 
            alt={product.name} 
            className="object-contain w-full h-full drop-shadow-2xl transform group-hover:scale-110 transition-transform duration-700 ease-out z-10"
          />
        </div>

        {/* Content */}
        <div className="p-6 border-t border-white/5 relative z-20 bg-card">
          <div className="text-muted-foreground font-heading tracking-widest uppercase text-xs mb-2">
            {product.category}
          </div>
          <h3 className="font-heading font-bold text-2xl uppercase tracking-wide text-white mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-6 h-10">
            {product.shortDescription}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="font-mono text-xl font-bold text-white">
              ${product.basePrice.toLocaleString()}
            </span>
            <span className="font-heading text-sm font-bold uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-x-4 group-hover:translate-x-0 duration-300">
              Configure →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
