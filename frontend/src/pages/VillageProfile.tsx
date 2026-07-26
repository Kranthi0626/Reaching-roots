import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { MapPin, Users, IndianRupee, FileText, Wrench, Sprout } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

const VillageProfile: React.FC = () => {
  const { name } = useParams<{ name: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!name) return;
    setLoading(true);
    fetch(`${API}/admin/village/${encodeURIComponent(name)}`)
      .then(r => r.json())
      .then(d => { if (d.error) setError(d.error); else setData(d); })
      .catch(() => setError('Failed to load village data'))
      .finally(() => setLoading(false));
  }, [name]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin h-10 w-10 border-4 border-green-600 border-t-transparent rounded-full" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-red-500 text-lg">{error}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-8 text-white">
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="h-7 w-7 opacity-80" />
            <h1 className="text-3xl font-bold">{data.village}</h1>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-6">
            <div>
              <p className="text-green-100 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold">₹{Number(data.totalRevenue).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-green-100 text-sm">Total Orders</p>
              <p className="text-2xl font-bold">{data.totalOrders}</p>
            </div>
            <div>
              <p className="text-green-100 text-sm">Active VLEs</p>
              <p className="text-2xl font-bold">{data.vles?.length || 0}</p>
            </div>
            <div>
              <p className="text-green-100 text-sm">Farmers Served</p>
              <p className="text-2xl font-bold">{data.farmerCount}</p>
            </div>
          </div>
        </div>

        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <IndianRupee className="h-5 w-5 text-green-600" /> Revenue Trend (12 Months)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.monthlyRevenue?.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.monthlyRevenue}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
                    <Area type="monotone" dataKey="revenue" stroke="#16a34a" fill="url(#revGrad)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="text-gray-400 text-center py-10">No revenue data in the last 12 months</p>
            )}
          </CardContent>
        </Card>

        {/* VLEs & Machines */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* VLEs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" /> Village Level Entrepreneurs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.vles?.length > 0 ? (
                <div className="space-y-2">
                  {data.vles.map((vle: any) => (
                    <div key={vle.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-blue-50 transition-colors">
                      <div>
                        <p className="font-medium text-gray-800">{vle.name}</p>
                        <p className="text-xs text-gray-500">{vle.orders} orders</p>
                      </div>
                      <span className="font-semibold text-green-600">₹{Number(vle.revenue).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-6">No VLEs found</p>
              )}
            </CardContent>
          </Card>

          {/* Machines */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-purple-600" /> Machines in Village
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.machines?.length > 0 ? (
                <div className="space-y-2">
                  {data.machines.map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                      <div>
                        <p className="font-medium text-gray-800">{m.name}</p>
                        <p className="text-xs text-gray-500">{m.type_of_service || 'General'}</p>
                      </div>
                      <span className="text-sm text-gray-600">₹{Number(m.cost).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-400 py-6">No machines registered</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VillageProfile;
