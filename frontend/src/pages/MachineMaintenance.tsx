import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wrench, AlertTriangle, CheckCircle, Clock, RefreshCw } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

const statusConfig: Record<string, { color: string; icon: any; badge: string }> = {
  Overdue: { color: 'text-red-600', icon: AlertTriangle, badge: 'bg-red-100 text-red-700' },
  'Due Soon': { color: 'text-yellow-600', icon: Clock, badge: 'bg-yellow-100 text-yellow-700' },
  Active: { color: 'text-green-600', icon: CheckCircle, badge: 'bg-green-100 text-green-700' },
};

const MachineMaintenance: React.FC = () => {
  const [machines, setMachines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ recent_maintenance_date: '', next_maintenance_date: '' });

  const fetchMachines = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/machines/all`);
      const data = await res.json();
      setMachines(data.machines || []);
    } catch { /* empty */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchMachines(); }, []);

  const handleUpdate = async (id: number) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`${API}/machines/${id}/maintenance`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      });
      if (!res.ok) throw new Error('Update failed');
      setEditingId(null);
      await fetchMachines();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const overdue = machines.filter(m => m.maintenance_status === 'Overdue');
  const dueSoon = machines.filter(m => m.maintenance_status === 'Due Soon');

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
              <Wrench className="h-8 w-8 text-blue-600" /> Machine Maintenance
            </h1>
            <p className="text-gray-500 mt-1">Track and log machine maintenance schedules</p>
          </div>
          <Button variant="outline" onClick={fetchMachines} className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>

        {/* Alert banners */}
        {overdue.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-red-500 flex-shrink-0" />
            <p className="text-red-700 font-medium">{overdue.length} machine(s) have overdue maintenance! Immediate action required.</p>
          </div>
        )}
        {dueSoon.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
            <Clock className="h-6 w-6 text-yellow-500 flex-shrink-0" />
            <p className="text-yellow-700 font-medium">{dueSoon.length} machine(s) have maintenance due within 7 days.</p>
          </div>
        )}

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Machines', value: machines.length, color: 'bg-blue-500' },
            { label: 'Overdue', value: overdue.length, color: 'bg-red-500' },
            { label: 'Due Within 7 Days', value: dueSoon.length, color: 'bg-yellow-500' },
          ].map(({ label, value, color }) => (
            <Card key={label}>
              <CardContent className="p-5 text-center">
                <p className="text-sm text-gray-500">{label}</p>
                <p className={`text-3xl font-bold mt-1 ${color === 'bg-blue-500' ? 'text-blue-600' : color === 'bg-red-500' ? 'text-red-600' : 'text-yellow-600'}`}>{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Machines table */}
        <Card>
          <CardHeader><CardTitle>All Machines</CardTitle></CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-10"><div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>
            ) : machines.length === 0 ? (
              <p className="text-center text-gray-400 py-10">No machines found. Add machines via the Machine Allocate page.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-500 text-xs uppercase border-b">
                      <th className="text-left py-3 px-2">Machine</th>
                      <th className="text-left py-3 px-2">VLE</th>
                      <th className="text-left py-3 px-2">Village</th>
                      <th className="text-left py-3 px-2">Status</th>
                      <th className="text-left py-3 px-2">Last Maintenance</th>
                      <th className="text-left py-3 px-2">Next Due</th>
                      <th className="text-left py-3 px-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {machines.map(m => {
                      const cfg = statusConfig[m.maintenance_status] || statusConfig.Active;
                      const StatusIcon = cfg.icon;
                      return (
                        <React.Fragment key={m.id}>
                          <tr className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="py-3 px-2 font-medium text-gray-800">{m.name}</td>
                            <td className="py-3 px-2 text-gray-600">{m.vle_name || `VLE #${m.vle_id}`}</td>
                            <td className="py-3 px-2 text-gray-500">{m.village || '—'}</td>
                            <td className="py-3 px-2">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.badge}`}>
                                <StatusIcon className="h-3 w-3" /> {m.maintenance_status}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-gray-500">{m.recent_maintenance_date ? new Date(m.recent_maintenance_date).toLocaleDateString() : '—'}</td>
                            <td className="py-3 px-2 text-gray-500">{m.next_maintenance_date ? new Date(m.next_maintenance_date).toLocaleDateString() : '—'}</td>
                            <td className="py-3 px-2">
                              <Button size="sm" variant="outline" onClick={() => { setEditingId(m.id); setEditForm({ recent_maintenance_date: '', next_maintenance_date: '' }); }}>
                                Log Maintenance
                              </Button>
                            </td>
                          </tr>
                          {editingId === m.id && (
                            <tr className="bg-blue-50">
                              <td colSpan={7} className="px-4 py-4">
                                <div className="flex flex-wrap items-end gap-4">
                                  <div>
                                    <Label className="text-xs">Date Maintained</Label>
                                    <Input type="date" value={editForm.recent_maintenance_date} onChange={e => setEditForm(f => ({ ...f, recent_maintenance_date: e.target.value }))} className="mt-0.5 h-8 text-sm" />
                                  </div>
                                  <div>
                                    <Label className="text-xs">Next Due Date</Label>
                                    <Input type="date" value={editForm.next_maintenance_date} onChange={e => setEditForm(f => ({ ...f, next_maintenance_date: e.target.value }))} className="mt-0.5 h-8 text-sm" />
                                  </div>
                                  <Button size="sm" onClick={() => handleUpdate(m.id)} disabled={updatingId === m.id} className="bg-blue-600 hover:bg-blue-700">
                                    {updatingId === m.id ? 'Saving...' : 'Save'}
                                  </Button>
                                  <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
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

export default MachineMaintenance;
