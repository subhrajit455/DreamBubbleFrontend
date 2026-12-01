import React from 'react';
import { Phone, MessageCircle, MapPin, Clock, CupSoda, CheckCircle2 } from 'lucide-react';
import { useOutlet } from '../../context/OutletContext';
import {
  hasOutletLocation,
  getGoogleMapsSearchUrl,
  getWhatsAppUrl,
  normalizeIndianWhatsApp,
} from '../../utils/outletLinks';

export default function Footer() {
  const { selectedOutlet } = useOutlet();

  return (
    <footer
      id="contact"
      className="pt-12 pb-28 sm:pb-24 border-t border-white/[0.08] mt-16 relative z-10 scroll-mt-24"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

          {/* Card 1: Brand Intro */}
          <div className="glass-card p-5 rounded-[22px] flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-accent/15 text-accent flex items-center justify-center border border-accent/35">
                  <CupSoda className="w-4 h-4 text-accent" />
                </div>
                <span className="text-xl font-extrabold text-white font-heading tracking-tight">
                  Dream <span className="text-accent-amber">Bubbles</span>
                </span>
              </div>
              <p className="text-xs text-txt-secondary leading-relaxed">
                Handcrafted Taiwanese bubble tea, slow-simmered brown sugar pearls, and crispy Indian street snacks. Made fresh daily across our Kolkata kitchens.
              </p>
            </div>

            <div className="text-[11px] text-accent-amber border border-accent/35 rounded-full px-3 py-1.5 bg-accent/10 w-fit font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_6px_#FF7A1A]" />
              <span>Good Food • Good Mood</span>
            </div>
          </div>

          {/* Card 2: Selected Kitchen Info */}
          <div className="glass-card p-5 rounded-[22px] space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 pb-2 border-b border-white/10">
                <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                <h4 className="text-txt-secondary font-bold text-xs uppercase tracking-wider font-heading">
                  Selected Kitchen
                </h4>
              </div>

              {selectedOutlet ? (
                <div className="space-y-2 text-xs">
                  <div className="font-bold text-white">{selectedOutlet.name}</div>
                  <p className="text-xs text-txt-muted leading-relaxed">{selectedOutlet.address}</p>
                  <div className="flex items-center gap-1.5 text-xs text-txt-secondary">
                    <Clock className="w-3 h-3 text-accent-amber shrink-0" />
                    <span>{selectedOutlet.openingHours}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-txt-muted leading-relaxed">
                  No kitchen selected yet. Select an outlet to view preparation timings and direct contacts.
                </p>
              )}
            </div>

            {selectedOutlet && (
              <div className="pt-2.5 border-t border-white/10 flex flex-col gap-1.5 text-xs">
                <a
                  href={`tel:${selectedOutlet.phone}`}
                  className="inline-flex items-center gap-1.5 text-txt-secondary hover:text-white font-semibold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-accent" />
                  <span>Call: {selectedOutlet.phone}</span>
                </a>
                <a
                  href={getWhatsAppUrl(selectedOutlet.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-txt-secondary hover:text-white font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-accent" />
                  <span>WhatsApp: {normalizeIndianWhatsApp(selectedOutlet.whatsappNumber)}</span>
                </a>
                {hasOutletLocation(selectedOutlet) && (
                  <a
                    href={getGoogleMapsSearchUrl(selectedOutlet)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-txt-secondary hover:text-accent-amber font-semibold transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-accent" />
                    <span>Get directions</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Card 3: How Ordering Works */}
          <div className="glass-card p-5 rounded-[22px] space-y-3">
            <h4 className="text-accent-amber font-bold text-xs uppercase tracking-wider font-heading flex items-center gap-1.5 pb-2 border-b border-white/10">
              <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              <span>How Ordering Works</span>
            </h4>
            <ol className="space-y-2.5 text-xs text-txt-secondary">
              {[
                'Select nearest Kolkata kitchen',
                'Customize sweetness, ice & add-ons',
                'Dispatch order via WhatsApp receipt',
                'Fresh takeaway or artisan dine-in',
              ].map((step, idx) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="w-4 h-4 rounded-full btn-flame text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Card 4: Hours & Schedule */}
          <div className="glass-card p-5 rounded-[22px] space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 pb-2 border-b border-white/10">
                <Clock className="w-3.5 h-3.5 text-accent shrink-0" />
                <h4 className="text-txt-secondary font-bold text-xs uppercase tracking-wider font-heading">
                  Hours & Schedule
                </h4>
              </div>
              <p className="text-xs text-white font-semibold leading-relaxed">
                Monday – Sunday: 10:00 AM – 11:30 PM
              </p>
              <p className="text-[11px] text-txt-muted">
                Orders accepted until 11:00 PM daily.
              </p>
            </div>

            <div className="pt-2.5 border-t border-white/10">
              <p className="text-[11px] text-txt-muted leading-relaxed">
                Operated across Kolkata kitchens (Salt Lake & central hubs). Freshly prepared upon order confirmation.
              </p>
            </div>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-txt-muted">
          <p>© {new Date().getFullYear()} Dream Bubbles. Handcrafted in Kolkata.</p>
          <p className="text-center sm:text-right text-txt-secondary">Good Food • Good Mood!</p>
        </div>
      </div>
    </footer>
  );
}
