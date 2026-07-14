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

  const isActive = (href: string) => href !== "/" && location.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/8 bg-black/80 backdrop-blur-xl">
      {/* Top hairline */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      <div className="container mx-auto px-4 md:px-6 lg:px-12 h-20 md:h-24 flex items-center justify-between gap-4">

        {/* ── Logo ── */}
        <Link href="/" className="flex items-center gap-3 md:gap-4 group flex-none">
          {/* Dragon badge */}
          <div className="relative flex-none">
            {/* Outer glow ring — animates on hover */}
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-md opacity-60 group-hover:opacity-100 group-hover:bg-primary/35 transition-all duration-500 scale-110" />
            {/* Spinning border ring */}
            <div
              className="absolute inset-[-3px] rounded-full opacity-40 group-hover:opacity-80 transition-opacity duration-500"
              style={{
                background: "conic-gradient(from 0deg, transparent 0%, #5ab0e0 25%, transparent 50%, #5ab0e0 75%, transparent 100%)",
                animation: "spin 6s linear infinite",
              }}
            />
            {/* Static backing ring */}
            <div className="absolute inset-[-2px] rounded-full border border-white/10" />
            {/* Image */}
            <div className="relative w-12 h-12 md:w-16 md:h-16 lg:w-[72px] lg:h-[72px] rounded-full overflow-hidden border border-white/10">
              <img
                src="/attached_assets/photo_2026-07-14_19-05-10_1784037737603.jpg"
                alt="NetForge dragon"
                className="w-full h-full object-cover object-center scale-[1.08] group-hover:scale-[1.15] transition-transform duration-500"
              />
              {/* Inner vignette so edges blend into dark header */}
              <div className="absolute inset-0 rounded-full shadow-[inset_0_0_14px_rgba(0,0,0,0.7)] pointer-events-none" />
            </div>
          </div>

          {/* Wordmark */}
          <div className="flex flex-col leading-none">
            <span className="font-heading font-black text-xl md:text-2xl lg:text-3xl tracking-[0.1em] uppercase text-white group-hover:text-primary transition-colors duration-200"
              style={{ textShadow: "0 0 20px rgba(90,176,224,0.25)" }}>
              NetForge
            </span>
            <span className="font-heading font-semibold text-[9px] md:text-[10px] tracking-[0.28em] uppercase text-primary/70 group-hover:text-primary transition-colors duration-200 mt-0.5">
              IT Store
            </span>
          </div>
        </Link>

        {/* ── Desktop Nav ── */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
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

        {/* ── Right actions ── */}
        <div className="flex items-center gap-1">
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

      {/* ── Mobile Nav ── */}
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

      {/* Spin keyframe */}
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </header>
  );
}
