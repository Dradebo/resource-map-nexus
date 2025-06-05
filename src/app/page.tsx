import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Users, Info } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-background to-white">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Connect with Community Resources
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Find local community centers, programs, and expert consultants to support your needs.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button asChild size="lg" className="bg-primary hover:bg-primary/90">
                <Link href="/map">Find Resources Near You</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/partners">View All Partners</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">
            How We Help Connect Communities
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-lg bg-card">
              <Search className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Find Resources</h3>
              <p className="text-muted-foreground">
                Search and discover local community resources tailored to your needs.
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-card">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Interactive Map</h3>
              <p className="text-muted-foreground">
                View resources on an interactive map to find what's closest to you.
              </p>
            </div>
            <div className="text-center p-6 rounded-lg bg-card">
              <Users className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2 text-foreground">Community Partners</h3>
              <p className="text-muted-foreground">
                Connect with trusted community organizations and service providers.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 