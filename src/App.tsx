import { useSmoothScroll } from '@/animations/smoothScroll';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { CheckoutDialog } from '@/components/checkout/CheckoutDialog';
import { ConsentBanner } from '@/components/layout/ConsentBanner';
import { Navbar } from '@/components/layout/Navbar';
import { Preloader } from '@/components/layout/Preloader';
import { QuickView } from '@/components/product/QuickView';
import { Toaster } from '@/components/ui/Toaster';
import { BrandStory } from '@/sections/BrandStory';
import { BurgerBuilder } from '@/sections/BurgerBuilder';
import { BurgerMenu } from '@/sections/BurgerMenu';
import { CinematicTransition } from '@/sections/CinematicTransition';
import { Delivery } from '@/sections/Delivery';
import { Footer } from '@/sections/Footer';
import { Hero } from '@/sections/Hero';
import { IngredientBreakdown } from '@/sections/IngredientBreakdown';
import { PromotionalShowcase } from '@/sections/PromotionalShowcase';
import { SignatureCollection } from '@/sections/SignatureCollection';

export const App = () => {
  useSmoothScroll();
  return (
    <>
      <Preloader />
      <Navbar />
      <main id="main">
        <Hero />
        <SignatureCollection />
        <PromotionalShowcase />
        <BurgerMenu />
        <IngredientBreakdown />
        <BrandStory />
        <CinematicTransition />
        <BurgerBuilder />
        <Delivery />
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutDialog />
      <QuickView />
      <Toaster />
      <ConsentBanner />
    </>
  );
};
