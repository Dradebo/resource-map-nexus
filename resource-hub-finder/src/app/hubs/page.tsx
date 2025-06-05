"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import dynamic from "next/dynamic";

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
  [key: string]: unknown;
}

export default function HubsPage() {
  const [hubs, setHubs] = useState<ResourceHub[]>([]);
  const [selected, setSelected] = useState<ResourceHub | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHubs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/hubs.json");
        if (!res.ok) throw new Error("Failed to fetch hubs");
        const data = await res.json();
        setHubs(data);
      } catch (err: unknown) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    fetchHubs();
  }, []);

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-6 text-center">Resource Hubs</h1>
      <div className="flex justify-center mb-8">
        <a
          href="/hub/hub/register"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow font-semibold"
        >
          Register Hub
        </a>
      </div>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {hubs.map(hub => (
            <Card
              key={hub.id}
              className="cursor-pointer hover:shadow-xl transition-shadow"
              onClick={() => setSelected(hub)}
            >
              <CardHeader>
                <CardTitle>{hub.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="mb-2 font-semibold text-gray-700">{hub.type}</div>
                <div className="mb-2 text-gray-600">{hub.address}</div>
                <div className="text-xs text-gray-400">Created: {hub.created_at}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {/* Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-lg max-w-lg w-full p-6 relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
              onClick={() => setSelected(null)}
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-2">{selected.name}</h2>
            <div className="mb-2 font-semibold text-gray-700">{selected.type}</div>
            <div className="mb-2 text-gray-600">{selected.address}</div>
            <div className="mb-2 text-xs text-gray-400">Created: {selected.created_at}</div>
            {typeof selected.latitude === "number" && typeof selected.longitude === "number" && (
              <div className="h-64 w-full mt-4 rounded overflow-hidden">
                <MapContainer center={[selected.latitude, selected.longitude]} zoom={13} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[selected.latitude, selected.longitude]}>
                    <Popup>{selected.name}</Popup>
                  </Marker>
                </MapContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
