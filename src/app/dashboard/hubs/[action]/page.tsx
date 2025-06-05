'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';

const hubSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  address: z.string().min(1, 'Address is required'),
  contact_email: z.string().email('Invalid email address'),
  contact_phone: z.string().min(1, 'Phone number is required'),
  website: z.string().url('Invalid website URL').optional().or(z.literal('')),
});

type HubFormValues = z.infer<typeof hubSchema>;

async function geocodeAddress(address: string) {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        address
      )}`
    );
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
      };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

export default function HubFormPage({
  params,
}: {
  params: { action: string };
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const isEditing = params.action !== 'new';

  const form = useForm<HubFormValues>({
    resolver: zodResolver(hubSchema),
    defaultValues: {
      name: '',
      description: '',
      address: '',
      contact_email: '',
      contact_phone: '',
      website: '',
    },
  });

  useEffect(() => {
    if (isEditing) {
      fetchHub();
    }
  }, [isEditing]);

  const fetchHub = async () => {
    try {
      const { data, error } = await supabase
        .from('hubs')
        .select('*')
        .eq('id', params.action)
        .single();

      if (error) throw error;

      if (data) {
        form.reset({
          name: data.name,
          description: data.description || '',
          address: data.address,
          contact_email: data.contact_email,
          contact_phone: data.contact_phone,
          website: data.website || '',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch hub details',
        variant: 'destructive',
      });
      router.push('/dashboard/hubs');
    }
  };

  const onSubmit = async (values: HubFormValues) => {
    setLoading(true);
    try {
      const coordinates = await geocodeAddress(values.address);
      const hubData = {
        ...values,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
      };

      if (isEditing) {
        const { error } = await supabase
          .from('hubs')
          .update(hubData)
          .eq('id', params.action);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Hub updated successfully',
        });
      } else {
        const { error } = await supabase.from('hubs').insert([hubData]);

        if (error) throw error;
        toast({
          title: 'Success',
          description: 'Hub created successfully',
        });
      }

      router.push('/dashboard/hubs');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save hub',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? 'Edit Hub' : 'Add New Hub'}</CardTitle>
          <CardDescription>
            {isEditing
              ? 'Update the hub information'
              : 'Create a new community resource hub'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter hub name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter hub description"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter hub address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="contact_email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Enter contact email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contact_phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Phone</FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder="Enter contact phone"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="website"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Website</FormLabel>
                    <FormControl>
                      <Input
                        type="url"
                        placeholder="Enter website URL"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/dashboard/hubs')}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Saving...' : isEditing ? 'Update Hub' : 'Create Hub'}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
} 