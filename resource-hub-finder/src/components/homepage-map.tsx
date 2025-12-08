"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useMemo } from "react";
import "leaflet/dist/leaflet.css";

const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

interface ResourceHub {
  id: number;
  name: string;
  type: string;
  address: string;
  createdAt: string;
  latitude?: number;
  longitude?: number;
}

export default function HomepageMap() {
  const [hubs, setHubs] = useState<ResourceHub[]>([]);
  const [mapCenter, setMapCenter] = useState<[number, number]>([0.3476, 32.5825]); // Default to Kampala

  // Uganda bounds for location detection
  const ugandaBounds = useMemo(() => ({
    north: 4.234,
    south: -1.481,
    east: 35.036,
    west: 29.573
  }), []);

  // Location defaults for different regions
  const locationDefaults = useMemo(() => ({
    uganda: [0.3476, 32.5825] as [number, number], // Kampala
    eastAfrica: [-1.2921, 36.8219] as [number, number], // Nairobi
    world: [0.3476, 32.5825] as [number, number] // Default to Uganda for this project
  }), []);

  useEffect(() => {
    // Fetch hubs
    fetch("/get_hubs.php")
      .then(res => res.json())
      .then(setHubs)
      .catch(() => setHubs([]));

    // Detect user location for better map centering
    const detectUserRegion = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        if (data.latitude && data.longitude) {
          const userLat = parseFloat(data.latitude);
          const userLng = parseFloat(data.longitude);
          
          // Check if user is in Uganda
          if (userLat >= ugandaBounds.south && userLat <= ugandaBounds.north &&
              userLng >= ugandaBounds.west && userLng <= ugandaBounds.east) {
            // User is in Uganda, center on their approximate location
            setMapCenter([userLat, userLng]);
          } else if (data.country_code === 'KE' || data.country_code === 'TZ' || 
                     data.country_code === 'RW' || data.country_code === 'UG') {
            // User is in East Africa, use regional center
            setMapCenter(locationDefaults.eastAfrica);
          } else {
            // Default to Uganda (this is a Ugandan project)
            setMapCenter(locationDefaults.uganda);
          }
          
          console.log(`Map centered for user in: ${data.city}, ${data.country_name}`);
        }
      } catch {
        console.log('IP geolocation failed, using Uganda default');
        setMapCenter(locationDefaults.uganda);
      }
    };

    detectUserRegion();
  }, [locationDefaults.eastAfrica, locationDefaults.uganda, ugandaBounds.east, ugandaBounds.north, ugandaBounds.south, ugandaBounds.west]);

  // If hubs are loaded and have coordinates, potentially adjust center
  const hubsArray = Array.isArray(hubs) ? hubs : [];
  const finalMapCenter = hubsArray.length > 0 && typeof hubsArray[0]?.latitude === 'number' && typeof hubsArray[0]?.longitude === 'number'
    ? [hubsArray[0].latitude, hubsArray[0].longitude] as [number, number]
    : mapCenter;

  return (
    <div style={{ height: "300px", width: "100%", margin: "0 auto", borderRadius: "0.5rem", overflow: "hidden" }}>
      <MapContainer center={finalMapCenter} zoom={10} style={{ height: "100%", width: "100%" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {hubsArray.map(hub =>
          typeof hub.latitude === 'number' && typeof hub.longitude === 'number' ? (
            <Marker key={hub.id} position={[hub.latitude, hub.longitude]}>
              <Popup>
                <div>
                  <strong>{hub.name}</strong><br />
                  <span>{hub.type}</span><br />
                  <span>{hub.address}</span>
                </div>
              </Popup>
            </Marker>
          ) : null
        )}
      </MapContainer>
    </div>
  );
}
