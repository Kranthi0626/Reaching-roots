import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/AuthContext';
import { Loader2, Upload, FileText, Edit, Check, X, ChevronRight, ChevronLeft, Plus, Trash2 } from 'lucide-react';

interface OrderRow {
  date: string;
  place: string;
  farmer_name: string;
  cell_no: string;
  type_of_service: string;
  income: number;
}

interface ExtractedData {
  vle_id: string;
  vle_name: string;
  address: string;
  machine_details: string;
  cell_no: string;
  orders: OrderRow[];
  rawReport?: string;
}

const UploadPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [extracted, setExtracted] = useState<ExtractedData | null>(null);

  // Step 1: Extract
  const handleExtract = async () => {
    if (!file) return toast({ title: 'No file selected', variant: 'destructive' });
    setLoading(true);
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:3000') + '/upload-extract', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Extraction failed');
      setExtracted(data);
      setStep(2);
      toast({ title: '✅ Data Extracted', description: 'Please review and correct any mistakes before saving.' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Confirm
  const handleConfirm = async () => {
    if (!extracted) return;
    setLoading(true);
    try {
      const village = extracted.address || '';
      const res = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:3000') + '/upload-confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vle_id: extracted.vle_id,
          orders: extracted.orders,
          volunteer_id: user?.id,
          village,
          vle_name: extracted.vle_name,
          cell_no: extracted.cell_no,
          machine_details: extracted.machine_details,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStep(3);
      toast({ title: '✅ Data Saved', description: data.message });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep(1); setFile(null); setExtracted(null);
    const inp = document.getElementById('file-input') as HTMLInputElement;
    if (inp) inp.value = '';
  };

  const updateOrder = (idx: number, field: keyof OrderRow, val: string | number) => {
    if (!extracted) return;
    const orders = [...extracted.orders];
    orders[idx] = { ...orders[idx], [field]: val };
    setExtracted({ ...extracted, orders });
  };

  const addOrder = () => {
    if (!extracted) return;
    setExtracted({ ...extracted, orders: [...extracted.orders, { date: '', place: '', farmer_name: '', cell_no: '', type_of_service: '', income: 0 }] });
  };

  const removeOrder = (idx: number) => {
    if (!extracted) return;
    setExtracted({ ...extracted, orders: extracted.orders.filter((_, i) => i !== idx) });
  };

  // Step indicators
  const steps = ['Upload', 'Verify', 'Done'];

  return (
    <div className="min-h-screen py-10 px-4 bg-gray-50">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Upload VLE Report</h1>
          <p className="text-gray-500 mt-1">AI-powered digitization with human verification</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center justify-center mb-8 gap-0">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${step === i + 1 ? 'bg-green-600 text-white' : step > i + 1 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                <span className={`h-5 w-5 rounded-full flex items-center justify-center text-xs font-bold ${step === i + 1 ? 'bg-white text-green-600' : step > i + 1 ? 'bg-green-600 text-white' : 'bg-gray-300 text-gray-500'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </span>
                {s}
              </div>
              {i < steps.length - 1 && <div className={`h-0.5 w-8 ${step > i + 1 ? 'bg-green-400' : 'bg-gray-200'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Step 1: Upload */}
        {step === 1 && (
          <Card className="max-w-lg mx-auto shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5" /> Select Report Image</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <Label htmlFor="file-input">Report File (JPG, PNG, PDF)</Label>
                <Input id="file-input" type="file" accept=".jpg,.jpeg,.png,.pdf" onChange={e => e.target.files && setFile(e.target.files[0])} className="mt-1 cursor-pointer" />
                {file && <p className="text-sm text-gray-500 mt-2 flex items-center gap-2"><FileText className="h-4 w-4" /> {file.name}</p>}
              </div>
              <Button onClick={handleExtract} disabled={!file || loading} className="w-full bg-green-600 hover:bg-green-700">
                {loading ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Extracting data...</> : <><ChevronRight className="h-4 w-4 mr-1" /> Extract Data with AI</>}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Verify & Edit */}
        {step === 2 && extracted && (
          <div className="space-y-5">
            {/* VLE Info */}
            <Card className="shadow-md">
              <CardHeader><CardTitle className="text-lg">VLE Information — Review & Edit</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    ['VLE ID', 'vle_id'],
                    ['VLE Name', 'vle_name'],
                    ['Address', 'address'],
                    ['Machine Details', 'machine_details'],
                    ['Cell No', 'cell_no'],
                  ].map(([label, field]) => (
                    <div key={field}>
                      <Label className="text-xs text-gray-500">{label}</Label>
                      <Input
                        value={(extracted as any)[field] || ''}
                        onChange={e => setExtracted({ ...extracted, [field]: e.target.value })}
                        className="mt-0.5"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Orders Table */}
            <Card className="shadow-md">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Orders ({extracted.orders.length} rows)</CardTitle>
                  <Button size="sm" variant="outline" onClick={addOrder} className="flex items-center gap-1">
                    <Plus className="h-4 w-4" /> Add Row
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-gray-500 text-xs uppercase">
                        <th className="border border-gray-200 px-3 py-2 text-left">Date</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Place</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Farmer</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Cell No</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Service</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Income</th>
                        <th className="border border-gray-200 px-2 py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {extracted.orders.map((order, idx) => (
                        <tr key={idx} className="hover:bg-blue-50">
                          {(['date', 'place', 'farmer_name', 'cell_no', 'type_of_service'] as const).map(field => (
                            <td key={field} className="border border-gray-200 px-1 py-1">
                              <Input value={order[field] as string} onChange={e => updateOrder(idx, field, e.target.value)} className="h-7 text-xs border-0 focus:border focus:border-blue-300" />
                            </td>
                          ))}
                          <td className="border border-gray-200 px-1 py-1">
                            <Input type="number" value={order.income} onChange={e => updateOrder(idx, 'income', Number(e.target.value))} className="h-7 text-xs border-0 w-20" />
                          </td>
                          <td className="border border-gray-200 px-1 py-1">
                            <button onClick={() => removeOrder(idx)} className="text-red-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {extracted.orders.length === 0 && <p className="text-center text-gray-400 py-6">No orders extracted. Add rows manually.</p>}
                </div>
              </CardContent>
            </Card>

            {/* Total */}
            <div className="flex items-center justify-between px-2">
              <p className="text-sm text-gray-600">
                Total Revenue: <span className="font-bold text-green-600">₹{extracted.orders.reduce((s, o) => s + Number(o.income), 0).toLocaleString()}</span>
              </p>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex items-center gap-1">
                  <ChevronLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={handleConfirm} disabled={loading} className="bg-blue-600 hover:bg-blue-700 flex items-center gap-1">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Confirm & Save to Database
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Done */}
        {step === 3 && (
          <Card className="max-w-md mx-auto text-center shadow-md">
            <CardContent className="py-12 space-y-4">
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <Check className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800">Report Saved!</h2>
              <p className="text-gray-500">The verified data has been stored in the database successfully.</p>
              <div className="flex gap-3 justify-center pt-2">
                <Button onClick={handleReset} variant="outline">Upload Another</Button>
                <Button onClick={() => window.location.href = '/my-uploads'} className="bg-green-600 hover:bg-green-700">View My Uploads</Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default UploadPage;
