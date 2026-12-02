import { describe, expect, it } from 'vitest';
import { buildOrderMessage, buildWhatsAppUrl, whatsappChannel } from '@/services/orderService';
import { makeCustomItem, makeProductItem } from '@/stores/cartStore';
import type { CartItem, CheckoutDetails } from '@/types';

const details: CheckoutDetails = {
  name: 'Test Customer',
  phone: '01700000000',
  address: 'House 1, Road 2',
  zoneId: 'zone-a',
  notes: 'No onions',
  paymentMethod: 'cod',
};
const items: CartItem[] = [
  makeProductItem('burgello-classic', 2)!,
  makeCustomItem({
    bunId: 'bun-brioche',
    items: {
      'patty-beef': 2,
      'cheese-cheddar': 1,
      'veg-lettuce': 1,
      'sauce-bbq': 1,
      'extra-fries': 1,
    },
  }),
];

describe('order message', () => {
  const msg = buildOrderMessage(items, details);

  it('includes customer details and payment method from state', () => {
    expect(msg).toContain('Hello Burgello!');
    expect(msg).toContain('Customer Name: Test Customer');
    expect(msg).toContain('Phone: 01700000000');
    expect(msg).toContain('Delivery Address: House 1, Road 2');
    expect(msg).toContain('Payment Method: Cash on Delivery');
    expect(msg).toContain('Additional Notes: No onions');
    expect(msg).toContain('Please confirm my order. Thank you!');
  });

  it('lists products and custom burger ingredients by category', () => {
    expect(msg).toContain('1. Burgello Classic');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain('2. Custom Burger');
    expect(msg).toContain('Bun: Brioche Bun');
    expect(msg).toContain('Patty: Grilled Beef Patty x2');
    expect(msg).toContain('Meal extras: French Fries');
  });

  it('computes totals consistent with the cart and zone fee', () => {
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    expect(msg).toContain(`Subtotal: BDT ${(subtotal / 100).toLocaleString('en-IN')}`);
    expect(msg).toContain('Delivery Charge: BDT 60');
    expect(msg).toContain(
      `Estimated Total: BDT ${((subtotal + 6000) / 100).toLocaleString('en-IN')}`,
    );
  });

  it('marks delivery as to be confirmed for unpriced zones', () => {
    const m = buildOrderMessage(items, { ...details, zoneId: 'other' });
    expect(m).toContain('Delivery Charge: To Be Confirmed');
    expect(m).toContain('+ delivery');
  });

  it('encodes the WhatsApp URL', () => {
    const url = buildWhatsAppUrl('+880 1700-000000', 'Hi & bye\nnew line');
    expect(url).toBe('https://wa.me/8801700000000?text=Hi%20%26%20bye%0Anew%20line');
  });

  it('returns no WhatsApp URL while the seller number is not configured', () => {
    expect(whatsappChannel.prepare(items, details).whatsappUrl).toBeNull();
  });
});
