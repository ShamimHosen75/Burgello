import { describe, expect, it } from 'vitest';
import { checkoutSchema } from '@/components/checkout/checkoutSchema';

const valid = {
  name: 'Rahim',
  phone: '01712-345678',
  address: 'House 10, Road 5, Area',
  zoneId: 'zone-a',
  notes: '',
  paymentMethod: 'cod' as const,
};

describe('checkout schema', () => {
  it('accepts valid details and normalises the phone', () => {
    const r = checkoutSchema.parse(valid);
    expect(r.phone).toBe('01712345678');
  });
  it('rejects invalid phones, short addresses and unknown zones', () => {
    expect(checkoutSchema.safeParse({ ...valid, phone: '12345' }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, address: 'x' }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, zoneId: 'mars' }).success).toBe(false);
  });
  it('accepts +880 numbers', () => {
    expect(checkoutSchema.safeParse({ ...valid, phone: '+8801812345678' }).success).toBe(true);
  });
});
