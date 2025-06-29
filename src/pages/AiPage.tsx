import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import axios from 'axios';

const initialState = {
  numFarmers: '',
  avgLand: '',
  acresCrop: '',
  numNeighbouringVillages: '',
  numMachines: '',
  numCrops: '',
  waterResources: '',
  grownVegetables: '',
};

const VillagePerformancePage: React.FC = () => {
  const [form, setForm] = useState(initialState);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ promise_score: number; promise_with_offset: number } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const payload = {
        num_farmers: parseInt(form.numFarmers),
        n_crops: parseInt(form.numCrops),
        water_res: form.waterResources as 'Poor' | 'Average' | 'Good',
        avg_land_farmer: parseFloat(form.avgLand),
        avail_machines: parseInt(form.numMachines),
        n_neigh_vil: parseInt(form.numNeighbouringVillages),
        grow_veg: form.grownVegetables.toLowerCase() === 'yes' ? 1 : 0,
        acres_crop: parseFloat(form.acresCrop),
      };

      const res = await axios.post('http://127.0.0.1:8000/village-promise', payload);
      setResult(res.data);
    } catch (err) {
      alert('Error predicting performance');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 py-12 px-4">
      <Card className="w-full max-w-2xl shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl text-center text-green-700">Village Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="numFarmers">Number of Farmers</Label>
              <Input id="numFarmers" name="numFarmers" value={form.numFarmers} onChange={handleChange} required type="number" />
            </div>
            <div>
              <Label htmlFor="avgLand">Average Land of Farmer (acres)</Label>
              <Input id="avgLand" name="avgLand" value={form.avgLand} onChange={handleChange} required type="number" step="0.01" />
            </div>
            <div>
              <Label htmlFor="acresCrop">Acres of Crop</Label>
              <Input id="acresCrop" name="acresCrop" value={form.acresCrop} onChange={handleChange} required type="number" />
            </div>
            <div>
              <Label htmlFor="numNeighbouringVillages">Neighbouring Villages</Label>
              <Input id="numNeighbouringVillages" name="numNeighbouringVillages" value={form.numNeighbouringVillages} onChange={handleChange} required type="number" />
            </div>
            <div>
              <Label htmlFor="numMachines">Number of Machines</Label>
              <Input id="numMachines" name="numMachines" value={form.numMachines} onChange={handleChange} required type="number" />
            </div>
            <div>
              <Label htmlFor="numCrops">Number of Crops</Label>
              <Input id="numCrops" name="numCrops" value={form.numCrops} onChange={handleChange} required type="number" />
            </div>
            <div>
              <Label htmlFor="waterResources">Water Resources (Poor, Average, Good)</Label>
              <Input id="waterResources" name="waterResources" value={form.waterResources} onChange={handleChange} required />
            </div>
            <div>
              <Label htmlFor="grownVegetables">Grown Vegetables (Yes/No)</Label>
              <Input id="grownVegetables" name="grownVegetables" value={form.grownVegetables} onChange={handleChange} required />
            </div>
            <Button type="submit" disabled={submitting} className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white">
              {submitting ? 'Predicting...' : 'PREDICT VILLAGE PERFORMANCE'}
            </Button>
          </form>

          {/* Show result */}
          {result && (
            <div className="mt-6 text-center">
              <p className="text-xl text-green-700 font-semibold">Promise Score: {result.promise_score}%</p>
              
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default VillagePerformancePage;
