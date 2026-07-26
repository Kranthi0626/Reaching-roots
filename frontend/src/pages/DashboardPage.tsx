import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '../context/AuthContext';
import {
  BarChart3, Search, User, Activity, TrendingUp, Wrench, RefreshCw
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, PieChart, Pie, Cell, Legend
} from 'recharts';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000');
const COLORS = ['#16a34a', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

const DashboardPage: React.FC = () => {
  const { vleId: urlVleId } = useParams();
  const { user } = useAuth();
  const [inputVleId, setInputVleId] = useState(urlVleId || '');
  const [vles, setVles] = useState<any[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [serviceData, setServiceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingVles, setLoadingVles] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showManualInput, setShowManualInput] = useState(false);

  // Fetch VLEs assigned to the volunteer
  const fetchAssignedVles = async () => {
    if (!user?.id) return;
    setLoadingVles(true);
    try {
      const res = await fetch(`${API}/volunteer/${user.id}/vles`);
      if (res.ok) {
        const data = await res.json();
        setVles(data);
      }
    } catch (err) {
      console.error('Failed to load VLEs:', err);
    } finally {
      setLoadingVles(false);
    }
  };

  useEffect(() => {
    fetchAssignedVles();
  }, [user]);

  const handleSearch = async (targetId?: string) => {
    const id = targetId || inputVleId;
    if (!id.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const [analyticsRes, monthlyRes, serviceRes] = await Promise.all([
        fetch(`${API}/analytics/vle/${id}/analytics`),
        fetch(`${API}/analytics/vle/${id}/monthly-revenue`),
        fetch(`${API}/analytics/vle/${id}/service-breakdown`),
      ]);

      if (analyticsRes.status === 404) {
        setAnalyticsData(null);
        setError('No VLE found with that ID');
        return;
      }

      const [analytics, monthly, service] = await Promise.all([
        analyticsRes.json(),
        monthlyRes.json(),
        serviceRes.json(),
      ]);

      setAnalyticsData(analytics);
      setMonthlyData(monthly.monthly || []);
      setServiceData(service.services || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (urlVleId) {
      setInputVleId(urlVleId);
      handleSearch(urlVleId);
    }
  }, [urlVleId]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center justify-center gap-2 tracking-tight">
            <BarChart3 className="h-8 w-8 text-green-600" /> VLE Analytics Dashboard
          </h1>
          <p className="text-gray-500 mt-1 text-sm sm:text-base">Monitor and analyze Village Level Entrepreneur performance</p>
        </div>

        {/* Search */}
        <Card className="max-w-xl mx-auto border-green-100 shadow-sm">
          <CardContent className="p-6">
            <div className="space-y-4">
              {!showManualInput ? (
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="vle-select" className="text-sm font-semibold text-gray-700">Select VLE from Assigned Villages</Label>
                    <button
                      type="button"
                      onClick={() => setShowManualInput(true)}
                      className="text-xs font-semibold text-green-700 hover:text-green-800 underline"
                    >
                      Enter VLE ID Manually
                    </button>
                  </div>
                  <div className="mt-1.5 flex gap-2">
                    <select
                      id="vle-select"
                      value={inputVleId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setInputVleId(val);
                        if (val) handleSearch(val);
                      }}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={loading || loadingVles}
                    >
                      <option value="">-- Choose VLE --</option>
                      {vles.map((vle) => (
                        <option key={vle.id} value={vle.id}>
                          {vle.name} ({vle.village}) - ID: {vle.id}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={fetchAssignedVles}
                      disabled={loadingVles}
                      className="border-gray-300"
                    >
                      <RefreshCw className={`h-4 w-4 ${loadingVles ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="vle-search" className="text-sm font-semibold text-gray-700">Search by VLE ID</Label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowManualInput(false);
                        setInputVleId('');
                      }}
                      className="text-xs font-semibold text-green-700 hover:text-green-800 underline"
                    >
                      Select from Dropdown
                    </button>
                  </div>
                  <div className="flex gap-3 mt-1.5">
                    <Input
                      id="vle-search"
                      value={inputVleId}
                      onChange={e => setInputVleId(e.target.value)}
                      placeholder="Enter VLE ID"
                      onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    />
                    <Button onClick={() => handleSearch()} disabled={loading} className="bg-green-600 hover:bg-green-700 text-white">
                      <Search className="h-4 w-4 mr-1" /> {loading ? '...' : 'Search'}
                    </Button>
                  </div>
                </div>
              )}
              {error && <p className="text-red-500 text-sm font-medium mt-2">⚠️ {error}</p>}
            </div>
          </CardContent>
        </Card>

        {analyticsData && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'VLE ID', value: analyticsData.vleId, icon: User, color: 'text-blue-600' },
                { label: 'VLE Name', value: analyticsData.vleName, icon: User, color: 'text-green-600' },
                { label: 'Total Orders', value: analyticsData.totalActivities, icon: Activity, color: 'text-purple-600' },
                { label: 'Total Earnings', value: `₹${Number(analyticsData.totalEarnings).toLocaleString()}`, icon: TrendingUp, color: 'text-orange-600' },
              ].map(({ label, value, icon: Icon, color }) => (
                <Card key={label}>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-500">{label}</p>
                        <p className={`text-xl font-bold ${color} mt-0.5`}>{value}</p>
                      </div>
                      <Icon className={`h-7 w-7 ${color} opacity-60`} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Revenue */}
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-green-600" /> Monthly Revenue</CardTitle></CardHeader>
                <CardContent>
                  {monthlyData.length > 0 ? (
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={monthlyData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                          <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
                          <Line type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <p className="text-gray-400 text-center py-10">No monthly data yet</p>}
                </CardContent>
              </Card>

              {/* Service Breakdown */}
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><Wrench className="h-5 w-5 text-blue-600" /> Service Breakdown</CardTitle></CardHeader>
                <CardContent>
                  {serviceData.length > 0 ? (
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={serviceData} dataKey="count" nameKey="type_of_service" outerRadius={80} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}>
                            {serviceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  ) : <p className="text-gray-400 text-center py-10">No service data yet</p>}
                </CardContent>
              </Card>
            </div>

            {/* Recent Reports Table */}
            <Card>
              <CardHeader><CardTitle>Recent Reports (Last 10)</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs text-gray-500 uppercase border-b">
                        <th className="text-left py-2">Date</th>
                        <th className="text-left py-2">Place</th>
                        <th className="text-left py-2">Farmer</th>
                        <th className="text-left py-2">Cell No</th>
                        <th className="text-left py-2">Service</th>
                        <th className="text-right py-2">Earnings (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData.recentReports.map((r: any, i: number) => (
                        <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-2">{new Date(r.date).toLocaleDateString()}</td>
                          <td className="py-2 text-gray-500">{r.place}</td>
                          <td className="py-2 font-medium">{r.farmerName}</td>
                          <td className="py-2 text-gray-500">{r.cellNo}</td>
                          <td className="py-2 text-gray-500">{r.typeOfService}</td>
                          <td className="py-2 text-right font-semibold text-green-600">₹{Number(r.earnings).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {!analyticsData && !error && (
          <Card className="max-w-md mx-auto">
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-gray-700 font-medium">Enter a VLE ID to view analytics</h3>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;