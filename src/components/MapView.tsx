import React, { useEffect, useRef } from 'react';
import { ScheduleDay } from '../types';
import { MapPin, Navigation, Mountain, ExternalLink } from 'lucide-react';

interface MapViewProps {
  dayPlan: ScheduleDay;
}

export const MapView: React.FC<MapViewProps> = ({ dayPlan }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapsKey = process.env.GOOGLE_MAPS_PLATFORM_KEY || process.env.GOOGLE_MAPS_API_KEY;

  useEffect(() => {
    if (!mapsKey || typeof window === 'undefined' || !(window as any).google) return;

    try {
      const google = (window as any).google;
      const firstItem = dayPlan.items[0];
      const mapCenter = firstItem ? { lat: firstItem.lat, lng: firstItem.lng } : { lat: 20.0120, lng: 41.4650 };

      const map = new google.maps.Map(mapRef.current!, {
        center: mapCenter,
        zoom: 11,
        mapTypeId: 'terrain',
        disableDefaultUI: false
      });

      const routePath: { lat: number; lng: number }[] = [];

      dayPlan.items.forEach((item, idx) => {
        const pos = { lat: item.lat, lng: item.lng };
        routePath.push(pos);

        const marker = new google.maps.Marker({
          position: pos,
          map,
          title: item.locationArabicName,
          label: {
            text: `${idx + 1}`,
            color: '#ffffff',
            fontWeight: 'bold'
          }
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="direction: rtl; font-family: sans-serif; padding: 6px;">
              <h4 style="margin: 0; font-size: 14px; font-weight: bold;">${item.locationArabicName}</h4>
              <p style="margin: 4px 0 0 0; font-size: 12px; color: #666;">الوصول: ${item.arrivalTime} | الانتهاء: ${item.activityEndTime}</p>
            </div>
          `
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });
      });

      if (routePath.length > 1) {
        const polyline = new google.maps.Polyline({
          path: routePath,
          geodesic: true,
          strokeColor: '#059669',
          strokeOpacity: 0.8,
          strokeWeight: 4
        });
        polyline.setMap(map);
      }
    } catch (err) {
      console.warn('Google Maps JS error fallback active:', err);
    }
  }, [dayPlan, mapsKey]);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm space-y-4 p-4">
      
      {/* Header */}
      <div className="flex items-center justify-between px-2 pt-2">
        <div className="flex items-center gap-2">
          <Navigation className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base font-black text-slate-900">مسار خريطة اليوم ({dayPlan.arabicTitle})</h3>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>الإجمالي: {dayPlan.totalDistanceKm} كم</span>
          <span>•</span>
          <span>التنقل: {dayPlan.totalTravelMinutes} دقيقة</span>
        </div>
      </div>

      {/* Map Rendering Container */}
      {mapsKey ? (
        <div ref={mapRef} className="w-full h-80 rounded-2xl bg-slate-100 border border-slate-200" />
      ) : (
        /* Interactive Graphic Map Fallback representation */
        <div className="w-full h-80 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-6 relative flex flex-col justify-between overflow-hidden text-white border border-slate-800">
          
          <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-15" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="bg-slate-800/90 text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-700/80 flex items-center gap-2">
              <Mountain className="w-4 h-4 text-amber-400" />
              <span>خريطة المسار الجبلي المعين (الباحة وسراة)</span>
            </div>

            <a
              href="https://console.cloud.google.com/google/maps-apis"
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-bold text-slate-400 hover:text-white flex items-center gap-1 underline"
            >
              <span>ربط Google Maps Key</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Connected Waypoints Visualizer */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 my-auto">
            {dayPlan.items.map((item, idx) => (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition-all ${
                  item.isMountainTravel 
                    ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                    : 'bg-slate-800/80 border-slate-700 text-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-black text-[10px] flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{item.arrivalTime}</span>
                </div>
                <div className="text-xs font-bold truncate">{item.locationArabicName}</div>
                {item.travelToNextMinutes > 0 && (
                  <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                    <span>➡️ {item.travelToNextMinutes} د (تنقل {item.travelDistanceKm} كم)</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-3">
            <span>ارتفاع جبال الباحة: 2,000+ متر عن سطح البحر</span>
            <span className="text-emerald-400 font-bold">طرق العقبات الجبلية آمنة ومدروسة بالوقت</span>
          </div>

        </div>
      )}

      {/* Stop Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {dayPlan.items.map((item, i) => (
          <div
            key={item.id}
            className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold shrink-0"
          >
            <span className="w-4 h-4 rounded-full bg-slate-800 text-white text-[10px] flex items-center justify-center font-mono">
              {i + 1}
            </span>
            <span className="text-slate-800">{item.locationArabicName}</span>
            <span className="text-slate-500 font-mono text-[10px]">({item.arrivalTime})</span>
          </div>
        ))}
      </div>

    </div>
  );
};
