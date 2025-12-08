"use client";
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

interface Hub {
  id: number;
  name: string;
  type: string; // comma-separated
  target_groups?: string; // comma-separated
  address: string;
  createdAt: string;
  description: string;
  website: string;
  email: string;
  phone: string;
  location: string;
  status: string;
}

export default function EntrepreneurPage() {
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [search, setSearch] = useState("");
  const [resourceTypes, setResourceTypes] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [targetGroups, setTargetGroups] = useState<string[]>([]);
  const [selectedTargetGroups, setSelectedTargetGroups] = useState<string[]>([]);

  useEffect(() => {
    fetch("/get_hubs.php")
      .then(res => res.json())
      .then((data: Hub[]) => {
        setHubs(data);
        // Extract unique resource types from all hubs
        const allTypes = data.flatMap(hub => hub.type.split(",").map(t => t.trim()));
        setResourceTypes(Array.from(new Set(allTypes)));
        // Extract unique target groups from all hubs
        const allTargetGroups = data.flatMap(hub => 
          hub.target_groups ? hub.target_groups.split(",").map(t => t.trim()) : []
        );
        setTargetGroups(Array.from(new Set(allTargetGroups)));
      })
      .catch(err => {
        console.error("Failed to fetch hubs:", err);
        setHubs([]);
      });
  }, []);

  const handleTypeChange = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleTargetGroupChange = (group: string) => {
    setSelectedTargetGroups(prev =>
      prev.includes(group) ? prev.filter(g => g !== group) : [...prev, group]
    );
  };

  const filteredHubs = useMemo(() => {
    return hubs.filter(hub => {
      const matchesSearch =
        hub.name.toLowerCase().includes(search.toLowerCase()) ||
        hub.location.toLowerCase().includes(search.toLowerCase()) ||
        hub.address.toLowerCase().includes(search.toLowerCase());
      const hubTypes = hub.type.split(",").map(t => t.trim());
      const matchesTypes =
        selectedTypes.length === 0 || selectedTypes.every(t => hubTypes.includes(t));
      const hubTargetGroups = hub.target_groups ? hub.target_groups.split(",").map(g => g.trim()) : [];
      const matchesTargetGroups =
        selectedTargetGroups.length === 0 || selectedTargetGroups.every(g => hubTargetGroups.includes(g));
      return matchesSearch && matchesTypes && matchesTargetGroups;
    });
  }, [hubs, search, selectedTypes, selectedTargetGroups]);

  return (
    <div className="max-w-2xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-4">For Entrepreneurs</h1>
      <p className="mb-4">
        Discover and connect with resource hubs that can help you grow your business. Browse available hubs, and if you have an account, you can connect and apply for support directly.
      </p>
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-2">Find Resource Hubs</h2>
        <input
          type="text"
          className="w-full border rounded px-3 py-2 mb-4"
          placeholder="Search for hubs by name or location"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        {resourceTypes.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Filter by Resource Types:</h3>
            <div className="flex flex-wrap gap-4">
              {resourceTypes.map(type => (
                <label key={type} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(type)}
                    onChange={() => handleTypeChange(type)}
                  />
                  {type}
                </label>
              ))}
            </div>
          </div>
        )}
        {targetGroups.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Filter by Target Groups:</h3>
            <div className="flex flex-wrap gap-4">
              {targetGroups.map(group => (
                <label key={group} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedTargetGroups.includes(group)}
                    onChange={() => handleTargetGroupChange(group)}
                  />
                  {group}
                </label>
              ))}
            </div>
          </div>
        )}
        <ul className="space-y-2">
          {filteredHubs.map(hub => (
            <li key={hub.id} className="border rounded p-4 flex flex-col md:flex-row md:justify-between md:items-center">
              <div>
                <span className="font-semibold">{hub.name}</span> <span className="text-gray-500">({hub.location})</span>
                <div className="text-sm text-gray-600 mb-1">{hub.address}</div>
                <div className="flex flex-wrap gap-2 mb-1">
                  {hub.type.split(",").map(t => (
                    <span key={t} className="bg-green-100 text-green-800 px-2 py-0.5 rounded text-xs">{t}</span>
                  ))}
                </div>
                {hub.target_groups && (
                  <div className="flex flex-wrap gap-2 mb-1">
                    {hub.target_groups.split(",").map(g => (
                      <span key={g} className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-xs">{g.trim()}</span>
                    ))}
                  </div>
                )}
                <div className="text-xs text-gray-400">Created: {hub.createdAt}</div>
              </div>
              <Link
                href={`/hub/${hub.id}`}
                className="bg-green-600 text-white px-3 py-1 rounded mt-2 md:mt-0 md:ml-4 text-center"
              >
                Connect & Apply
              </Link>
            </li>
          ))}
          {filteredHubs.length === 0 && (
            <li className="text-gray-500">No hubs found matching your criteria.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
