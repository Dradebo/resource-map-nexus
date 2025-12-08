import Link from "next/link";
import { Button } from "@/components/ui/button";
import HomepageMap from "@/components/homepage-map";
import 'leaflet/dist/leaflet.css';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          Community Resource Locator
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          {/* Entrepreneurs Section */}
          <div className="p-6 border rounded-lg shadow-lg h-full flex flex-col justify-between">
            <h2 className="text-2xl font-semibold mb-4">Connect to a hub</h2>
            <p className="mb-4">
              Find resources and grow your business with
              the support of community hubs.
            </p>
            <Button asChild className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded shadow font-semibold w-fit">
              <Link href="/entrepreneur">Get Started</Link>
            </Button>
          </div>

          {/* Resource Hubs Section */}
          <div className="p-6 border rounded-lg shadow-lg h-full flex flex-col justify-between">
            <h2 className="text-2xl font-semibold mb-4">Register your hub</h2>
            <p className="mb-4">
              Register your hub, manage resources, and connect with entrepreneurs
              in your community.
            </p>
            <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded shadow font-semibold w-fit">
              <Link href="/hub/register">Register Hub</Link>
            </Button>
          </div>

          
        </div>

        {/* Map Preview Section */}
        <div className="mt-16 text-center">
          <h2 className="text-3xl font-semibold mb-4">
            Find Resources Near You
          </h2>
          <p className="mb-8">
            Explore our interactive map to discover resource hubs and services in
            your area.
          </p>
          <div className="mb-8">
            {/* Simple Map Preview */}
            <HomepageMap />
          </div>
          <Button asChild size="lg">
            <Link href="/map">View Map</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
