import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, ArrowLeft, Check, Copy, MessageCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button, buttonClass } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { deliveryZones, findZone } from '@/config/shipping';
import { isWhatsAppConfigured } from '@/config/store';
import { track } from '@/services/analytics';
import { copyText, whatsappChannel, type PreparedOrder } from '@/services/orderService';
import { useCartStore } from '@/stores/cartStore';
import { useUiStore } from '@/stores/uiStore';
import { formatMoney } from '@/utils/money';
import { cartTotals } from '@/utils/pricing';
import { checkoutSchema, type CheckoutForm, type CheckoutValues } from './checkoutSchema';

const field =
  'mt-1.5 w-full rounded-xl border border-ember bg-espresso/60 px-4 py-3 text-cream placeholder:text-taupe/60 outline-none transition focus:border-cheese';
const labelCls = 'text-xs font-bold uppercase tracking-[0.14em] text-taupe';

/**
 * Frontend-only checkout. It prepares the order message; the customer sends it
 * on WhatsApp and Burgello confirms. Delivery details are kept in memory only.
 */
export const CheckoutDialog = () => {
  const open = useUiStore((s) => s.checkoutOpen);
  const close = useUiStore((s) => s.closeCheckout);
  const openCart = useUiStore((s) => s.openCart);
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const [prepared, setPrepared] = useState<PreparedOrder | null>(null);
  const [opened, setOpened] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutForm, unknown, CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      zoneId: '',
      notes: '',
      paymentMethod: 'cod',
    },
    mode: 'onTouched',
  });
  const zone = findZone(watch('zoneId'));
  const totals = useMemo(() => cartTotals(items, zone ? zone.fee : null), [items, zone]);

  useEffect(() => {
    if (!open) {
      setPrepared(null);
      setOpened(false);
      setCopied(false);
    }
  }, [open]);

  const onSubmit = (values: CheckoutValues) => {
    setPrepared(whatsappChannel.prepare(items, values));
    setOpened(false);
  };

  const copy = async () => {
    if (!prepared) return;
    setCopied(await copyText(prepared.message));
  };

  if (items.length === 0 && open && !prepared) {
    return (
      <Dialog open={open} onClose={close} title="Checkout">
        <div className="p-8 text-center">
          <p className="font-display text-xl font-bold">Your bag is empty</p>
          <Button className="mt-5" variant="accent" onClick={close}>
            Keep browsing
          </Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onClose={close} title={prepared ? 'Send your order' : 'Checkout'} wide>
      {!prepared ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="grid gap-6 p-5 md:grid-cols-[1.2fr_1fr] md:p-7"
        >
          <div className="space-y-4">
            <p className="text-sm text-taupe">
              We only ask for what is needed to deliver your order. These details are not saved on
              this device.
            </p>
            <div>
              <label htmlFor="co-name" className={labelCls}>
                Full name
              </label>
              <input
                id="co-name"
                autoComplete="name"
                className={field}
                {...register('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby="co-name-err"
                data-autofocus
              />
              {errors.name && (
                <p id="co-name-err" className="mt-1 text-xs text-flame">
                  {errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="co-phone" className={labelCls}>
                Phone number
              </label>
              <input
                id="co-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className={field}
                {...register('phone')}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby="co-phone-err"
              />
              {errors.phone && (
                <p id="co-phone-err" className="mt-1 text-xs text-flame">
                  {errors.phone.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="co-address" className={labelCls}>
                Delivery address
              </label>
              <textarea
                id="co-address"
                rows={2}
                autoComplete="street-address"
                className={field}
                {...register('address')}
                aria-invalid={Boolean(errors.address)}
                aria-describedby="co-address-err"
              />
              {errors.address && (
                <p id="co-address-err" className="mt-1 text-xs text-flame">
                  {errors.address.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="co-zone" className={labelCls}>
                Delivery area
              </label>
              <select
                id="co-zone"
                className={field}
                {...register('zoneId')}
                aria-invalid={Boolean(errors.zoneId)}
                aria-describedby="co-zone-err"
              >
                <option value="">Select your area</option>
                {deliveryZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name}
                    {z.fee !== null ? ` · ${formatMoney(z.fee)}` : ''}
                  </option>
                ))}
              </select>
              {errors.zoneId && (
                <p id="co-zone-err" className="mt-1 text-xs text-flame">
                  {errors.zoneId.message}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="co-notes" className={labelCls}>
                Order notes (optional)
              </label>
              <textarea
                id="co-notes"
                rows={2}
                className={field}
                placeholder="E.g. no onions, call on arrival"
                {...register('notes')}
              />
              {errors.notes && <p className="mt-1 text-xs text-flame">{errors.notes.message}</p>}
            </div>
            <fieldset>
              <legend className={labelCls}>Payment method</legend>
              <label className="mt-2 flex items-center gap-3 rounded-xl border border-cheese bg-cheese/10 px-4 py-3">
                <input
                  type="radio"
                  value="cod"
                  {...register('paymentMethod')}
                  defaultChecked
                  className="accent-[#FFB52E]"
                />
                <span>
                  <span className="block font-bold">Cash on Delivery</span>
                  <span className="text-xs text-taupe">
                    Pay when your order arrives. Order details are sent to Burgello on WhatsApp for
                    confirmation.
                  </span>
                </span>
              </label>
            </fieldset>
          </div>

          <aside className="card h-fit p-5">
            <h3 className="font-display text-lg font-bold">Order summary</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {items.map((i) => (
                <li key={i.key} className="flex justify-between gap-3">
                  <span>
                    {i.name} <span className="text-taupe">× {i.quantity}</span>
                  </span>
                  <span className="tabular-nums">{formatMoney(i.unitPrice * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1.5 border-t border-ember pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-taupe">Subtotal</dt>
                <dd className="tabular-nums">{formatMoney(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-taupe">Delivery</dt>
                <dd className="tabular-nums">
                  {!zone
                    ? 'Select area'
                    : totals.delivery === null
                      ? 'To be confirmed'
                      : formatMoney(totals.delivery)}
                </dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold">
                <dt>Estimated total</dt>
                <dd className="tabular-nums text-cheese" data-testid="checkout-total">
                  {formatMoney(totals.total)}
                  {zone && totals.delivery === null ? ' + delivery' : ''}
                </dd>
              </div>
            </dl>
            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="mt-5 w-full"
              icon={<MessageCircle size={18} />}
              data-testid="checkout-prepare"
            >
              Prepare WhatsApp order
            </Button>
            <button
              type="button"
              onClick={() => {
                close();
                openCart();
              }}
              className="mt-3 inline-flex w-full items-center justify-center gap-1 text-xs font-bold text-taupe hover:text-cream"
            >
              <ArrowLeft size={13} /> Back to bag
            </button>
          </aside>
        </form>
      ) : (
        <div className="p-5 md:p-7">
          {!isWhatsAppConfigured() && (
            <div
              className="mb-4 flex gap-3 rounded-2xl border border-flame/50 bg-flame/10 p-4 text-sm"
              role="alert"
            >
              <AlertTriangle size={18} className="mt-0.5 shrink-0 text-flame" />
              <p>
                WhatsApp ordering is not configured yet because no business WhatsApp number has been
                set. Copy your order details below and send them to Burgello directly.
              </p>
            </div>
          )}
          <p className="font-bold" aria-live="polite" data-testid="checkout-status">
            {opened
              ? 'Your order details are ready. Please send your WhatsApp message to request order confirmation.'
              : 'Your order details are ready. Review the message, then send it on WhatsApp to request confirmation.'}
          </p>
          <p className="mt-1 text-sm text-taupe">
            Your order is not placed until Burgello replies to confirm availability, final price and
            delivery.
          </p>
          <label htmlFor="co-message" className={`${labelCls} mt-5 block`}>
            Order message
          </label>
          <textarea
            id="co-message"
            readOnly
            value={prepared.message}
            rows={12}
            className={`${field} font-mono text-xs leading-relaxed`}
            data-testid="checkout-message"
          />
          <div className="mt-4 flex flex-wrap gap-2">
            {prepared.whatsappUrl && (
              <a
                href={prepared.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass('accent', 'lg')}
                onClick={() => {
                  setOpened(true);
                  track('whatsapp_order_click', { items: totals.itemCount });
                }}
                data-testid="checkout-whatsapp"
              >
                <MessageCircle size={18} /> Open WhatsApp
              </a>
            )}
            <Button
              variant={prepared.whatsappUrl ? 'ghost' : 'accent'}
              size="lg"
              onClick={copy}
              icon={copied ? <Check size={18} /> : <Copy size={18} />}
              data-testid="checkout-copy"
            >
              {copied ? 'Copied' : 'Copy order details'}
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={() => setPrepared(null)}
              icon={<ArrowLeft size={18} />}
            >
              Edit details
            </Button>
          </div>
          {opened && (
            <button
              type="button"
              onClick={() => {
                clear();
                close();
              }}
              className="mt-5 text-xs font-bold uppercase tracking-wider text-taupe hover:text-cream"
            >
              I have sent my message, clear my bag
            </button>
          )}
        </div>
      )}
    </Dialog>
  );
};
