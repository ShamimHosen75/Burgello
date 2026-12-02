import type { DeliveryZone } from '@/types';

/**
 * Delivery zones and fees (paisa). DEMONSTRATION VALUES — replace with approved
 * zones and charges. A `fee` of `null` is shown as "To be confirmed".
 */
export const deliveryZones: DeliveryZone[] = [
  { id: 'zone-a', name: 'Zone A (demo)', fee: 6000 },
  { id: 'zone-b', name: 'Zone B (demo)', fee: 9000 },
  { id: 'other', name: 'Other area — fee to be confirmed', fee: null },
];

export const findZone = (id: string): DeliveryZone | undefined =>
  deliveryZones.find((zone) => zone.id === id);
