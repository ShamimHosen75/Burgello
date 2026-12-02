import { isWhatsAppConfigured, storeConfig } from '@/config/store';
import { findZone } from '@/config/shipping';
import { groupLines, cartTotals } from '@/utils/pricing';
import { formatMoneyText } from '@/utils/money';
import type { CartItem, CheckoutDetails } from '@/types';

/**
 * Ordering is frontend-only: the app PREPARES an order message, the customer
 * sends it, and the seller confirms. Nothing here claims an order was placed.
 * A backend channel can implement `OrderChannel` later without UI changes.
 */
export interface PreparedOrder {
  message: string;
  whatsappUrl: string | null;
}

export interface OrderChannel {
  prepare(items: CartItem[], details: CheckoutDetails): PreparedOrder;
}

const paymentLabel: Record<CheckoutDetails['paymentMethod'], string> = {
  cod: 'Cash on Delivery',
};

export const buildOrderMessage = (items: CartItem[], details: CheckoutDetails): string => {
  const zone = findZone(details.zoneId);
  const totals = cartTotals(items, zone ? zone.fee : null);
  const out: string[] = [];
  out.push(`Hello ${storeConfig.brandName}!`, '', 'I would like to place the following order:', '');
  out.push(`Customer Name: ${details.name.trim()}`);
  out.push(`Phone: ${details.phone.trim()}`);
  out.push(`Delivery Address: ${details.address.trim()}`);
  if (zone) out.push(`Delivery Area: ${zone.name}`);
  out.push('', 'ORDER DETAILS', '');

  items.forEach((item, index) => {
    out.push(`${index + 1}. ${item.name}`);
    if (item.kind === 'custom') {
      for (const group of groupLines(item.lines)) {
        const names = group.lines.map((l) =>
          l.quantity > 1 ? `${l.name} x${l.quantity}` : l.name,
        );
        out.push(`${group.label}: ${names.join(', ')}`);
      }
    }
    out.push(`Quantity: ${item.quantity}`);
    out.push(
      `Price: ${formatMoneyText(item.unitPrice)} each, ${formatMoneyText(item.unitPrice * item.quantity)} total`,
    );
    out.push('');
  });

  out.push(`Subtotal: ${formatMoneyText(totals.subtotal)}`);
  out.push(
    `Delivery Charge: ${totals.delivery === null ? 'To Be Confirmed' : formatMoneyText(totals.delivery)}`,
  );
  out.push(
    `Estimated Total: ${formatMoneyText(totals.total)}${totals.delivery === null ? ' + delivery' : ''}`,
  );
  out.push(`Payment Method: ${paymentLabel[details.paymentMethod]}`);
  const notes = details.notes?.trim();
  out.push(`Additional Notes: ${notes ? notes : 'None'}`);
  out.push('', 'Please confirm my order. Thank you!');
  return out.join('\n');
};

export const buildWhatsAppUrl = (phoneNumber: string, message: string): string =>
  `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;

export const whatsappChannel: OrderChannel = {
  prepare(items, details) {
    const message = buildOrderMessage(items, details);
    return {
      message,
      whatsappUrl: isWhatsAppConfigured()
        ? buildWhatsAppUrl(storeConfig.whatsappNumber, message)
        : null,
    };
  },
};

/** Copies text with a textarea fallback for browsers without the async Clipboard API. */
export const copyText = async (text: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
};
