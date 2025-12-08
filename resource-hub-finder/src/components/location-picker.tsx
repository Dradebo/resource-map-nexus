"use client";
import { useState, useEffect, useRef, useMemo } from "react";
import dynamic from "next/dynamic";
import { LatLngExpression, LeafletMouseEvent } from "leaflet";
import { useMapEvents } from "react-leaflet";

// Dynamically import map components to avoid SSR issues
const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address?: string }) => void;
  initialLocation?: { lat: number; lng: number };
  height?: string;
}

// Component to handle map clicks
function LocationMarker({ position, onLocationSelect }: { 
  position: LatLngExpression | null; 
  onLocationSelect: (location: { lat: number; lng: number }) => void;
}) {
  useMapEvents({
    click(e: LeafletMouseEvent) {
      const { lat, lng } = e.latlng;
      onLocationSelect({ lat, lng });
    },
  });

  return position === null ? null : <Marker position={position} />;
}

export default function LocationPicker({ onLocationSelect, initialLocation, height = "400px" }: LocationPickerProps) {
  const [position, setPosition] = useState<LatLngExpression | null>(
    initialLocation ? [initialLocation.lat, initialLocation.lng] : null
  );
  const [address, setAddress] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [mapCenter, setMapCenter] = useState<LatLngExpression>([0.3476, 32.5825]); // Default to Kampala
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Uganda bounds for location detection
  const ugandaBounds = useMemo(() => ({
    north: 4.234,
    south: -1.481,
    east: 35.036,
    west: 29.573
  }), []);

  // Default centers for different regions
  const locationDefaults = useMemo(() => ({
    uganda: [0.3476, 32.5825] as LatLngExpression, // Kampala
    eastAfrica: [-1.2921, 36.8219] as LatLngExpression, // Nairobi (regional fallback)
    africa: [0.0236, 37.9062] as LatLngExpression, // Central Africa
    world: [0.3476, 32.5825] as LatLngExpression // Default to Uganda for this project
  }), []);

  // Detect user's approximate location and set appropriate map center
  useEffect(() => {
    setIsClient(true);
    
    // Try to get user's general location for better map centering
    const detectUserRegion = async () => {
      try {
        // Use IP-based geolocation (non-intrusive, no permission required)
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        if (data.latitude && data.longitude) {
          const userLat = parseFloat(data.latitude);
          const userLng = parseFloat(data.longitude);
          
          // Check if user is in Uganda
          if (userLat >= ugandaBounds.south && userLat <= ugandaBounds.north &&
              userLng >= ugandaBounds.west && userLng <= ugandaBounds.east) {
            // User is in Uganda, use their approximate location
            setMapCenter([userLat, userLng]);
            setUserLocation({ lat: userLat, lng: userLng });
          } else if (data.country_code === 'KE' || data.country_code === 'TZ' || 
                     data.country_code === 'RW' || data.country_code === 'UG') {
            // User is in East Africa, use regional center
            setMapCenter(locationDefaults.eastAfrica);
          } else if (data.continent_code === 'AF') {
            // User is in Africa, use Africa center but still default to Uganda for this project
            setMapCenter(locationDefaults.uganda);
          } else {
            // User is outside Africa, default to Uganda (this is a Ugandan project)
            setMapCenter(locationDefaults.uganda);
          }
          
          console.log(`User detected in: ${data.city}, ${data.country_name}`);
        }
      } catch (error) {
        console.log('IP geolocation failed, using Uganda default:', error);
        // Fallback to Uganda default
        setMapCenter(locationDefaults.uganda);
      }
    };

    detectUserRegion();
  }, [locationDefaults.eastAfrica, locationDefaults.uganda, ugandaBounds.east, ugandaBounds.north, ugandaBounds.south, ugandaBounds.west]);

  const handleLocationSelect = async (location: { lat: number; lng: number }) => {
    const newPosition: LatLngExpression = [location.lat, location.lng];
    setPosition(newPosition);
    
    // Try to get address from coordinates (reverse geocoding)
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.lat}&lon=${location.lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      const addressString = data.display_name || `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`;
      setAddress(addressString || "");
      
      onLocationSelect({
        lat: location.lat,
        lng: location.lng,
        address: addressString
      });
    } catch (error) {
      console.error("Error getting address:", error);
      const addressString = `${location.lat.toFixed(6)}, ${location.lng.toFixed(6)}`;
      setAddress(addressString || "");
      
      onLocationSelect({
        lat: location.lat,
        lng: location.lng,
        address: addressString
      });
    }
  };

  const handleAddressSearch = async (searchAddress: string) => {
    if (!searchAddress.trim()) return;
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchAddress)}&limit=1&countrycodes=ug`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);
        
        handleLocationSelect({ lat, lng });
        
        // Center map on the found location
        if (mapRef.current) {
          mapRef.current.setView([lat, lng], 15);
        }
      } else {
        alert("Location not found. Please try a different search term or click on the map.");
      }
    } catch (error) {
      console.error("Error searching for address:", error);
      alert("Error searching for location. Please try again.");
    }
  };

  const getCurrentLocation = () => {
    if ("geolocation" in navigator) {
      // Show loading state
      setAddress("Getting your location...");
      
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          handleLocationSelect({ lat: latitude, lng: longitude });
          
          // Center map on current location
          if (mapRef.current) {
            mapRef.current.setView([latitude, longitude], 16);
          }
          
          // Show accuracy info for mobile users
          const accuracyText = accuracy < 100 ? " (High accuracy)" : accuracy < 1000 ? " (Medium accuracy)" : " (Low accuracy)";
          console.log(`Location accuracy: ${accuracy}m${accuracyText}`);
        },
        (error) => {
          console.error("Error getting current location:", error);
          setAddress("");
          
          let errorMessage = "Unable to get your current location. ";
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage += "Permission denied. Please enable location access in your browser settings.";
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage += "Location information is unavailable.";
              break;
            case error.TIMEOUT:
              errorMessage += "Location request timed out.";
              break;
            default:
              errorMessage += "Please search for an address or click on the map.";
              break;
          }
          alert(errorMessage);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  if (!isClient) {
    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Search for an address..."
              className="flex-1 border rounded px-3 py-2 text-sm sm:text-base"
              disabled
            />
            <button
              type="button"
              className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded disabled:opacity-50 text-sm sm:text-base"
              disabled
            >
              Search
            </button>
          </div>
          <button
            type="button"
            className="w-full bg-green-600 text-white px-4 py-3 rounded disabled:opacity-50 text-sm sm:text-base"
            disabled
          >
            📍 Use My Current Location
          </button>
        </div>
        <div 
          className="border rounded bg-gray-100 flex items-center justify-center"
          style={{ height }}
        >
          <p className="text-gray-500">Loading map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Mobile-optimized controls */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Search for an address..."
            className="flex-1 border rounded px-3 py-2 text-sm sm:text-base"
            value={address || ""}
            onChange={(e) => setAddress(e.target.value || "")}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddressSearch(address);
              }
            }}
          />
          <button
            type="button"
            onClick={() => handleAddressSearch(address)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 sm:px-4 py-2 rounded text-sm sm:text-base whitespace-nowrap"
          >
            Search
          </button>
        </div>
        <button
          type="button"
          onClick={getCurrentLocation}
          className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded text-sm sm:text-base font-medium flex items-center justify-center gap-2"
        >
          <span>📍</span>
          Use My Current Location
        </button>
      </div>
      
      <div className="border rounded overflow-hidden" style={{ height }}>
        <MapContainer
          center={position || mapCenter}
          zoom={position ? 15 : userLocation ? 12 : 10}
          style={{ height: "100%", width: "100%" }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <LocationMarker position={position} onLocationSelect={handleLocationSelect} />
        </MapContainer>
      </div>
      
      {position && (
        <div className="text-sm text-gray-600">
          <p><strong>Selected Location:</strong></p>
          <p>{address || `${(position as [number, number])[0].toFixed(6)}, ${(position as [number, number])[1].toFixed(6)}`}</p>
          <p><strong>Coordinates:</strong> {(position as [number, number])[0].toFixed(6)}, {(position as [number, number])[1].toFixed(6)}</p>
        </div>
      )}
      
      <div className="text-sm text-gray-500">
        <p>💡 <strong>Tip:</strong> Click on the map to select your exact location, search for an address, or use your current location.</p>
      </div>
    </div>
  );
}
