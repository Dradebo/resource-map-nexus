'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Search, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';

interface Hub {
  id: string;
  name: string;
  description: string;
  address: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  created_at: string;
}

export default function HubsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchHubs();
  }, []);

  const fetchHubs = async () => {
    try {
      const { data, error } = await supabase
        .from('hubs')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setHubs(data || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch hubs',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredHubs = hubs.filter(
    (hub) =>
      hub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hub.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Hub Management</h1>
          <p className="text-muted-foreground">
            Manage community resource hubs and their resources
          </p>
        </div>
        <Button onClick={() => router.push('/dashboard/hubs/new')}>
          <Plus className="mr-2 h-4 w-4" />
          Add Hub
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hubs</CardTitle>
          <CardDescription>
            A list of all community resource hubs in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative mb-4">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search hubs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Website</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : filteredHubs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center">
                      No hubs found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredHubs.map((hub) => (
                    <TableRow key={hub.id}>
                      <TableCell className="font-medium">{hub.name}</TableCell>
                      <TableCell>{hub.address}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="text-sm">{hub.contact_email}</p>
                          <p className="text-sm text-muted-foreground">
                            {hub.contact_phone}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {hub.website ? (
                          <a
                            href={hub.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            Visit Website
                          </a>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          onClick={() =>
                            router.push(`/dashboard/hubs/${hub.id}`)
                          }
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
} 