import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, Search, User, Activity, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DashboardPage: React.FC = () => {
  const { vleId: urlVleId } = useParams();
  const [inputVleId, setInputVleId] = useState(urlVleId || '');
  const [searchedVleId, setSearchedVleId] = useState(urlVleId || '');
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!inputVleId.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`http://localhost:3000/analytics/vle/${inputVleId}/analytics`);
      if (res.status === 404) {
        setAnalyticsData(null);
        setError('No user found with that VLE ID');
        setSearchedVleId(inputVleId);
        return;
      }
      if (!res.ok) throw new Error('Failed to fetch analytics');
      const data = await res.json();
      setAnalyticsData(data);
      setSearchedVleId(inputVleId);
    } catch (err: any) {
      setAnalyticsData(null);
      setError(err.message || 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (urlVleId) {
      handleSearch();
    }
  }, [urlVleId]);

  // Prepare chart data
  const chartData = analyticsData?.recentReports?.map((r: any) => ({
    date: new Date(r.date).toLocaleDateString(),
    earnings: Number(r.earnings)
  })) || [];

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4 flex items-center justify-center gap-2">
            <BarChart3 className="h-8 w-8 text-blue-600" />
            VLE Analytics Dashboard
          </h1>
          <p className="text-gray-600">Monitor and analyze Village Level Entrepreneur performance</p>
        </div>

        {/* Search Section */}
        <Card className="max-w-2xl mx-auto mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search VLE Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="flex-1">
                <Label htmlFor="vle-search">VLE ID</Label>
                <Input
                  id="vle-search"
                  type="text"
                  value={inputVleId}
                  onChange={(e) => setInputVleId(e.target.value)}
                  placeholder="Enter VLE ID to view analytics"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700" disabled={loading}>
                  <Search className="h-4 w-4 mr-2" />
                  {loading ? 'Searching...' : 'Search'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analytics Display */}
        {analyticsData && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">VLE ID</p>
                      <p className="text-2xl font-bold text-gray-900">{searchedVleId}</p>
                    </div>
                    <User className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">VLE Name</p>
                      <p className="text-2xl font-bold text-gray-900">{analyticsData.vleName}</p>
                    </div>
                    <User className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Activities</p>
                      <p className="text-2xl font-bold text-gray-900">{analyticsData.totalActivities}</p>
                    </div>
                    <Activity className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                      <p className="text-2xl font-bold text-gray-900">₹{Number(analyticsData.totalEarnings).toLocaleString()} Rupees</p>
                    </div>
                   
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Earnings Trend (Recent Orders)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 16, right: 24, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value: any) => `₹${value}`} />
                      <Bar dataKey="earnings" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Recent Reports */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 px-4 py-2 text-left">Date</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Place</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Farmer Name</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Cell No</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Type of Service</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Earnings (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analyticsData.recentReports.map((report: any, index: number) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="border border-gray-300 px-4 py-2">{new Date(report.date).toLocaleDateString()}</td>
                          <td className="border border-gray-300 px-4 py-2">{report.place}</td>
                          <td className="border border-gray-300 px-4 py-2">{report.farmerName}</td>
                          <td className="border border-gray-300 px-4 py-2">{report.cellNo}</td>
                          <td className="border border-gray-300 px-4 py-2">{report.typeOfService}</td>
                          <td className="border border-gray-300 px-4 py-2">₹{Number(report.earnings).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {!analyticsData && (
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Selected</h3>
              <p className="text-gray-600">Enter a VLE ID above to view their analytics and performance data.</p>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="text-red-600 mt-2 text-sm">{error}</div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;