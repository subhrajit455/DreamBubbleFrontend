import React from 'react';
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Star,
  Check,
  Navigation,
} from 'lucide-react';
import { useOutlet } from '../../context/OutletContext';
import SafeImage from '../common/SafeImage';
import {
  hasOutletLocation,
  getGoogleMapsSearchUrl,
  getWhatsAppUrl,
} from '../../utils/outletLinks';

export default function OutletCard({ outlet, onSelect, isSelected }) {
  const { changeSelectedOutlet } = useOutlet();

  const handleSelect = () => {
    changeSelectedOutlet(outlet);
    if (onSelect) onSelect(outlet);
  };

  const whatsappUrl = getWhatsAppUrl(
    outlet.whatsappNumber,
    `Hi Dream Bubbles (${outlet.name}), I would like to place an order!`
  );
  const mapsUrl = getGoogleMapsSearchUrl(outlet);

  return (
    <div
      className={`rounded-[24px] glass-card glass-card-hover p-3 flex flex-col justify-between transition-all ${
        isSelected ? 'border-accent/70 ring-1 ring-accent/50' : ''
      }`}
    >
      <div>
        {/* Outlet Image */}
        <div className="relative h-40 sm:h-44 w-full rounded-[18px] overflow-hidden bg-[#241E1A]">
          <SafeImage
            src={outlet.imageUrl}
            alt={outlet.name}
            className="w-full h-full object-cover"
            loading="lazy"
            iconClassName="w-10 h-10 text-accent-amber/70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />

          {/* Rating Badge */}
          <div className="absolute top-2.5 right-2.5 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold text-white flex items-center gap-1 border border-white/15">
            <Star className="w-3 h-3 text-accent-amber fill-accent-amber" />
            <span>{outlet.rating || 4.8}</span>
          </div>

          {/* Distance Badge */}
          {outlet.distanceKm !== undefined && (
            <div className="absolute top-2.5 left-2.5 badge-spicy px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1">
              <Navigation className="w-3 h-3" />
              <span>{outlet.distanceKm} km away</span>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="p-2.5 pt-3.5 space-y-2">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-white font-heading leading-snug truncate">
              {outlet.name}
            </h3>
            <p className="text-[11px] text-accent-amber font-semibold">{outlet.city}</p>
          </div>

          <div className="flex items-start gap-1.5 text-xs text-txt-secondary">
            <MapPin className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
            <span className="line-clamp-2 leading-relaxed">{outlet.address}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-txt-muted">
            <Clock className="w-3.5 h-3.5 text-accent-amber shrink-0" />
            <span>{outlet.openingHours}</span>
          </div>

          {outlet.tags && outlet.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {outlet.tags.map((tag, i) => (
                <span
                  key={i}
                  className="bg-white/[0.06] text-txt-secondary text-[10px] font-medium px-2.5 py-0.5 rounded-full border border-white/10"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-2 pt-1 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <a
            href={`tel:${outlet.phone}`}
            className="flex-1 min-w-[70px] flex items-center justify-center gap-1 py-2 px-2.5 rounded-full pill-opt text-xs font-semibold"
            title="Call Outlet"
          >
            <Phone className="w-3.5 h-3.5 text-accent-amber" />
            <span>Call</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[70px] flex items-center justify-center gap-1 py-2 px-2.5 rounded-full pill-opt text-xs font-semibold"
            title="Chat on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 text-success" />
            <span>Chat</span>
          </a>

          {hasOutletLocation(outlet) ? (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[105px] flex items-center justify-center gap-1 py-2 px-2.5 rounded-full pill-opt text-[11px] font-semibold whitespace-nowrap"
              title="Get directions"
            >
              <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>Directions</span>
            </a>
          ) : (
            <span className="flex-1 min-w-[80px] flex items-center justify-center py-2 px-2 rounded-full bg-white/[0.03] border border-white/[0.06] text-txt-muted text-[11px]">
              No map
            </span>
          )}
        </div>

        {/* Select Outlet CTA */}
        <button
          type="button"
          onClick={handleSelect}
          className={`w-full py-2.5 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            isSelected ? 'btn-flame text-white' : 'pill-opt hover:border-accent/50 text-white'
          }`}
        >
          {isSelected ? (
            <>
              <Check className="w-3.5 h-3.5 text-white" />
              <span>Selected Kitchen</span>
            </>
          ) : (
            <span>Select Kitchen</span>
          )}
        </button>
      </div>
    </div>
  );
}
