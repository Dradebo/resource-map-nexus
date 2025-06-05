"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";

const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

interface ResourceHub {
  id: string;
  name: string;
  type: string;
  address: string;
  created_at: string;
  latitude?: number;
  longitude?: number;
}

export default function HomepageMap() {
  const [hubs, setHubs] = useState<ResourceHub[]>([]);

  useEffect(() => {
    fetch("/hubs.json")
      .then(res => res.json())
      .then(setHubs)
      .catch(() => setHubs([]));
  }, []);

  // Default to San Francisco if no hubs
  const hubsArray = Array.isArray(hubs) ? hubs : [];
  const mapCenter = hubsArray.length > 0 && typeof hubsArray[0].latitude === 'number' && typeof hubsArray[0].longitude === 'number'
    ? [hubsArray[0].latitude, hubsArray[0].longitude]
    : [37.7749, -122.4194];

  return (
    <div style={{ height: "300px", width: "100%", margin: "0 auto", borderRadius: "0.5rem", overflow: "hidden" }}>
      <MapContainer center={mapCenter as [number, number]} zoom={10} style={{ height: "100%", width: "100%" }}>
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
