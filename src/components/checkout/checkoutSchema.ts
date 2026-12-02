import { z } from 'zod';
import { deliveryZones } from '@/config/shipping';

const normalisePhone = (v: string) => v.replace(/[\s()-]/g, '');

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(60, 'Name is too long.'),
  phone: z
    .string()
    .trim()
    .transform(normalisePhone)
    .refine(
      (v) => /^(\+?880|0)1[3-9]\d{8}$/.test(v),
      'Enter a valid Bangladeshi mobile number, e.g. 01XXXXXXXXX.',
    ),
  address: z
    .string()
    .trim()
    .min(8, 'Please enter your full delivery address.')
    .max(240, 'Address is too long.'),
  zoneId: z
    .string()
    .refine((id) => deliveryZones.some((z) => z.id === id), 'Choose your delivery area.'),
  notes: z.string().trim().max(300, 'Notes are limited to 300 characters.').optional(),
  paymentMethod: z.literal('cod'),
});

export type CheckoutForm = z.input<typeof checkoutSchema>;
export type CheckoutValues = z.output<typeof checkoutSchema>;
