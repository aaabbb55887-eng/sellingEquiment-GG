import { Route, Switch, Router as WouterRouter } from 'wouter';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

import { CartProvider } from '@/hooks/use-cart-state';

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
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/admin/products" component={AdminProducts} />
        <Route path="/admin/products/new" component={AdminProductForm} />
        <Route path="/admin/products/:id/edit" component={AdminProductForm} />
        <Route path="/admin/products/:id/options" component={AdminOptions} />
        <Route path="/admin/settings" component={AdminSettings} />
        <Route path="/admin/orders" component={AdminOrders} />
      </Switch>
    </AdminLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/admin" component={AdminRouter} />
      <Route path="/admin/:rest*" component={AdminRouter} />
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
