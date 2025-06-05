import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin } from "lucide-react";

export default function PartnersPage() {
  const partners = [
    {
      name: "City Community Center",
      type: "Center",
      services: ["Youth Programs", "Senior Activities", "Counseling"],
      address: "123 Main St, City",
    },
    {
      name: "Dr. Sarah Johnson",
      type: "Expert",
      services: ["Mental Health", "Family Counseling", "Youth Services"],
      address: "456 Oak Ave, City",
    },
    {
      name: "Neighborhood Resource Center",
      type: "Center",
      services: ["Food Bank", "Job Training", "Housing Assistance"],
      address: "789 Pine Rd, City",
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Our Partners</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {partners.map((partner, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle>{partner.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{partner.type}</p>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-1" />
                  {partner.address}
                </div>
                <div>
                  <p className="text-sm font-semibold mb-1">Services:</p>
                  <div className="flex flex-wrap gap-2">
                    {partner.services.map((service, idx) => (
                      <span
                        key={idx}
                        className="bg-muted text-muted-foreground text-xs px-2 py-1 rounded"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
} 