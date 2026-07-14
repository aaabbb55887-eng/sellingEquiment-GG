import { Layout } from "@/components/layout/layout";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center container mx-auto px-4">
        <div className="text-center max-w-md">
          <div className="text-[12rem] font-heading font-black leading-none text-white/5 mb-8 tracking-tighter mix-blend-difference">
            404
          </div>
          <h1 className="text-4xl font-heading font-bold uppercase text-white mb-4">Sector Offline</h1>
          <p className="text-muted-foreground mb-8">
            The coordinates you requested do not exist in our network. Return to base and recalibrate.
          </p>
          <Link href="/">
            <Button size="lg" className="px-8">
              Return to Base
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
