import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== '';

export default function TravelMap({ locations = [] }: { locations?: any[] }) {
  if (!hasValidKey) {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center text-center p-8 rounded-3xl">
        <div>
          <h3 className="font-bold mb-2">Google Maps Key Required</h3>
          <p className="text-sm text-gray-500">Settings에서 GOOGLE_MAPS_PLATFORM_KEY를 설정해주세요.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-3xl overflow-hidden shadow-inner border border-gray-100">
      <APIProvider apiKey={API_KEY} version="weekly">
        <Map
          defaultCenter={{ lat: 35.1796, lng: 129.0756 }} // Busan default
          defaultZoom={11}
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          {locations.map((loc, i) => (
            <AdvancedMarker 
              key={i} 
              position={loc.position} 
              title={loc.title}
            >
              <Pin background={loc.type === 'food' ? '#f97316' : '#3b82f6'} glyphColor="#fff">
                {loc.type === 'food' ? '🍴' : '📍'}
              </Pin>
            </AdvancedMarker>
          ))}
        </Map>
      </APIProvider>
    </div>
  );
}
