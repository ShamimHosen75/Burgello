import { RotateCcw, ShoppingBag, Undo2 } from 'lucide-react';
import { useMemo } from 'react';
import { Button } from '@/components/ui/Button';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { track } from '@/services/analytics';
import { useBuilderStore } from '@/stores/builderStore';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { hasFilling } from '@/utils/builderRules';
import { formatMoney } from '@/utils/money';
import { groupLines, priceConfig } from '@/utils/pricing';

export const useBuilderPrice = () => {
  const config = useBuilderStore((s) => s.config);
  const quantity = useBuilderStore((s) => s.quantity);
  return useMemo(() => {
    const price = priceConfig(config);
    return { ...price, quantity, total: price.unitPrice * quantity };
  }, [config, quantity]);
};

/** Adds (or updates) the configured burger in the cart. Shared by the summary and the mobile bar. */
export const useCommitBurger = () => {
  const config = useBuilderStore((s) => s.config);
  const quantity = useBuilderStore((s) => s.quantity);
  const editingKey = useBuilderStore((s) => s.editingKey);
  return () => {
    const { addCustom, replaceCustom } = useCartStore.getState();
    const { toast, openCart, pulseBag } = useUiStore.getState();
    const builder = useBuilderStore.getState();
    if (!hasFilling(config)) {
      toast({ message: 'Add at least one ingredient to your burger first.', tone: 'info' });
      return;
    }
    if (editingKey) {
      replaceCustom(editingKey, config, quantity);
      builder.stopEditing();
      toast({
        message: 'Your custom burger was updated in the bag.',
        tone: 'success',
        action: { label: 'View', run: openCart },
      });
    } else {
      addCustom(config, quantity);
      toast({
        message: `Added ${quantity > 1 ? `${quantity} custom burgers` : 'your custom burger'} to your order`,
        tone: 'success',
        action: { label: 'View', run: openCart },
      });
    }
    track('custom_burger_complete', {
      layers: Object.values(config.items).reduce((a, b) => a + b, 0),
    });
    track('add_to_cart', { item_id: 'custom', quantity });
    pulseBag();
  };
};

export const OrderSummary = () => {
  const { lines, unitPrice, quantity, total } = useBuilderPrice();
  const config = useBuilderStore((s) => s.config);
  const setQuantity = useBuilderStore((s) => s.setQuantity);
  const undo = useBuilderStore((s) => s.undo);
  const reset = useBuilderStore((s) => s.reset);
  const canUndo = useBuilderStore((s) => s.history.length > 0);
  const editingKey = useBuilderStore((s) => s.editingKey);
  const commit = useCommitBurger();
  const ready = hasFilling(config);

  return (
    <div className="card p-5" aria-labelledby="summary-title">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow text-taupe">Your creation</p>
          <h3 id="summary-title" className="mt-1 font-display text-xl font-bold">
            Custom Burger
          </h3>
        </div>
        <div className="flex gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={undo}
            disabled={!canUndo}
            icon={<Undo2 size={15} />}
            aria-label="Undo last change"
          >
            Undo
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            icon={<RotateCcw size={15} />}
            aria-label="Reset configuration"
          >
            Reset
          </Button>
        </div>
      </div>

      <dl
        data-lenis-prevent
        className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1 text-sm"
        data-testid="builder-summary"
      >
        {groupLines(lines).map((group) => (
          <div key={group.label}>
            <dt className="text-[0.66rem] font-bold uppercase tracking-[0.2em] text-taupe">
              {group.label}
            </dt>
            {group.lines.map((l) => (
              <dd key={l.ingredientId} className="mt-1 flex justify-between gap-3">
                <span>
                  {l.name}
                  {l.quantity > 1 && <span className="text-taupe"> × {l.quantity}</span>}
                </span>
                <span className="tabular-nums text-cream/80">{formatMoney(l.total)}</span>
              </dd>
            ))}
          </div>
        ))}
      </dl>
      {!ready && (
        <p className="mt-3 rounded-xl bg-espresso/60 px-3 py-2 text-xs text-taupe">
          Tap ingredients to start stacking. Your bun is already in place.
        </p>
      )}

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-ember pt-4">
        <div>
          <p className="text-xs text-taupe">Price per burger</p>
          <p className="font-bold tabular-nums" data-testid="builder-unit-price">
            {formatMoney(unitPrice)}
          </p>
        </div>
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          label="burger quantity"
          size="sm"
        />
      </div>
      <div className="mt-4 flex items-end justify-between">
        <p className="text-sm font-bold uppercase tracking-wider text-taupe">Total</p>
        <p
          className="font-display text-3xl font-extrabold text-cheese tabular-nums"
          data-testid="builder-total"
        >
          {formatMoney(total)}
        </p>
      </div>
      <Button
        variant="accent"
        size="lg"
        className="mt-4 w-full"
        onClick={commit}
        disabled={!ready}
        icon={<ShoppingBag size={18} />}
        data-testid="builder-add"
      >
        {editingKey ? 'Update burger in bag' : 'Add Custom Burger to Cart'}
      </Button>
    </div>
  );
};
