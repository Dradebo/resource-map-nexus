"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

interface ResourceHub {
  id: number;
  name: string;
  type: string;
  address: string;
  createdAt: string;
  latitude?: number;
  longitude?: number;
  [key: string]: unknown;
}

export default function HubsPage() {
  const [hubs, setHubs] = useState<ResourceHub[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHubs = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/get_hubs.php");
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
        <Link
          href="/hub/register"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow font-semibold"
        >
          Register Hub
        </Link>
      </div>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {loading ? (
        <div className="text-center py-8">Loading hubs...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {hubs.map(hub => (
            <Link key={hub.id} href={`/hub/hubs/${hub.id}`}>
              <Card className="cursor-pointer hover:shadow-xl transition-shadow h-full">
                <CardHeader>
                  <CardTitle className="text-lg">{hub.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 font-semibold text-gray-700">{hub.type}</div>
                  <div className="mb-2 text-gray-600 text-sm">{hub.address}</div>
                  <div className="text-xs text-gray-400">Created: {new Date(hub.createdAt).toLocaleDateString()}</div>
                  <div className="mt-3 text-blue-600 text-sm font-medium hover:underline">
                    View Details →
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
