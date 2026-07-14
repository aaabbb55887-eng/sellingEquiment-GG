import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black pt-16 pb-8 text-muted-foreground">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-primary clip-path-slant-btn flex items-center justify-center text-black font-heading font-bold text-xl leading-none">
                N
              </div>
              <span className="font-heading font-bold text-2xl tracking-widest uppercase text-white">
                NetForge
              </span>
            </Link>
            <p className="text-sm max-w-xs">
              Military-grade networking hardware for those who demand the absolute best in wireless performance. No compromises.
            </p>
          </div>
          
          <div>
            <h4 className="font-heading uppercase tracking-widest text-white mb-6">Hardware</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/products" className="hover:text-primary transition-colors">All Routers</Link></li>
              <li><Link href="/products?category=gaming" className="hover:text-primary transition-colors">Gaming Series</Link></li>
              <li><Link href="/products?category=mesh" className="hover:text-primary transition-colors">Mesh Systems</Link></li>
              <li><Link href="/products?category=enterprise" className="hover:text-primary transition-colors">Enterprise</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading uppercase tracking-widest text-white mb-6">Support</h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="#" className="hover:text-primary transition-colors">Drivers & Firmware</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Installation Guides</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Warranty Info</Link></li>
              <li><Link href="#" className="hover:text-primary transition-colors">Contact Us</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-heading uppercase tracking-widest text-white mb-6">Stay Connected</h4>
            <p className="text-sm mb-4">Join our newsletter for early access to new drops.</p>
            <div className="flex gap-2">
              <input 
                type="email" 
                placeholder="EMAIL ADDRESS" 
                className="bg-white/5 border border-white/10 px-4 py-2 text-sm w-full focus:outline-none focus:border-primary transition-colors font-heading uppercase tracking-wider"
              />
              <button className="bg-primary text-black px-4 font-heading uppercase tracking-widest font-bold hover:bg-primary/80 transition-colors clip-path-slant-btn">
                Join
              </button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
          <p>© {new Date().getFullYear()} NETFORGE SYSTEMS. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-white transition-colors">PRIVACY POLICY</Link>
            <Link href="#" className="hover:text-white transition-colors">TERMS OF SERVICE</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
