"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useMemo, useRef } from "react";
import 'leaflet/dist/leaflet.css';
import { Card } from "@/components/ui/card";

const MapContainer = dynamic(() => import("react-leaflet").then(mod => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(mod => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(mod => mod.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(mod => mod.Popup), { ssr: false });

interface ResourceHub {
  id: number;
  name: string;
  type: string;
  target_groups?: string;
  address: string;
  createdAt: string;
  latitude?: number;
  longitude?: number;
  location: string;
}

export default function MapPage() {
  const [hubs, setHubs] = useState<ResourceHub[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [resourceTypes, setResourceTypes] = useState<string[]>([]);
  const [targetGroups, setTargetGroups] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [selectedTags, setSelectedTags] = useState<{type: string; value: string}[]>([]); // {type, value}
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [userMapCenter, setUserMapCenter] = useState<[number, number]>([0.3476, 32.5825]); // Default to Kampala
  const inputRef = useRef<HTMLInputElement>(null);

  // Uganda bounds for location detection
  const ugandaBounds = useMemo(() => ({
    north: 4.234,
    south: -1.481,
    east: 35.036,
    west: 29.573
  }), []);

  // Location defaults
  const locationDefaults = useMemo(() => ({
    uganda: [0.3476, 32.5825] as [number, number], // Kampala
    eastAfrica: [-1.2921, 36.8219] as [number, number], // Nairobi
    world: [0.3476, 32.5825] as [number, number] // Default to Uganda
  }), []);

  useEffect(() => {
    const fetchHubs = async () => {
      setError(null);
      try {
        // Fetch from PHP endpoint instead of mock JSON
        const res = await fetch("/get_hubs.php");
        if (!res.ok) throw new Error("Failed to fetch hubs");
        const data: ResourceHub[] = await res.json();
        setHubs(data);
        // Extract unique resource types
        const allTypes = data.flatMap((hub: ResourceHub) => hub.type.split(",").map((t: string) => t.trim()));
        setResourceTypes(Array.from(new Set(allTypes)));
        // Extract unique target groups
        const allTargetGroups = data.flatMap((hub: ResourceHub) => 
          hub.target_groups ? hub.target_groups.split(",").map((g: string) => g.trim()) : []
        );
        setTargetGroups(Array.from(new Set(allTargetGroups)));
        // Extract unique districts (location field)
        const allDistricts = data.map((hub: ResourceHub) => hub.location).filter(Boolean);
        setDistricts(Array.from(new Set(allDistricts)));
        // Extract unique areas (from address, after comma, before 'Uganda')
        const allAreas = data.map((hub: ResourceHub) => {
          const addr = hub.address || "";
          if (addr.includes(",")) {
            const parts = addr.split(",");
            return parts[0].trim();
          }
          return addr.trim();
        }).filter(Boolean);
        setAreas(Array.from(new Set(allAreas)));
      } catch {
        setError("Failed to fetch hubs");
      }
    };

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
            setUserMapCenter([userLat, userLng]);
          } else if (data.country_code === 'KE' || data.country_code === 'TZ' || 
                     data.country_code === 'RW' || data.country_code === 'UG') {
            // User is in East Africa, use regional center
            setUserMapCenter(locationDefaults.eastAfrica);
          } else {
            // Default to Uganda (this is a Ugandan project)
            setUserMapCenter(locationDefaults.uganda);
          }
          
          console.log(`Map page centered for user in: ${data.city}, ${data.country_name}`);
        }
      } catch {
        console.log('IP geolocation failed, using Uganda default');
        setUserMapCenter(locationDefaults.uganda);
      }
    };

    fetchHubs();
    detectUserRegion();
  }, [locationDefaults.eastAfrica, locationDefaults.uganda, ugandaBounds.east, ugandaBounds.north, ugandaBounds.south, ugandaBounds.west]);

  // Gather all filterable options
  const allOptions = useMemo(() => {
    const options: { type: string; value: string }[] = [];
    resourceTypes.forEach(type => options.push({ type: "Resource Type", value: type }));
    targetGroups.forEach(group => options.push({ type: "Target Group", value: group }));
    districts.forEach(district => options.push({ type: "District", value: district }));
    areas.forEach(area => options.push({ type: "Area", value: area }));
    hubs.forEach(hub => options.push({ type: "Hub Name", value: hub.name }));
    return options;
  }, [resourceTypes, targetGroups, districts, areas, hubs]);

  // Filter dropdown options based on input and not already selected
  const filteredOptions = useMemo(() => {
    return allOptions.filter(opt =>
      opt.value.toLowerCase().includes(inputValue.toLowerCase()) &&
      !selectedTags.some(tag => tag.type === opt.type && tag.value === opt.value)
    );
  }, [allOptions, inputValue, selectedTags]);

  // Filtering logic based on selected tags
  const filteredHubs = useMemo(() => {
    return hubs.filter(hub => {
      return selectedTags.every(tag => {
        if (tag.type === "Resource Type") {
          return hub.type.split(",").map((t: string) => t.trim()).includes(tag.value);
        }
        if (tag.type === "Target Group") {
          const hubTargetGroups = hub.target_groups ? hub.target_groups.split(",").map((g: string) => g.trim()) : [];
          return hubTargetGroups.includes(tag.value);
        }
        if (tag.type === "District") {
          return hub.location === tag.value;
        }
        if (tag.type === "Area") {
          const addr = hub.address || "";
          const area = addr.includes(",") ? addr.split(",")[0].trim() : addr.trim();
          return area === tag.value;
        }
        if (tag.type === "Hub Name") {
          return hub.name === tag.value;
        }
        return true;
      });
    });
  }, [hubs, selectedTags]);

  // Handlers
  const handleInputFocus = () => setDropdownOpen(true);
  const handleInputBlur = () => setTimeout(() => setDropdownOpen(false), 150); // delay for click
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value);
  const handleOptionClick = (opt: { type: string; value: string }) => {
    setSelectedTags(prev => [...prev, opt]);
    setInputValue("");
    setDropdownOpen(true);
    if (inputRef.current) inputRef.current.focus();
  };
  const handleTagRemove = (idx: number) => {
    setSelectedTags(prev => prev.filter((_, i) => i !== idx));
  };
  const handleClearAll = () => {
    setSelectedTags([]);
    setInputValue("");
  };

  // Calculate map center based on filtered hubs or user location
  const mapCenter = useMemo(() => {
    if (filteredHubs.length === 0) return userMapCenter;
    const valid = filteredHubs.filter(h => typeof h.latitude === 'number' && typeof h.longitude === 'number');
    if (valid.length === 0) return userMapCenter;
    const avgLat = valid.reduce((sum, h) => sum + (h.latitude ?? 0), 0) / valid.length;
    const avgLng = valid.reduce((sum, h) => sum + (h.longitude ?? 0), 0) / valid.length;
    return [avgLat, avgLng];
  }, [filteredHubs, userMapCenter]);

  return (
    <div style={{ height: "70vh", width: "100%", margin: "2rem auto" }}>
      <h1 className="text-3xl font-bold mb-4">Resource Hub Map</h1>
      <Card className="mb-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {/* Tags */}
            {selectedTags.map((tag, idx) => (
              <span key={tag.type + tag.value} className="flex items-center bg-green-100 text-green-800 px-2 py-1 rounded text-xs mr-1 mb-1">
                {tag.value}
                <button
                  className="ml-1 text-green-700 hover:text-red-500"
                  onClick={() => handleTagRemove(idx)}
                  aria-label="Remove tag"
                  type="button"
                >
                  &times;
                </button>
              </span>
            ))}
            {/* Input */}
            <div className="relative flex-1 min-w-[180px]">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onFocus={handleInputFocus}
                onBlur={handleInputBlur}
                onChange={handleInputChange}
                placeholder={selectedTags.length === 0 ? "Type to search or filter..." : "Add more filters..."}
                className="px-3 py-2 border border-gray-300 rounded w-full bg-white dark:bg-[#0a0a0a] text-foreground focus:outline-none focus:ring-2 focus:ring-green-500 transition-colors"
              />
              {/* Dropdown */}
              {dropdownOpen && filteredOptions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1 bg-white border rounded shadow z-20 max-h-48 overflow-y-auto">
                  {filteredOptions.map(opt => (
                    <div
                      key={opt.type + opt.value}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex justify-between"
                      onMouseDown={() => handleOptionClick(opt)}
                    >
                      <span>{opt.value}</span>
                      <span className="text-xs text-gray-400 ml-2">{opt.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Clear All Button */}
            {selectedTags.length > 0 && (
              <button
                className="ml-2 bg-gray-200 hover:bg-gray-300 text-gray-800 px-3 py-2 rounded shadow"
                onClick={handleClearAll}
                type="button"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </Card>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div style={{ height: "60vh", width: "100%" }}>
        <MapContainer center={mapCenter as [number, number]} zoom={10} style={{ height: "100%", width: "100%" }}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {filteredHubs.map(hub =>
            typeof hub.latitude === 'number' && typeof hub.longitude === 'number' ? (
              <Marker key={hub.id} position={[hub.latitude, hub.longitude]}>
                <Popup>
                  <div>
                    <strong>{hub.name}</strong><br />
                    <span className="text-xs">{hub.type}</span><br />
                    {hub.target_groups && (
                      <span className="text-xs text-purple-600">{hub.target_groups}</span>
                    )}<br />
                    <span className="text-xs text-gray-600">{hub.address}</span>
                  </div>
                </Popup>
              </Marker>
            ) : null
          )}
        </MapContainer>
      </div>
    </div>
  );
}
