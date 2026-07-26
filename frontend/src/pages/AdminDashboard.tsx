import React, { useEffect, useState, useCallback } from 'react';
import { NavLink } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, BarChart as HBarChart
} from 'recharts';
import {
  Users, Building2, FileText, IndianRupee, TrendingUp, Zap,
  RefreshCw, MapPin, Wrench, Upload, ChevronRight, Bot
} from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <Card className="relative overflow-hidden hover:shadow-lg transition-all duration-300">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`h-14 w-14 rounded-2xl flex items-center justify-center ${color}`}>
          <Icon className="h-7 w-7 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [trend, setTrend] = useState<any[]>([]);
  const [machineUsage, setMachineUsage] = useState<any[]>([]);
  const [villages, setVillages] = useState<any[]>([]);
  const [topVLEs, setTopVLEs] = useState<any[]>([]);
  const [recentUploads, setRecentUploads] = useState<any[]>([]);
  const [insights, setInsights] = useState<string>('');
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, trendRes, usageRes, villagesRes, topRes, uploadsRes] = await Promise.all([
        fetch(`${API}/admin/stats`).then(r => r.json()),
        fetch(`${API}/admin/revenue-trend`).then(r => r.json()),
        fetch(`${API}/admin/machine-usage`).then(r => r.json()),
        fetch(`${API}/admin/villages`).then(r => r.json()),
        fetch(`${API}/admin/top-vles`).then(r => r.json()),
        fetch(`${API}/admin/recent-uploads`).then(r => r.json()),
      ]);
      setStats(statsRes);
      setTrend(trendRes.trend || []);
      setMachineUsage(usageRes.usage || []);
      setVillages(villagesRes.villages?.slice(0, 8) || []);
      setTopVLEs(topRes.vles || []);
      setRecentUploads(uploadsRes.uploads || []);
    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchInsights = async () => {
    setInsightsLoading(true);
    try {
      const res = await fetch(`${API}/admin/insights`);
      const data = await res.json();
      setInsights(data.insights || '');
    } catch {
      setInsights('Failed to load insights.');
    } finally {
      setInsightsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-green-600 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">NGO Control Panel — Reaching Roots</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={fetchAll} className="flex items-center gap-2">
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <NavLink to="/export">
              <Button className="bg-green-600 hover:bg-green-700">Export Reports</Button>
            </NavLink>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total VLEs" value={stats?.totalVLEs ?? '—'} icon={Building2} color="bg-blue-500" />
          <StatCard title="Volunteers" value={stats?.totalVolunteers ?? '—'} icon={Users} color="bg-green-500" />
          <StatCard title="Reports Uploaded" value={stats?.totalReports ?? '—'} icon={FileText} color="bg-purple-500" />
          <StatCard
            title="Total Revenue"
            value={stats?.totalRevenue ? `₹${Number(stats.totalRevenue).toLocaleString()}` : '—'}
            icon={IndianRupee}
            color="bg-orange-500"
          />
        </div>

        {/* Top Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-r from-green-600 to-green-700 text-white">
            <CardContent className="p-5 flex items-center gap-4">
              <MapPin className="h-8 w-8 opacity-80" />
              <div>
                <p className="text-green-100 text-sm">Top Village</p>
                <p className="text-2xl font-bold">{stats?.topVillage || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <CardContent className="p-5 flex items-center gap-4">
              <TrendingUp className="h-8 w-8 opacity-80" />
              <div>
                <p className="text-blue-100 text-sm">Top Earning VLE</p>
                <p className="text-2xl font-bold">{stats?.topVLE || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <Card className="border-2 border-green-100">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-green-600" /> AI Insights
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchInsights}
                disabled={insightsLoading}
                className="flex items-center gap-2"
              >
                <Zap className="h-4 w-4" />
                {insightsLoading ? 'Generating...' : insights ? 'Refresh' : 'Generate Insights'}
              </Button>
            </div>
          </CardHeader>
          {insights && (
            <CardContent>
              <div className="bg-green-50 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                {insights}
              </div>
            </CardContent>
          )}
          {!insights && !insightsLoading && (
            <CardContent>
              <p className="text-gray-400 text-sm text-center py-4">Click "Generate Insights" to get AI-powered analysis of your platform data.</p>
            </CardContent>
          )}
        </Card>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Trend */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" /> Revenue Trend (12 Months)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trend.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                      <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString()}`, 'Revenue']} />
                      <Line type="monotone" dataKey="revenue" stroke="#16a34a" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-10">No revenue data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Machine Usage */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-blue-600" /> Service Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              {machineUsage.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={machineUsage} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="type_of_service" tick={{ fontSize: 11 }} width={100} />
                      <Tooltip formatter={(v: any) => [v, 'Orders']} />
                      <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-10">No service data yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Village Performance + Top VLEs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Village Rankings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-purple-600" /> Village Rankings
              </CardTitle>
            </CardHeader>
            <CardContent>
              {villages.length > 0 ? (
                <div className="space-y-2">
                  {villages.map((v, i) => (
                    <NavLink key={v.village} to={`/village/${encodeURIComponent(v.village)}`}>
                      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors group cursor-pointer">
                        <div className="flex items-center gap-3">
                          <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-orange-500' : 'bg-gray-200 text-gray-600'}`}>
                            {i + 1}
                          </span>
                          <div>
                            <p className="font-medium text-gray-800">{v.village}</p>
                            <p className="text-xs text-gray-500">{v.vle_count} VLEs · {v.total_orders} orders</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-green-600">₹{Number(v.total_revenue).toLocaleString()}</span>
                          <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
                        </div>
                      </div>
                    </NavLink>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-center py-10">No village data yet</p>
              )}
            </CardContent>
          </Card>

          {/* Top 10 VLEs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-orange-600" /> Top 10 VLEs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topVLEs.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-500 border-b">
                        <th className="text-left py-2 font-medium">#</th>
                        <th className="text-left py-2 font-medium">Name</th>
                        <th className="text-left py-2 font-medium">Village</th>
                        <th className="text-right py-2 font-medium">Revenue</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topVLEs.map((vle, i) => (
                        <tr key={vle.id} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-2 text-gray-400">{i + 1}</td>
                          <td className="py-2 font-medium text-gray-800">{vle.name}</td>
                          <td className="py-2 text-gray-500">{vle.village}</td>
                          <td className="py-2 text-right font-semibold text-green-600">₹{Number(vle.revenue).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-10">No VLE data yet</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Uploads */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-gray-600" /> Recent Uploads
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentUploads.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-500 border-b">
                      <th className="text-left py-2 font-medium">Date</th>
                      <th className="text-left py-2 font-medium">Volunteer</th>
                      <th className="text-left py-2 font-medium">Village</th>
                      <th className="text-left py-2 font-medium">VLE ID</th>
                      <th className="text-left py-2 font-medium">Status</th>
                      <th className="text-right py-2 font-medium">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUploads.map(u => (
                      <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2 text-gray-600">{new Date(u.upload_date).toLocaleDateString()}</td>
                        <td className="py-2 font-medium text-gray-800">{u.volunteer_name || 'Unknown'}</td>
                        <td className="py-2 text-gray-500">{u.village || '—'}</td>
                        <td className="py-2 text-gray-500">{u.vle_id || '—'}</td>
                        <td className="py-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.status === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-2 text-right font-semibold text-green-600">₹{Number(u.revenue).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400 text-center py-10">No uploads yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
