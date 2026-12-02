import { Check, Minus, Plus } from 'lucide-react';
import { Img } from '@/components/ui/Img';
import { useBuilderStore } from '@/stores/builderStore';
import { useUiStore } from '@/stores/uiStore';
import { canAdd, quantityOf } from '@/utils/builderRules';
import { formatMoney } from '@/utils/money';
import type { Ingredient } from '@/types';

export const IngredientCard = ({ ingredient }: { ingredient: Ingredient }) => {
  const config = useBuilderStore((s) => s.config);
  const add = useBuilderStore((s) => s.add);
  const remove = useBuilderStore((s) => s.remove);
  const toast = useUiStore((s) => s.toast);
  const qty = quantityOf(config, ingredient.id);
  const isBun = ingredient.category === 'bun';
  const rule = canAdd(config, ingredient.id);
  const selected = qty > 0;

  const onAdd = () => {
    if (isBun && selected) return;
    if (!rule.ok) {
      toast({ message: rule.reason, tone: 'info' });
      return;
    }
    add(ingredient.id);
  };

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border p-2.5 transition-[border-color,background-color,transform] duration-200 ${selected ? 'border-cheese bg-cheese/[0.07]' : 'border-ember bg-grill/60 hover:border-cream/30'} ${!ingredient.available ? 'opacity-40' : ''}`}
      data-testid={`ingredient-${ingredient.id}`}
    >
      <button
        type="button"
        onClick={onAdd}
        disabled={!ingredient.available}
        aria-pressed={selected}
        aria-label={`${isBun ? 'Choose' : 'Add'} ${ingredient.name}, ${formatMoney(ingredient.price)}${qty > 0 && !isBun ? `, ${qty} selected` : ''}`}
        className="flex flex-1 flex-col items-center text-center active:scale-[0.97]"
      >
        <Img
          src={ingredient.image}
          alt=""
          className="h-14 w-full object-contain transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 md:h-16"
        />
        <span className="mt-1.5 line-clamp-2 min-h-[2.2em] text-[0.74rem] font-bold leading-tight">
          {ingredient.name}
        </span>
        <span className="mt-0.5 text-[0.72rem] font-semibold text-cheese">
          {isBun ? formatMoney(ingredient.price) : `+${formatMoney(ingredient.price)}`}
        </span>
      </button>
      {selected && (
        <span
          className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-cheese px-1 text-[0.7rem] font-extrabold text-charcoal animate-pop"
          aria-hidden
        >
          {isBun ? <Check size={13} strokeWidth={3} /> : qty}
        </span>
      )}
      {!isBun && selected && (
        <div className="mt-2 flex items-center justify-between rounded-full border border-ember">
          <button
            type="button"
            onClick={() => remove(ingredient.id)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:text-cheese"
            aria-label={`Remove one ${ingredient.name}`}
          >
            <Minus size={14} />
          </button>
          <span className="text-xs font-bold tabular-nums">{qty}</span>
          <button
            type="button"
            onClick={onAdd}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full hover:text-cheese ${rule.ok ? '' : 'opacity-35'}`}
            aria-label={`Add another ${ingredient.name}`}
          >
            <Plus size={14} />
          </button>
        </div>
      )}
    </div>
  );
};
