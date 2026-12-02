/**
 * Verified customer reviews only. Intentionally empty: Burgello does not show
 * ratings or testimonials until genuine, verifiable reviews exist.
 */
export interface Review {
  id: string;
  author: string;
  rating: number;
  text: string;
  source: string;
  date: string;
}

export const reviews: Review[] = [];
