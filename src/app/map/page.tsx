import React from "react";
import dynamic from "next/dynamic";

// Dynamically import the Map component with no SSR
const MapComponent = dynamic(() => import("@/components/Map"), {
  ssr: false,
});

export default function MapPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Resource Map</h1>
      <div className="h-[600px] w-full rounded-lg overflow-hidden border">
        <MapComponent />
      </div>
    </div>
  );
} 