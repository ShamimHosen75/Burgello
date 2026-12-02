import { getProduct } from '@/data/products';
import { track } from '@/services/analytics';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';

/** Adds a menu product to the cart with toast + bag feedback. Returns success. */
export const useAddToCart = () => {
  const addProduct = useCartStore((s) => s.addProduct);
  const { toast, openCart, pulseBag } = useUiStore.getState();
  return (productId: string, quantity = 1, options: { openCart?: boolean } = {}): boolean => {
    const product = getProduct(productId);
    const item = addProduct(productId, quantity);
    if (!item || !product) {
      toast({ message: 'Sorry, this item is currently unavailable.', tone: 'error' });
      return false;
    }
    track('add_to_cart', { item_id: productId, quantity });
    pulseBag();
    if (options.openCart) openCart();
    else
      toast({
        message: `Added “${product.name}” to your order`,
        tone: 'success',
        action: { label: 'View', run: openCart },
      });
    return true;
  };
};
