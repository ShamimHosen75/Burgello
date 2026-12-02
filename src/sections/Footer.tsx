import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { Logo } from '@/components/ui/Logo';
import { brand } from '@/config/brand';
import { navItems } from '@/config/navigation';
import { storeConfig } from '@/config/store';
import { analyticsConfigured, setConsent } from '@/services/analytics';

type InfoKey = 'ordering' | 'delivery' | 'privacy' | 'terms' | 'contact';

const infoContent: Record<InfoKey, { title: string; body: ReactNode }> = {
  ordering: {
    title: 'Ordering instructions',
    body: (
      <ol className="list-decimal space-y-2 pl-5">
        {storeConfig.orderingInstructions.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    ),
  },
  delivery: {
    title: 'Delivery information',
    body: (
      <p>
        Delivery areas, charges and timings are confirmed by Burgello when you send your order.
        Charges shown on this site are estimates until confirmed.
      </p>
    ),
  },
  privacy: {
    title: 'Privacy information',
    body: (
      <div className="space-y-3">
        <p>
          Your bag (products and quantities) is saved in your browser so it is still there when you
          come back. Your name, phone and address are used only to prepare your WhatsApp message and
          are not stored by this website.
        </p>
        <p>
          Analytics are disabled unless configured by Burgello, and then only run with your consent.
        </p>
        <p className="text-taupe">
          Placeholder policy — to be replaced with Burgello's approved privacy policy.
        </p>
      </div>
    ),
  },
  terms: {
    title: 'Terms & conditions',
    body: (
      <p className="text-taupe">
        Placeholder — Burgello's approved terms and conditions will be published here. Menu items
        and prices on this site are demonstration values until confirmed.
      </p>
    ),
  },
  contact: {
    title: 'Contact',
    body: <ContactList />,
  },
};

function ContactList() {
  const rows = [
    { icon: Phone, label: 'Phone', value: storeConfig.phone },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: storeConfig.whatsappNumber ? `+${storeConfig.whatsappNumber}` : '',
    },
    { icon: Mail, label: 'Email', value: storeConfig.email },
    { icon: MapPin, label: 'Address', value: storeConfig.address },
  ];
  return (
    <ul className="space-y-3">
      {rows.map(({ icon: Icon, label, value }) => (
        <li key={label} className="flex items-start gap-3">
          <Icon size={16} className="mt-0.5 shrink-0 text-cheese" />
          <span>
            <span className="block text-[0.65rem] font-bold uppercase tracking-[0.2em] text-taupe">
              {label}
            </span>
            <span className={value ? '' : 'text-taupe'}>{value || 'To be announced'}</span>
          </span>
        </li>
      ))}
      <li className="flex items-start gap-3">
        <Clock size={16} className="mt-0.5 shrink-0 text-cheese" />
        <span>
          <span className="block text-[0.65rem] font-bold uppercase tracking-[0.2em] text-taupe">
            Opening hours
          </span>
          {storeConfig.openingHours.length ? (
            storeConfig.openingHours.map((h) => (
              <span key={h.days} className="block">
                {h.days}: {h.hours}
              </span>
            ))
          ) : (
            <span className="text-taupe">To be announced</span>
          )}
        </span>
      </li>
    </ul>
  );
}

export const Footer = () => {
  const [info, setInfo] = useState<InfoKey | null>(null);
  const year = new Date().getFullYear();
  const socials = storeConfig.social;

  return (
    <footer className="relative border-t border-ember bg-espresso" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Burgello footer
      </h2>
      <div className="container-x grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo variant="badge" className="h-28 p-3" />
          <p className="mt-5 max-w-xs text-sm text-taupe">
            Premium contemporary burgers: bold, energetic and stacked with confidence. Explore the
            signatures or build your own.
          </p>
          <p className="mt-3 font-display text-lg font-bold text-cheese">{brand.tagline}</p>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Social media">
            {socials.map((s) => (
              <li key={s.id}>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center rounded-full border border-ember px-4 text-xs font-bold hover:border-cheese hover:text-cheese"
                  >
                    {s.label}
                  </a>
                ) : (
                  <span
                    className="inline-flex h-10 items-center rounded-full border border-ember/60 px-4 text-xs font-bold text-taupe/70"
                    title="Link coming soon"
                  >
                    {s.label}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Quick links">
          <h3 className="eyebrow text-taupe">Quick links</h3>
          <ul className="mt-4 space-y-2.5">
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} className="text-sm text-cream/85 transition hover:text-cheese">
                  {n.id === 'signature' ? 'Signature Collection' : n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h3 className="eyebrow text-taupe">Customer support</h3>
          <ul className="mt-4 space-y-2.5">
            {(['contact', 'ordering', 'delivery', 'privacy', 'terms'] as InfoKey[]).map((k) => (
              <li key={k}>
                <button
                  type="button"
                  onClick={() => setInfo(k)}
                  className="text-left text-sm text-cream/85 transition hover:text-cheese"
                >
                  {infoContent[k].title}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-taupe">Contact</h3>
          <div className="mt-4 text-sm">
            <ContactList />
          </div>
        </div>
      </div>
      <div className="border-t border-ember/60">
        <div className="container-x flex flex-col gap-3 py-6 text-xs text-taupe md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {brand.name}. All rights reserved.
          </p>
          <p>
            Demonstration menu and prices. Food photos are illustrative stock images from{' '}
            <a
              href="https://unsplash.com/license"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-cream"
            >
              Unsplash
            </a>
            ; the builder and ingredient views are stylised 3D.
          </p>
          {analyticsConfigured() && (
            <button type="button" className="underline" onClick={() => setConsent(false)}>
              Disable analytics
            </button>
          )}
        </div>
      </div>
      {info && (
        <Dialog open onClose={() => setInfo(null)} title={infoContent[info].title}>
          <div className="p-6 text-sm leading-relaxed">{infoContent[info].body}</div>
        </Dialog>
      )}
    </footer>
  );
};
