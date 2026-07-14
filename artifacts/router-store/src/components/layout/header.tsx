import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useState } from "react";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartState } from "@/hooks/use-cart-state";
import { motion, AnimatePresence } from "framer-motion";

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const { cartId } = useCartState();
  const { data: cart } = useGetCart({ query: { enabled: !!cartId, queryKey: getGetCartQueryKey() } });

  const navLinks = [
    { label: "Products", href: "/products" },
    { label: "Configure", href: "/products/1" },
    { label: "Compare", href: "/products" },
    { label: "Support", href: "/" },
  ];

  const isActive = (href: string) =>
    href !== "/" && location.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/8 bg-black/70 backdrop-blur-xl">
      {/* Top hairline accent */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="container mx-auto px-6 lg:px-12 h-16 md:h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group flex-none">
          <img
            src="/attached_assets/dragon-logo_no_bg.png"
            alt="NetForge"
            className="w-10 h-10 md:w-12 md:h-12 object-contain drop-shadow-[0_0_10px_rgba(90,176,224,0.5)] group-hover:drop-shadow-[0_0_20px_rgba(90,176,224,0.9)] transition-all duration-300"
          />
          <span className="font-heading font-black text-2xl md:text-3xl tracking-[0.12em] uppercase text-white group-hover:text-primary transition-colors duration-200">
            NetForge
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`relative font-heading uppercase tracking-[0.14em] text-xs font-semibold transition-colors duration-200 hover:text-white pb-0.5 ${
                isActive(link.href) ? "text-primary" : "text-white/45"
              }`}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute bottom-0 left-0 right-0 h-px bg-primary" />
              )}
            </Link>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            className="relative p-2.5 text-white/40 hover:text-white transition-colors duration-200"
          >
            <ShoppingCart className="w-5 h-5" />
            <AnimatePresence>
              {cart && cart.itemCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute top-1 right-1 w-4 h-4 bg-primary text-black text-[10px] font-black flex items-center justify-center rounded-full leading-none"
                >
                  {cart.itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            className="md:hidden p-2.5 text-white/40 hover:text-white transition-colors"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-white/8 bg-black/95 overflow-hidden"
          >
            <nav className="flex flex-col px-6 py-2">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className={`py-4 font-heading uppercase tracking-[0.14em] text-sm font-semibold border-b border-white/5 last:border-0 transition-colors duration-200 ${
                    isActive(link.href) ? "text-primary" : "text-white/50 hover:text-white"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
