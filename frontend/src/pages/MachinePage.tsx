import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';

const initialState = {
  vle_id: '',
  name: '',
  cost: '',
  type_of_service: '',
  village: '',
  recent_maintenance_date: '',
};

const AllocateMachinePage: React.FC = () => {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:3000') + '/machines/allocate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          vle_id: parseInt(form.vle_id),
          name: form.name,
          cost: parseFloat(form.cost),
          type_of_service: form.type_of_service,
          village: form.village,
          recent_maintenance_date: form.recent_maintenance_date || null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: '✅ Machine Allocated',
          description: data.message || 'Machine successfully assigned to VLE.',
        });
        setForm(initialState);
      } else {
        toast({
          title: '❌ Error',
          description: data.error || 'Failed to allocate machine.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: '❌ Error',
        description: 'Server error while allocating machine.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-blue-50 py-12 px-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-blue-700">
            Allocate Machine to VLE
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="vle_id">VLE ID</Label>
              <Input
                id="vle_id"
                name="vle_id"
                type="number"
                value={form.vle_id}
                onChange={handleChange}
                required
                placeholder="Enter VLE ID"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="name">Machine Name</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter machine name"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="cost">Cost (₹)</Label>
              <Input
                id="cost"
                name="cost"
                type="number"
                min="0"
                value={form.cost}
                onChange={handleChange}
                required
                placeholder="Enter cost"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="type_of_service">Type of Service</Label>
              <Input
                id="type_of_service"
                name="type_of_service"
                value={form.type_of_service}
                onChange={handleChange}
                placeholder="e.g., Threshing, Spraying"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="village">Village</Label>
              <Input
                id="village"
                name="village"
                value={form.village}
                onChange={handleChange}
                required
                placeholder="Village Name"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="recent_maintenance_date">Last Maintenance Date</Label>
              <Input
                id="recent_maintenance_date"
                name="recent_maintenance_date"
                type="date"
                value={form.recent_maintenance_date}
                onChange={handleChange}
                className="mt-1"
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white hover:from-blue-700 hover:to-green-700"
              disabled={submitting}
            >
              {submitting ? 'Allocating...' : 'Allocate Machine'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AllocateMachinePage;
