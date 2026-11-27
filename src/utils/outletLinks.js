const CITY_REFERENCE_COORDS = {
  kolkata: { lat: 22.5726, lng: 88.3639 },
  calcutta: { lat: 22.5726, lng: 88.3639 },
  howrah: { lat: 22.5958, lng: 88.2636 },
  'salt lake': { lat: 22.5867, lng: 88.4172 },
  bidhannagar: { lat: 22.5867, lng: 88.4172 },
  mumbai: { lat: 19.076, lng: 72.8777 },
  'navi mumbai': { lat: 19.033, lng: 73.0297 },
  thane: { lat: 19.2183, lng: 72.9781 },
  delhi: { lat: 28.6139, lng: 77.209 },
  'new delhi': { lat: 28.6139, lng: 77.209 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  noida: { lat: 28.5355, lng: 77.391 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  pune: { lat: 18.5204, lng: 73.8567 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  siliguri: { lat: 26.7271, lng: 88.3953 },
  durgapur: { lat: 23.5204, lng: 87.3119 },
  bhubaneswar: { lat: 20.2961, lng: 85.8245 },
};

const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
};

export function hasOutletLocation(outlet) {
  const lat = outlet?.location?.lat;
  const lng = outlet?.location?.lng;
  if (lat === null || lat === undefined || lat === '' || lng === null || lng === undefined || lng === '') {
    return false;
  }
  const nLat = Number(lat);
  const nLng = Number(lng);
  return Number.isFinite(nLat) && Number.isFinite(nLng) && nLat >= -90 && nLat <= 90 && nLng >= -180 && nLng <= 180;
}

export function getGoogleMapsSearchUrl(outlet) {
  if (!hasOutletLocation(outlet)) return '';
  const lat = Number(outlet.location.lat);
  const lng = Number(outlet.location.lng);
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function getGoogleMapsEmbedUrl(lat, lng) {
  return `https://www.google.com/maps?q=${Number(lat)},${Number(lng)}&z=16&output=embed`;
}

export function checkCityDistanceWarning(city, lat, lng) {
  if (!city || lat === null || lat === undefined || lng === null || lng === undefined) return '';
  const key = String(city).trim().toLowerCase();
  const ref = CITY_REFERENCE_COORDS[key];
  if (!ref) return '';
  const dist = calculateDistanceKm(ref.lat, ref.lng, Number(lat), Number(lng));
  if (dist > 50) {
    return `This location doesn't look like it's in ${city.trim()}. Double-check the link.`;
  }
  return '';
}

export function normalizeIndianWhatsApp(raw) {
  const str = String(raw || '').trim();
  if (!str) return '';
  const digits = str.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `+91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return str;
}

export function getWhatsAppUrl(whatsappNumber, text = '') {
  const digits = String(whatsappNumber || '').replace(/\D/g, '');
  let normalizedDigits = digits;
  if (digits.length === 10) normalizedDigits = `91${digits}`;
  else if (digits.length === 11 && digits.startsWith('0')) normalizedDigits = `91${digits.slice(1)}`;

  if (!normalizedDigits) return '';
  return `https://wa.me/${normalizedDigits}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}
