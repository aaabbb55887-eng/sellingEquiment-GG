import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { setDefaultHeaders } from '@workspace/api-client-react';

import { CartProvider } from '@/hooks/use-cart-state';

// Generate a per-browser session key and attach it to every API request so
// the server can scope cart and order access to the correct user session.
const SESSION_KEY_STORAGE = 'netforge_session_key';
function getOrCreateSessionKey(): string {
  let key = localStorage.getItem(SESSION_KEY_STORAGE);
  if (!key) {
    key = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY_STORAGE, key);
  }
  return key;
}
setDefaultHeaders({ 'x-session-key': getOrCreateSessionKey() });

import { HomePage } from '@/pages/home';
import { ProductsPage } from '@/pages/products';
import { ProductDetailPage } from '@/pages/product-detail';
import { CartPage } from '@/pages/cart';
import { CheckoutPage } from '@/pages/checkout';
import { OrderPage } from '@/pages/order';
import NotFound from '@/pages/not-found';

import { AdminLayout } from '@/pages/admin/layout';
import { AdminDashboard } from '@/pages/admin/index';
import { AdminProducts } from '@/pages/admin/products';
import { AdminProductForm } from '@/pages/admin/product-form';
import { AdminOptions } from '@/pages/admin/options';
import { AdminSettings } from '@/pages/admin/settings';
import { AdminOrders } from '@/pages/admin/orders';

const queryClient = new QueryClient();

function AdminRouter() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/" component={AdminDashboard} />
        <Route path="/products" component={AdminProducts} />
        <Route path="/products/new" component={AdminProductForm} />
        <Route path="/products/:id/edit" component={AdminProductForm} />
        <Route path="/products/:id/options" component={AdminOptions} />
        <Route path="/settings" component={AdminSettings} />
        <Route path="/orders" component={AdminOrders} />
      </Switch>
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/admin" nest>
        <AdminRouter />
      </Route>
      <Route path="/" component={HomePage} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/products/:id" component={ProductDetailPage} />
      <Route path="/cart" component={CartPage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/order/:id" component={OrderPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
