import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useState } from "react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartState } from "@/hooks/use-cart-state";

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { cartId } = useCartState();
  const { data: cart } = useGetCart({ query: { enabled: !!cartId, queryKey: getGetCartQueryKey() } });

  const navLinks = [
    { label: "Products", href: "/products" },
    { label: "Configure", href: "/products/1" }, // Defaulting to an ID for direct configurator
    { label: "Compare", href: "/products" },
    { label: "Support", href: "/" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-20 md:h-24 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <img
            src="/attached_assets/dragon-logo_no_bg.png"
            alt="Dragon logo"
            className="w-14 h-14 md:w-[72px] md:h-[72px] object-contain drop-shadow-[0_0_10px_rgba(90,176,224,0.55)] group-hover:drop-shadow-[0_0_22px_rgba(90,176,224,0.9)] transition-all duration-300"
          />
          <span className="font-heading font-bold text-3xl md:text-4xl tracking-widest uppercase text-white group-hover:text-primary transition-colors [text-shadow:0_0_18px_rgba(90,176,224,0.35)]">
            NetForge
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.label} 
              href={link.href}
              className={`font-heading uppercase tracking-widest text-sm font-semibold transition-colors hover:text-primary ${
                location.startsWith(link.href) && link.href !== '/' ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/cart" className="relative p-2 text-muted-foreground hover:text-primary transition-colors">
            <ShoppingCart className="w-5 h-5" />
            {cart && cart.itemCount > 0 && (
              <span className="absolute top-0 right-0 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center rounded-full">
                {cart.itemCount}
              </span>
            )}
          </Link>
          
          <button 
            className="md:hidden p-2 text-muted-foreground hover:text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-white/10 bg-background absolute top-full left-0 w-full">
          <nav className="flex flex-col p-4">
            {navLinks.map((link) => (
              <Link 
                key={link.label} 
                href={link.href}
                className="py-4 font-heading uppercase tracking-widest text-lg font-semibold text-muted-foreground hover:text-primary border-b border-white/5 last:border-0"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
