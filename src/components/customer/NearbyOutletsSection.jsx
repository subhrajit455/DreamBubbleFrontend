import React, { useState } from 'react';
import { MapPin, Navigation, Search, RefreshCw } from 'lucide-react';
import { useOutlet } from '../../context/OutletContext';
import OutletCard from './OutletCard';

export default function NearbyOutletsSection() {
  const {
    outlets,
    selectedOutlet,
    changeSelectedOutlet,
    detectLocation,
    isLocating,
    userCoords,
    loading,
  } = useOutlet();

  const [searchTerm, setSearchTerm] = useState('');

  const filteredOutlets = outlets.filter((o) => {
    const q = searchTerm.toLowerCase();
    return (
      o.name.toLowerCase().includes(q) ||
      o.city.toLowerCase().includes(q) ||
      o.address.toLowerCase().includes(q)
    );
  });

  return (
    <section className="py-6 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Header and Search Container - Solid Beige-50 Surface */}
      <div className="bg-[#FBF7EF] text-[#14295A] p-5 sm:p-6 rounded-card border border-[#E2D3B8] shadow-card space-y-5">
        
        {/* Header with Title and Geolocation Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold text-[#14295A] font-heading tracking-tight">
              Kitchen Outlets
            </h1>
            <p className="text-[#3A5BA0] text-xs sm:text-sm max-w-xl">
              Choose your nearest kitchen to ensure drinks arrive at optimal freshness and tapioca pearls remain soft and chewy.
            </p>
          </div>

          {/* Action button - Primary Gold CTA */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={detectLocation}
              disabled={isLocating}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C9A24A] hover:bg-[#E8CF8F] text-[#14295A] font-bold text-xs sm:text-sm transition-colors shadow-xs disabled:opacity-50"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Detecting coordinates...' : 'Find Nearest (GPS)'}</span>
            </button>

            {userCoords && (
              <span className="text-xs bg-[#F3EADB] text-[#14295A] border border-[#E2D3B8] px-2.5 py-2 rounded-lg font-medium">
                GPS active
              </span>
            )}
          </div>
        </div>

        {/* Search bar */}
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-[#8FA6D1] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by neighborhood, city, or address..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-white border border-[#E2D3B8] text-xs sm:text-sm text-[#14295A] placeholder-[#8FA6D1] focus:outline-none focus:ring-1 focus:ring-[#C9A24A] focus:border-[#C9A24A] shadow-xs"
          />
        </div>
      </div>

      {/* Outlets Grid */}
      {loading ? (
        <div className="text-center py-16 bg-[#14295A]/80 rounded-card border border-[#1F3D7A] text-[#DCE4F3]">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#DCE4F3] mb-2" />
          <span className="text-xs font-semibold">Loading outlets...</span>
        </div>
      ) : filteredOutlets.length === 0 ? (
        <div className="text-center py-12 bg-[#FBF7EF] rounded-card border border-[#E2D3B8] p-6 space-y-1 shadow-card">
          <MapPin className="w-6 h-6 text-[#8FA6D1] mx-auto mb-1" />
          <h3 className="font-bold text-sm text-[#14295A] font-heading">No outlets match your search</h3>
          <p className="text-xs text-[#3A5BA0]">Try searching a different location.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredOutlets.map((outlet) => (
            <OutletCard
              key={outlet._id}
              outlet={outlet}
              isSelected={selectedOutlet?._id === outlet._id}
              onSelect={changeSelectedOutlet}
            />
          ))}
        </div>
      )}
    </section>
  );
}