import { MessageCircle, Pencil, ShoppingBag, Trash2 } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Img } from '@/components/ui/Img';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { storeConfig } from '@/config/store';
import { track } from '@/services/analytics';
import { useBuilderStore } from '@/stores/builderStore';
import { MAX_ITEM_QUANTITY, useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { formatMoney } from '@/utils/money';
import { cartTotals, groupLines } from '@/utils/pricing';

export const CartDrawer = () => {
  const open = useUiStore((s) => s.cartOpen);
  const close = useUiStore((s) => s.closeCart);
  const openCheckout = useUiStore((s) => s.openCheckout);
  const items = useCartStore((s) => s.items);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);
  const loadBuilder = useBuilderStore((s) => s.load);
  const totals = cartTotals(items, null);

  const startCheckout = () => {
    track('checkout_start', { items: totals.itemCount, value: totals.subtotal / 100 });
    openCheckout();
  };

  const footer = items.length > 0 && (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-taupe">Subtotal</span>
        <span className="font-bold tabular-nums" data-testid="cart-subtotal">
          {formatMoney(totals.subtotal)}
        </span>
      </div>
      <p className="mt-1 text-xs text-taupe">Delivery charge is calculated at checkout by area.</p>
      <div className="mt-4 grid gap-2">
        <Button
          variant="accent"
          size="lg"
          className="w-full"
          onClick={startCheckout}
          icon={<ShoppingBag size={18} />}
          data-testid="cart-checkout"
        >
          Checkout
        </Button>
        <Button
          variant="ghost"
          size="md"
          className="w-full"
          onClick={startCheckout}
          icon={<MessageCircle size={17} />}
        >
          Order on WhatsApp
        </Button>
      </div>
    </div>
  );

  return (
    <Dialog open={open} onClose={close} title="Your bag" variant="drawer" footer={footer}>
      {items.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-grill text-cheese">
            <ShoppingBag size={26} />
          </span>
          <p className="mt-4 font-display text-xl font-bold">Your bag is empty</p>
          <p className="mt-1 text-sm text-taupe">Add a signature burger or build your own.</p>
          <div className="mt-6 flex gap-2">
            <a
              href="#menu"
              onClick={close}
              className="rounded-full border border-ember px-4 py-2.5 text-sm font-bold hover:border-cheese"
            >
              Browse menu
            </a>
            <a
              href="#build"
              onClick={close}
              className="rounded-full bg-flame px-4 py-2.5 text-sm font-bold"
            >
              Build a burger
            </a>
          </div>
        </div>
      ) : (
        <div className="px-5 py-4 md:px-6">
          <ul className="divide-y divide-ember/60" data-testid="cart-items">
            {items.map((item) => (
              <li key={item.key} className="flex gap-3 py-4" data-testid="cart-item">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-grill">
                  <Img
                    src={item.image}
                    alt=""
                    className={`h-16 w-16 shrink-0 rounded-xl ${item.kind === 'custom' ? 'object-contain' : 'object-cover'}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold leading-tight">{item.name}</p>
                    <p className="shrink-0 font-bold tabular-nums text-cheese">
                      {formatMoney(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                  {item.kind === 'custom' ? (
                    <div className="mt-1 space-y-0.5 text-xs text-taupe">
                      {groupLines(item.lines).map((g) => (
                        <p key={g.label}>
                          <span className="font-semibold text-cream/70">{g.label}:</span>{' '}
                          {g.lines
                            .map((l) => (l.quantity > 1 ? `${l.name} ×${l.quantity}` : l.name))
                            .join(', ')}
                        </p>
                      ))}
                    </div>
                  ) : null}
                  <p className="mt-1 text-xs text-taupe">{formatMoney(item.unitPrice)} each</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <QuantityStepper
                      value={item.quantity}
                      onChange={(q) => setQuantity(item.key, q)}
                      min={1}
                      max={MAX_ITEM_QUANTITY}
                      label={`quantity of ${item.name}`}
                      size="sm"
                    />
                    {item.kind === 'custom' && (
                      <button
                        type="button"
                        className="inline-flex h-9 items-center gap-1 rounded-full px-2 text-xs font-bold text-cream/80 hover:text-cheese"
                        onClick={() => {
                          loadBuilder(item.config, {
                            editingKey: item.key,
                            quantity: item.quantity,
                          });
                          close();
                          window.setTimeout(
                            () =>
                              document
                                .getElementById('build')
                                ?.scrollIntoView({ behavior: 'smooth' }),
                            50,
                          );
                        }}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                    )}
                    <button
                      type="button"
                      className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-taupe hover:text-flame"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => {
                        remove(item.key);
                        track('remove_from_cart', { item_id: item.key });
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={clear}
            className="mt-2 text-xs font-bold uppercase tracking-wider text-taupe hover:text-flame"
          >
            Clear bag
          </button>
          {storeConfig.pricesAreDemo && (
            <p className="mt-4 rounded-xl bg-grill px-3 py-2 text-xs text-taupe">
              Prices shown are demonstration values. Burgello confirms the final price when you send
              your order.
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
};
