'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Mail, Phone, Globe, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';
import ResourceMap from '@/components/map/ResourceMap';

interface Hub {
  id: string;
  name: string;
  description: string;
  address: string;
  contact_email: string;
  contact_phone: string;
  website: string;
  latitude: number;
  longitude: number;
}

interface Resource {
  id: string;
  name: string;
  type: string;
  address: string;
  description: string;
}

export default function HubDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [hub, setHub] = useState<Hub | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHubDetails();
  }, [params.id]);

  const fetchHubDetails = async () => {
    try {
      // Fetch hub details
      const { data: hubData, error: hubError } = await supabase
        .from('hubs')
        .select('*')
        .eq('id', params.id)
        .single();

      if (hubError) throw hubError;
      setHub(hubData);

      // Fetch associated resources
      const { data: resourcesData, error: resourcesError } = await supabase
        .from('hub_resources')
        .select(
          `
          resource:resources (
            id,
            name,
            type,
            address,
            description
          )
        `
        )
        .eq('hub_id', params.id);

      if (resourcesError) throw resourcesError;
      setResources(resourcesData.map((item) => item.resource));
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch hub details',
        variant: 'destructive',
      });
      router.push('/dashboard/hubs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHub = async () => {
    try {
      const { error } = await supabase
        .from('hubs')
        .delete()
        .eq('id', params.id);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Hub deleted successfully',
      });
      router.push('/dashboard/hubs');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete hub',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!hub) {
    return <div>Hub not found</div>;
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">{hub.name}</h1>
          <p className="text-muted-foreground">{hub.description}</p>
        </div>
        <div className="flex space-x-4">
          <Button
            variant="outline"
            onClick={() => router.push(`/dashboard/hubs/${params.id}/edit`)}
          >
            <Edit className="mr-2 h-4 w-4" />
            Edit Hub
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Hub
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the
                  hub and remove all associated resources.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteHub}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Hub Location</CardTitle>
              <CardDescription>
                View the hub location on the map
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResourceMap
                center={[hub.latitude, hub.longitude]}
                zoom={15}
                markers={[
                  {
                    position: [hub.latitude, hub.longitude],
                    popup: hub.name,
                  },
                ]}
              />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Address</p>
                  <p className="text-sm text-muted-foreground">
                    {hub.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Email</p>
                  <p className="text-sm text-muted-foreground">
                    {hub.contact_email}
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">Phone</p>
                  <p className="text-sm text-muted-foreground">
                    {hub.contact_phone}
                  </p>
                </div>
              </div>
              {hub.website && (
                <div className="flex items-start space-x-3">
                  <Globe className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="font-medium">Website</p>
                    <a
                      href={hub.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {hub.website}
                    </a>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Associated Resources</CardTitle>
          <CardDescription>
            Resources managed by this hub
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resources.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">
                      No resources found
                    </TableCell>
                  </TableRow>
                ) : (
                  resources.map((resource) => (
                    <TableRow key={resource.id}>
                      <TableCell className="font-medium">
                        {resource.name}
                      </TableCell>
                      <TableCell>{resource.type}</TableCell>
                      <TableCell>{resource.address}</TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          onClick={() =>
                            router.push(
                              `/dashboard/resources/${resource.id}`
                            )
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