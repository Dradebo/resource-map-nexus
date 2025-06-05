'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';

const resourceSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  type: z.string().min(1, 'Type is required'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  description: z.string().optional(),
  services: z.array(z.string()).min(1, 'At least one service is required'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

type ResourceFormData = z.infer<typeof resourceSchema>;

export default function ResourceFormPage({
  params,
}: {
  params: { action: string };
}) {
  const [loading, setLoading] = useState(false);
  const [availableServices, setAvailableServices] = useState<string[]>([]);
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = params.action !== 'new';

  const form = useForm<ResourceFormData>({
    resolver: zodResolver(resourceSchema),
    defaultValues: {
      name: '',
      type: '',
      address: '',
      description: '',
      services: [],
    },
  });

  useEffect(() => {
    if (isEdit) {
      fetchResource();
    }
    fetchServices();
  }, [isEdit]);

  const fetchResource = async () => {
    try {
      const resourceId = params.action;
      const { data, error } = await supabase
        .from('resources')
        .select(`
          *,
          services (
            name
          )
        `)
        .eq('id', resourceId)
        .single();

      if (error) throw error;

      form.reset({
        name: data.name,
        type: data.type,
        address: data.address,
        description: data.description || '',
        services: data.services.map((service: { name: string }) => service.name),
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch resource details.',
        variant: 'destructive',
      });
      router.push('/dashboard/resources');
    }
  };

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('name')
        .order('name');

      if (error) throw error;
      setAvailableServices(data.map((service) => service.name));
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch services.',
        variant: 'destructive',
      });
    }
  };

  const geocodeAddress = async (address: string) => {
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
  };

  const onSubmit = async (data: ResourceFormData) => {
    setLoading(true);
    try {
      // Geocode the address
      const coordinates = await geocodeAddress(data.address);
      const resourceData = {
        ...data,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
      };

      if (isEdit) {
        const { error } = await supabase
          .from('resources')
          .update(resourceData)
          .eq('id', params.action);

        if (error) throw error;

        // Update services
        await supabase
          .from('services')
          .delete()
          .eq('resource_id', params.action);

        await Promise.all(
          data.services.map((serviceName) =>
            supabase.from('services').insert({
              name: serviceName,
              resource_id: params.action,
            })
          )
        );
      } else {
        const { data: newResource, error } = await supabase
          .from('resources')
          .insert(resourceData)
          .select()
          .single();

        if (error) throw error;

        await Promise.all(
          data.services.map((serviceName) =>
            supabase.from('services').insert({
              name: serviceName,
              resource_id: newResource.id,
            })
          )
        );
      }

      toast({
        title: 'Success',
        description: `Resource ${isEdit ? 'updated' : 'created'} successfully.`,
      });
      router.push('/dashboard/resources');
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${isEdit ? 'update' : 'create'} resource.`,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? 'Edit Resource' : 'Add New Resource'}</CardTitle>
        <CardDescription>
          {isEdit
            ? 'Update the resource information below.'
            : 'Fill in the details to create a new resource.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Public Facility">Public Facility</SelectItem>
                      <SelectItem value="Education">Education</SelectItem>
                      <SelectItem value="Healthcare">Healthcare</SelectItem>
                    </SelectContent>
                  </Select>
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
                    <Input {...field} />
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
                    <Textarea {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="services"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Services</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      const currentServices = field.value || [];
                      if (!currentServices.includes(value)) {
                        field.onChange([...currentServices, value]);
                      }
                    }}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Add a service" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableServices.map((service) => (
                        <SelectItem key={service} value={service}>
                          {service}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {field.value?.map((service) => (
                      <div
                        key={service}
                        className="flex items-center gap-1 bg-secondary px-2 py-1 rounded-md"
                      >
                        <span>{service}</span>
                        <button
                          type="button"
                          onClick={() => {
                            field.onChange(
                              field.value?.filter((s) => s !== service)
                            );
                          }}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/dashboard/resources')}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {isEdit ? 'Update Resource' : 'Create Resource'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
} 