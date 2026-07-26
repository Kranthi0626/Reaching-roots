import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';
import { History, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

const UploadHistory: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const res = await fetch(`${API}/volunteer/${user.id}/history`);
      const data = await res.json();
      setHistory(data.history || []);
    } catch { /* empty */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHistory(); }, [user]);

  const totalRevenue = history.reduce((sum, h) => sum + Number(h.revenue), 0);
  const successCount = history.filter(h => h.status === 'success').length;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <History className="h-8 w-8 text-blue-600" /> My Upload History
            </h1>
            <p className="text-gray-500 mt-1">All reports uploaded by you, {user?.name}</p>
          </div>
          <button onClick={fetchHistory} className="text-gray-400 hover:text-gray-600">
            <RefreshCw className="h-5 w-5" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-sm text-gray-500">Total Uploads</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{history.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-sm text-gray-500">Successful</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{successCount}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 text-center">
              <p className="text-sm text-gray-500">Revenue Contributed</p>
              <p className="text-2xl font-bold text-orange-600 mt-1">₹{totalRevenue.toLocaleString()}</p>
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <Card>
          <CardHeader><CardTitle>Upload Records</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-10">
                <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-14">
                <History className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400">No uploads yet. Start by uploading a VLE report!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs text-gray-500 uppercase border-b">
                      <th className="text-left py-3 px-2">Date</th>
                      <th className="text-left py-3 px-2">Village</th>
                      <th className="text-left py-3 px-2">VLE Name</th>
                      <th className="text-left py-3 px-2">VLE ID</th>
                      <th className="text-left py-3 px-2">Status</th>
                      <th className="text-right py-3 px-2">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map(h => (
                      <tr key={h.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-3 px-2 text-gray-600">{new Date(h.upload_date).toLocaleDateString()}</td>
                        <td className="py-3 px-2 text-gray-600">{h.village || '—'}</td>
                        <td className="py-3 px-2 font-medium text-gray-800">{h.vle_name || '—'}</td>
                        <td className="py-3 px-2 text-gray-500">{h.vle_id || '—'}</td>
                        <td className="py-3 px-2">
                          {h.status === 'success' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                              <CheckCircle className="h-3 w-3" /> Success
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                              <XCircle className="h-3 w-3" /> Failed
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-green-600">
                          ₹{Number(h.revenue).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UploadHistory;
