'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '@/lib/supabase';

interface Resource {
  id: string;
  name: string;
  type: string;
  address: string;
  description: string;
  latitude: number;
  longitude: number;
  services: { name: string }[];
}

interface ResourceMapProps {
  onResourceSelect?: (resource: Resource) => void;
  selectedType?: string;
  searchQuery?: string;
}

const customIcon = new Icon({
  iconUrl: '/marker-icon.png',
  iconRetinaUrl: '/marker-icon-2x.png',
  shadowUrl: '/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function ResourceMap({ onResourceSelect, selectedType, searchQuery }: ResourceMapProps) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchResources();
  }, [selectedType, searchQuery]);

  const fetchResources = async () => {
    try {
      let query = supabase
        .from('resources')
        .select(`
          *,
          services (
            name
          )
        `);

      if (selectedType && selectedType !== 'all') {
        query = query.eq('type', selectedType);
      }

      if (searchQuery) {
        query = query.or(`name.ilike.%${searchQuery}%,address.ilike.%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Filter out resources without coordinates
      const validResources = data.filter(
        (resource) => resource.latitude && resource.longitude
      );

      setResources(validResources);
    } catch (err) {
      setError('Failed to fetch resources');
      console.error('Error fetching resources:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="h-[600px] flex items-center justify-center">Loading map...</div>;
  }

  if (error) {
    return <div className="h-[600px] flex items-center justify-center text-red-500">{error}</div>;
  }

  return (
    <MapContainer
      center={[37.7749, -122.4194]} // Default to San Francisco
      zoom={13}
      className="h-[600px] w-full rounded-lg"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {resources.map((resource) => (
        <Marker
          key={resource.id}
          position={[resource.latitude, resource.longitude]}
          icon={customIcon}
          eventHandlers={{
            click: () => onResourceSelect?.(resource),
          }}
        >
          <Popup>
            <div className="p-2">
              <h3 className="font-bold">{resource.name}</h3>
              <p className="text-sm text-gray-600">{resource.type}</p>
              <p className="text-sm">{resource.address}</p>
              {resource.services.length > 0 && (
                <div className="mt-2">
                  <p className="text-sm font-semibold">Services:</p>
                  <ul className="text-sm">
                    {resource.services.map((service) => (
                      <li key={service.name}>{service.name}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
} 