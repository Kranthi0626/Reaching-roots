import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/use-toast';

const initialState = {
  name: '',
  age: '',
  village: '',
  date_of_training: '',
  onboarding_date: '',
  agreement_signed: false,
  training_modules_completed: '',
};

const AddVLEPage: React.FC = () => {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSwitch = (checked: boolean) => {
    setForm((prev) => ({ ...prev, agreement_signed: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:3000') + '/vle/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
            body: JSON.stringify({
        name: form.name,
        age: parseInt(form.age), // ✅ Added age (parsed to number)
        village: form.village,
        date_of_training: form.date_of_training,
        onboarding_date: form.onboarding_date,
        agreement_signed: form.agreement_signed,
        training_modules_completed: form.training_modules_completed
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s.length > 0),
        }),

      });

      const data = await response.json();

      if (response.ok) {
        toast({
          title: '✅ VLE Created',
          description: data.message || 'VLE added successfully.',
        });
        setForm(initialState);
      } else {
        toast({
          title: '❌ Error',
          description: data.error || 'Failed to create VLE.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: '❌ Error',
        description: 'Server error while creating VLE.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-green-700">
            Add Village Level Entrepreneur (VLE)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="name">VLE Name</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                placeholder="Enter VLE Name"
                className="mt-1"
              />
            </div>
            <div>
                <div>
            <Label htmlFor="age">Age</Label>
            <Input
                id="age"
                name="age"
                type="number"
                min="0"
                value={form.age}
                onChange={handleChange}
                required
                placeholder="Enter Age"
                className="mt-1"
            />
            </div>

              <Label htmlFor="village">Village Assigned</Label>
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date_of_training">Date of Training</Label>
                <Input
                  id="date_of_training"
                  name="date_of_training"
                  type="date"
                  value={form.date_of_training}
                  onChange={handleChange}
                  required
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="onboarding_date">Onboarding Date</Label>
                <Input
                  id="onboarding_date"
                  name="onboarding_date"
                  type="date"
                  value={form.onboarding_date}
                  onChange={handleChange}
                  required
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="training_modules_completed">
                Training Modules Completed
              </Label>
              <Textarea
                id="training_modules_completed"
                name="training_modules_completed"
                value={form.training_modules_completed}
                onChange={handleChange}
                placeholder="Comma-separated list (e.g., Bookkeeping, Maintenance)"
                className="mt-1"
                rows={2}
                required
              />
            </div>
            <div className="flex items-center gap-4">
              <Label htmlFor="agreement_signed">Agreement Signed</Label>
              <Switch
                id="agreement_signed"
                checked={form.agreement_signed}
                onCheckedChange={handleSwitch}
              />
              <span className="text-sm text-gray-500">
                {form.agreement_signed ? 'Yes' : 'No'}
              </span>
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : 'Add VLE'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddVLEPage;
