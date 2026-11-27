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
      className={`rounded-card border bg-[#FBF7EF] text-[#14295A] overflow-hidden transition-colors flex flex-col justify-between shadow-card ${
        isSelected
          ? 'border-[#C9A24A] ring-2 ring-[#C9A24A]'
          : 'border-[#E2D3B8] hover:border-[#C9A24A]'
      }`}
    >
      <div>
        {/* Outlet Image */}
        <div className="relative h-40 sm:h-44 w-full overflow-hidden bg-[#F3EADB]">
          <SafeImage
            src={outlet.imageUrl}
            alt={outlet.name}
            className="w-full h-full object-cover"
            loading="lazy"
            iconClassName="w-10 h-10 text-[#9C7A2E]/75"
          />

          {/* Rating Badge */}
          <div className="absolute top-2 right-2 bg-white/95 px-2 py-0.5 rounded text-[11px] font-bold text-[#14295A] flex items-center gap-1 shadow-xs border border-[#E2D3B8]">
            <Star className="w-3 h-3 text-[#C9A24A] fill-[#C9A24A]" />
            <span>{outlet.rating || 4.8}</span>
          </div>

          {/* Distance Badge */}
          {outlet.distanceKm !== undefined && (
            <div className="absolute top-2 left-2 bg-[#14295A] text-[#E8CF8F] px-2 py-0.5 rounded text-[10px] font-semibold flex items-center gap-1 shadow-xs border border-[#C9A24A]">
              <Navigation className="w-3 h-3" />
              <span>{outlet.distanceKm} km away</span>
            </div>
          )}
        </div>

        {/* Content Details */}
        <div className="p-3.5 space-y-2">
          <div>
            <h3 className="font-bold text-sm text-[#14295A] font-heading leading-snug truncate">
              {outlet.name}
            </h3>
            <p className="text-[11px] text-[#3A5BA0] font-medium">{outlet.city}</p>
          </div>

          <div className="flex items-start gap-1.5 text-xs text-[#14295A]">
            <MapPin className="w-3.5 h-3.5 text-[#8FA6D1] shrink-0 mt-0.5" />
            <span className="line-clamp-2 leading-relaxed">{outlet.address}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#3A5BA0]">
            <Clock className="w-3.5 h-3.5 text-[#8FA6D1] shrink-0" />
            <span>{outlet.openingHours}</span>
          </div>

          {outlet.tags && outlet.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {outlet.tags.map((tag, i) => (
                <span
                  key={i}
                  className="bg-[#F3EADB] text-[#14295A] text-[10px] font-medium px-1.5 py-0.2 rounded border border-[#E2D3B8]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: Call, WhatsApp & Select */}
      <div className="p-3.5 pt-0 space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <a
            href={`tel:${outlet.phone}`}
            className="flex-1 min-w-[70px] flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-[#E2D3B8] hover:bg-[#F3EADB] text-[#14295A] text-xs font-semibold transition-colors"
            title="Call Outlet"
          >
            <Phone className="w-3.5 h-3.5 text-[#1F3D7A]" />
            <span>Call</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 min-w-[70px] flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-[#E2D3B8] hover:bg-[#F3EADB] text-[#14295A] text-xs font-semibold transition-colors"
            title="Chat on WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#3F7D5C]" />
            <span>Chat</span>
          </a>

          {hasOutletLocation(outlet) ? (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-[110px] flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-white border border-[#E2D3B8] hover:bg-[#F3EADB] text-[#1F3D7A] hover:text-[#C9A24A] text-[11px] font-semibold transition-colors whitespace-nowrap"
              title="Get directions"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>Get directions</span>
            </a>
          ) : (
            <span className="flex-1 min-w-[80px] flex items-center justify-center py-1.5 px-2 rounded-lg bg-[#F3EADB]/50 border border-[#E2D3B8] text-[#8FA6D1] text-[11px]">
              No map
            </span>
          )}
        </div>

        {/* Select Outlet Button - Gold CTA */}
        <button
          type="button"
          onClick={handleSelect}
          className={`w-full py-2 rounded-lg text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs ${
            isSelected
              ? 'bg-[#C9A24A] text-[#14295A]'
              : 'bg-transparent border-1.5 border-[#14295A] text-[#14295A] hover:bg-[#F3EADB]'
          }`}
        >
          {isSelected ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#14295A]" />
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