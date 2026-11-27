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
    <footer className="bg-[#14295A] text-[#FBF7EF] pt-14 pb-24 sm:pb-28 border-t border-[#1F3D7A] mt-20 relative z-10 shadow-2xl">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

          {/* Card 1: Brand Intro & Story */}
          <div className="bg-[#1F3D7A]/40 border border-[#3A5BA0]/60 p-5 rounded-card shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#1F3D7A] text-[#E8CF8F] flex items-center justify-center border border-[#3A5BA0] shadow-xs">
                  <CupSoda className="w-4 h-4 text-[#E8CF8F]" />
                </div>
                <span className="text-xl font-bold text-[#FBF7EF] font-heading tracking-tight">
                  Dream Bubbles
                </span>
              </div>
              <p className="text-xs text-[#DCE4F3] leading-relaxed">
                Handcrafted Taiwanese bubble tea, slow-simmered brown sugar pearls, and fresh Indian street snacks. Made fresh daily across our local Kolkata kitchens.
              </p>
            </div>

            <div className="text-[11px] text-[#E8CF8F] border border-[#C9A24A]/50 rounded-lg px-3 py-2 bg-[#14295A]/80 w-fit font-medium flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C9A24A]" />
              <span>Daily Fresh Brewed Tea & Tapioca</span>
            </div>
          </div>

          {/* Card 2: Selected Kitchen Info Box (Beige-50 Card) */}
          <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-sm space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 pb-1 border-b border-[#E2D3B8]">
                <MapPin className="w-3.5 h-3.5 text-[#9C7A2E] shrink-0" />
                <h4 className="text-[#14295A] font-bold text-xs uppercase tracking-wider font-heading">
                  Selected Kitchen
                </h4>
              </div>

              {selectedOutlet ? (
                <div className="space-y-2 text-xs text-[#14295A]">
                  <div className="font-bold text-[#14295A]">
                    {selectedOutlet.name}
                  </div>
                  <p className="text-xs text-[#3A5BA0] leading-relaxed">
                    {selectedOutlet.address}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-[#3A5BA0]">
                    <Clock className="w-3 h-3 text-[#9C7A2E] shrink-0" />
                    <span>{selectedOutlet.openingHours}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#3A5BA0] leading-relaxed">
                  No kitchen selected yet. Select an outlet to view direct preparation timings and contacts.
                </p>
              )}
            </div>

            {selectedOutlet && (
              <div className="pt-2 border-t border-[#E2D3B8] flex flex-col gap-1.5 text-xs">
                <a
                  href={`tel:${selectedOutlet.phone}`}
                  className="inline-flex items-center gap-1.5 text-[#1F3D7A] hover:text-[#3A5BA0] font-semibold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9C7A2E]" />
                  <span>Call: {selectedOutlet.phone}</span>
                </a>
                <a
                  href={getWhatsAppUrl(selectedOutlet.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#1F3D7A] hover:text-[#3A5BA0] font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#9C7A2E]" />
                  <span>WhatsApp: {normalizeIndianWhatsApp(selectedOutlet.whatsappNumber)}</span>
                </a>
                {hasOutletLocation(selectedOutlet) && (
                  <a
                    href={getGoogleMapsSearchUrl(selectedOutlet)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#1F3D7A] hover:text-[#C9A24A] font-semibold transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#9C7A2E]" />
                    <span>Get directions</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Card 3: How Ordering Works */}
          <div className="bg-[#1F3D7A]/40 border border-[#3A5BA0]/60 p-5 rounded-card shadow-sm space-y-3">
            <h4 className="text-[#E8CF8F] font-bold text-xs uppercase tracking-wider font-heading flex items-center gap-1.5 pb-1 border-b border-[#3A5BA0]/40">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C9A24A]" />
              <span>How Ordering Works</span>
            </h4>
            <ol className="space-y-2 text-xs text-[#DCE4F3]">
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C9A24A] text-[#14295A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>Select nearest Kolkata kitchen</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C9A24A] text-[#14295A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>Customize sweetness, ice & toppings</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C9A24A] text-[#14295A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>Dispatch order via WhatsApp receipt</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full bg-[#C9A24A] text-[#14295A] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  4
                </span>
                <span>Fresh takeaway or artisan dine-in experience</span>
              </li>
            </ol>
          </div>

          {/* Card 4: Hours & Schedule (Beige-50 Card) */}
          <div className="bg-[#FBF7EF] text-[#14295A] p-5 rounded-card border border-[#E2D3B8] shadow-sm space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 pb-1 border-b border-[#E2D3B8]">
                <Clock className="w-3.5 h-3.5 text-[#9C7A2E] shrink-0" />
                <h4 className="text-[#14295A] font-bold text-xs uppercase tracking-wider font-heading">
                  Hours & Schedule
                </h4>
              </div>
              <p className="text-xs text-[#14295A] font-semibold leading-relaxed">
                Monday – Sunday: 10:00 AM – 11:30 PM
              </p>
              <p className="text-[11px] text-[#3A5BA0]">
                Orders accepted until 11:00 PM daily.
              </p>
            </div>

            <div className="pt-2 border-t border-[#E2D3B8]">
              <p className="text-[11px] text-[#3A5BA0] leading-relaxed">
                Operated across Kolkata kitchens (Salt Lake & central hubs). All items freshly prepared upon order transmission.
              </p>
            </div>
          </div>

        </div>

        {/* Footer Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-[#1F3D7A] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8FA6D1]">
          <p>© {new Date().getFullYear()} Dream Bubbles. Handcrafted in Kolkata.</p>
          <p className="text-center sm:text-right text-[#DCE4F3]">Hand-drawn with love for bubble tea enthusiasts.</p>
        </div>
      </div>
    </footer>
  );
}