import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Download, FileSpreadsheet, FileText, Calendar, MapPin, Building2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

type ExportType = 'monthly' | 'village' | 'vle';

const ExportPage: React.FC = () => {
  const [exportType, setExportType] = useState<ExportType>('monthly');
  const [month, setMonth] = useState('');
  const [village, setVillage] = useState('');
  const [vleId, setVleId] = useState('');
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<any[]>([]);
  const [fetched, setFetched] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setFetched(false);
    try {
      let url = '';
      if (exportType === 'monthly') url = `${API}/admin/export/monthly?month=${month}`;
      else if (exportType === 'village') url = `${API}/admin/export/village?village=${encodeURIComponent(village)}`;
      else url = `${API}/admin/export/vle?vleId=${vleId}`;

      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRows(data.rows || []);
      setFetched(true);
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(rows.map(r => ({
      'S.No': r.id,
      'VLE Name': r.vle_name,
      'Village': r.village,
      'Date': r.date ? new Date(r.date).toLocaleDateString() : '',
      'Place': r.place,
      'Farmer Name': r.farmer_name,
      'Cell No': r.cell_no,
      'Service Type': r.type_of_service,
      'Income (₹)': Number(r.income),
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Report');
    XLSX.writeFile(wb, `reaching-roots-report-${exportType}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('Reaching Roots — Service Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleDateString()} | Type: ${exportType}`, 14, 28);

    autoTable(doc, {
      startY: 35,
      head: [['#', 'VLE Name', 'Village', 'Date', 'Farmer', 'Service', 'Income (₹)']],
      body: rows.map((r, i) => [
        i + 1,
        r.vle_name,
        r.village,
        r.date ? new Date(r.date).toLocaleDateString() : '',
        r.farmer_name,
        r.type_of_service,
        `₹${Number(r.income).toLocaleString()}`,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 163, 74] },
    });

    const total = rows.reduce((sum, r) => sum + Number(r.income), 0);
    const finalY = (doc as any).lastAutoTable.finalY + 8;
    doc.text(`Total Revenue: ₹${total.toLocaleString()}`, 14, finalY);
    doc.save(`reaching-roots-report-${exportType}.pdf`);
  };

  const typeOptions = [
    { value: 'monthly', label: 'Monthly Report', icon: Calendar, desc: 'All orders in a specific month' },
    { value: 'village', label: 'Village Report', icon: MapPin, desc: 'All orders for a village' },
    { value: 'vle', label: 'VLE Report', icon: Building2, desc: 'All orders for a specific VLE' },
  ] as const;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800">Export Reports</h1>
          <p className="text-gray-500 mt-1">Download data as Excel or PDF</p>
        </div>

        {/* Report Type */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {typeOptions.map(({ value, label, icon: Icon, desc }) => (
            <button
              key={value}
              onClick={() => { setExportType(value); setFetched(false); setRows([]); }}
              className={`text-left p-4 rounded-xl border-2 transition-all ${exportType === value ? 'border-green-600 bg-green-50' : 'border-gray-200 bg-white hover:border-gray-300'}`}
            >
              <Icon className={`h-6 w-6 mb-2 ${exportType === value ? 'text-green-600' : 'text-gray-400'}`} />
              <p className={`font-semibold ${exportType === value ? 'text-green-700' : 'text-gray-700'}`}>{label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
            </button>
          ))}
        </div>

        {/* Filters */}
        <Card>
          <CardHeader><CardTitle>Filter Options</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {exportType === 'monthly' && (
              <div>
                <Label>Month (YYYY-MM)</Label>
                <Input type="month" value={month} onChange={e => setMonth(e.target.value)} className="mt-1 max-w-xs" />
              </div>
            )}
            {exportType === 'village' && (
              <div>
                <Label>Village Name</Label>
                <Input placeholder="e.g. Warangal" value={village} onChange={e => setVillage(e.target.value)} className="mt-1 max-w-xs" />
              </div>
            )}
            {exportType === 'vle' && (
              <div>
                <Label>VLE ID</Label>
                <Input type="number" placeholder="e.g. 5" value={vleId} onChange={e => setVleId(e.target.value)} className="mt-1 max-w-xs" />
              </div>
            )}
            <Button onClick={fetchData} disabled={loading} className="bg-green-600 hover:bg-green-700">
              {loading ? 'Fetching...' : 'Fetch Data'}
            </Button>
          </CardContent>
        </Card>

        {/* Preview & Export */}
        {fetched && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Preview — {rows.length} records</CardTitle>
                {rows.length > 0 && (
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={exportExcel} className="flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 text-green-600" /> Export Excel
                    </Button>
                    <Button variant="outline" onClick={exportPDF} className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-red-500" /> Export PDF
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {rows.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No data found for the selected filters.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border-collapse">
                    <thead>
                      <tr className="bg-gray-50 text-xs text-gray-500 uppercase">
                        <th className="border border-gray-200 px-3 py-2 text-left">VLE</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Village</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Date</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Farmer</th>
                        <th className="border border-gray-200 px-3 py-2 text-left">Service</th>
                        <th className="border border-gray-200 px-3 py-2 text-right">Income</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 20).map((r, i) => (
                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="border border-gray-100 px-3 py-2 font-medium">{r.vle_name}</td>
                          <td className="border border-gray-100 px-3 py-2 text-gray-500">{r.village}</td>
                          <td className="border border-gray-100 px-3 py-2 text-gray-500">{r.date ? new Date(r.date).toLocaleDateString() : '—'}</td>
                          <td className="border border-gray-100 px-3 py-2">{r.farmer_name}</td>
                          <td className="border border-gray-100 px-3 py-2 text-gray-500">{r.type_of_service}</td>
                          <td className="border border-gray-100 px-3 py-2 text-right font-semibold text-green-600">₹{Number(r.income).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {rows.length > 20 && <p className="text-xs text-gray-400 text-center mt-2">Showing first 20 of {rows.length}. All rows will be exported.</p>}
                  <div className="mt-4 pt-3 border-t flex justify-between text-sm">
                    <span className="text-gray-600">{rows.length} records</span>
                    <span className="font-bold text-green-700">Total: ₹{rows.reduce((s, r) => s + Number(r.income), 0).toLocaleString()}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ExportPage;
