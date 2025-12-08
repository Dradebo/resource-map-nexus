'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import { MapPin, Globe, Mail, Phone, Calendar, ExternalLink, ArrowLeft } from "lucide-react";
import dynamic from 'next/dynamic';

// Dynamically import the map component to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false });

interface ResourceHub {
  id: number;
  name: string;
  description: string;
  address: string;
  latitude?: number;
  longitude?: number;
  website: string;
  email: string;
  phone: string;
  location: string;
  type: string;
  target_groups?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export default function HubDetailClient({ hubId }: { hubId: string }) {
  const [hub, setHub] = useState<ResourceHub | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchHub() {
      try {
        setLoading(true);
        const response = await fetch('/get_hubs.php');
        if (!response.ok) {
          throw new Error('Failed to fetch hub data');
        }
        const hubs: ResourceHub[] = await response.json();
        const hubIdNum = parseInt(hubId, 10);
        const foundHub = hubs.find(h => h.id === hubIdNum);
        
        if (!foundHub) {
          setError('Hub not found');
        } else {
          setHub(foundHub);
        }
      } catch (err) {
        setError('Failed to load hub details');
        console.error('Error fetching hub:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchHub();
  }, [hubId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-full mb-6"></div>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-64 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !hub) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="mb-6">
          <Link href="/hub/map" className="text-blue-600 hover:underline flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            Back to Map
          </Link>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6 text-center">
          <h1 className="text-2xl font-bold mb-4">Hub Not Found</h1>
          <p className="text-gray-600 mb-4">
            {error || 'The requested hub could not be found.'}
          </p>
          <Link 
            href="/hub/hubs" 
            className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            View All Hubs
          </Link>
        </div>
      </div>
    );
  }

  const resourceTypes = hub.type ? hub.type.split(",").map(t => t.trim()) : [];
  const targetGroups = hub.target_groups ? hub.target_groups.split(",").map(t => t.trim()) : [];
  const latitude = hub.latitude || 0.3476;  // Default to Kampala
  const longitude = hub.longitude || 32.5825;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Link href="/hub/map" className="text-blue-600 hover:underline flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Map
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{hub.name}</h1>
            <p className="text-gray-600">{hub.description}</p>
          </div>
          {hub.website && (
            <a
              href={hub.website}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2 whitespace-nowrap"
            >
              <ExternalLink className="w-4 h-4" />
              Visit Website
            </a>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Contact Information</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-gray-500 mt-1 flex-shrink-0" />
                <span className="break-words">{hub.address}</span>
              </div>
              {hub.website && (
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <a 
                    href={hub.website} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all"
                  >
                    {hub.website}
                  </a>
                </div>
              )}
              {hub.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <a 
                    href={`mailto:${hub.email}`}
                    className="text-blue-600 hover:underline break-all"
                  >
                    {hub.email}
                  </a>
                </div>
              )}
              {hub.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <a 
                    href={`tel:${hub.phone}`}
                    className="text-blue-600 hover:underline"
                  >
                    {hub.phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Location</h3>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-gray-500" />
              <span>{hub.location}</span>
            </div>
            
            {/* Interactive Map */}
            <div className="h-64 rounded-lg overflow-hidden border">
              <MapContainer
                center={[latitude, longitude]}
                zoom={15}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker position={[latitude, longitude]}>
                  <Popup>
                    <div className="text-center">
                      <strong>{hub.name}</strong><br />
                      {hub.address}
                    </div>
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {resourceTypes.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Resource Types</h3>
              <div className="flex flex-wrap gap-2">
                {resourceTypes.map((type, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {type}
                  </span>
                ))}
              </div>
            </div>
          )}

          {targetGroups.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-3">Target Groups</h3>
              <div className="flex flex-wrap gap-2">
                {targetGroups.map((group, index) => (
                  <span key={index} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                    {group}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6 pt-6 border-t text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Added: {new Date(hub.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Status:</span>
            <span className={`px-2 py-1 rounded-full text-xs ${
              hub.status === "approved" ? "bg-green-100 text-green-800" : 
              hub.status === "pending" ? "bg-yellow-100 text-yellow-800" :
              "bg-gray-100 text-gray-800"
            }`}>
              {hub.status.charAt(0).toUpperCase() + hub.status.slice(1)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-6 border-t">
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              Get Directions
            </a>
            {hub.phone && (
              <a
                href={`tel:${hub.phone}`}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </a>
            )}
            {hub.email && (
              <a
                href={`mailto:${hub.email}`}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Send Email
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
