import React, { useState } from 'react';
import { MapPin, Navigation, Search, RefreshCw, X } from 'lucide-react';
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
    <section className="py-6 sm:py-10 pb-28 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Frosted Glass Header & Pill Search */}
      <div className="glass-card p-5 sm:p-7 rounded-[26px] space-y-5 relative overflow-hidden">
        <div className="absolute -top-16 -right-16 w-52 h-52 rounded-full bg-accent/15 blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full badge-spicy text-[11px] font-bold">
              <MapPin className="w-3 h-3" />
              <span>Kolkata Kitchens</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-heading tracking-tight">
              Choose Your <span className="text-accent-amber">Kitchen</span>
            </h1>
            <p className="text-txt-secondary text-xs sm:text-sm max-w-xl">
              Pick your nearest branch so your drinks and street bites are prepared fresh for takeaway or dine-in.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={detectLocation}
              disabled={isLocating}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-full btn-flame text-xs sm:text-sm font-bold disabled:opacity-50"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span>{isLocating ? 'Detecting coordinates...' : 'Find Nearest (GPS)'}</span>
            </button>

            {userCoords && (
              <span className="text-xs glass-pill text-accent-amber px-3 py-2 rounded-full font-semibold">
                GPS Active
              </span>
            )}
          </div>
        </div>

        {/* Pill Search Bar */}
        <div className="glass-pill rounded-full h-12 px-4 max-w-md w-full flex items-center gap-2.5 relative z-10">
          <Search className="w-4 h-4 text-txt-secondary shrink-0" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by neighborhood, city, or address..."
            className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder-txt-muted focus:outline-none min-w-0"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="text-txt-muted hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Outlets Grid */}
      {loading ? (
        <div className="text-center py-16 glass-card rounded-[24px] text-txt-secondary">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto text-accent mb-2" />
          <span className="text-xs font-semibold">Loading kitchen branches...</span>
        </div>
      ) : filteredOutlets.length === 0 ? (
        <div className="text-center py-12 glass-card rounded-[24px] p-6 space-y-1.5">
          <MapPin className="w-7 h-7 text-accent-amber mx-auto mb-1" />
          <h3 className="font-bold text-sm text-white font-heading">No outlets match your search</h3>
          <p className="text-xs text-txt-muted">Try searching a different neighborhood.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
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
