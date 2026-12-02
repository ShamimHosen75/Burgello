import { useState } from 'react';
import { analyticsConfigured, getConsent, setConsent } from '@/services/analytics';

/** Only shown when an analytics ID is configured and the visitor has not chosen yet. */
export const ConsentBanner = () => {
  const [visible, setVisible] = useState(() => analyticsConfigured() && getConsent() === null);
  if (!visible) return null;
  const choose = (granted: boolean) => {
    setConsent(granted);
    setVisible(false);
  };
  return (
    <div
      className="fixed inset-x-3 bottom-3 z-[70] mx-auto max-w-lg rounded-2xl border border-ember bg-grill p-4 text-sm shadow-2xl"
      role="dialog"
      aria-label="Analytics consent"
    >
      <p>We would like to use anonymous analytics to improve Burgello. Is that okay?</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => choose(true)}
          className="rounded-full bg-cheese px-4 py-2 font-bold text-charcoal"
        >
          Allow
        </button>
        <button
          type="button"
          onClick={() => choose(false)}
          className="rounded-full border border-ember px-4 py-2 font-bold"
        >
          Decline
        </button>
      </div>
    </div>
  );
};
