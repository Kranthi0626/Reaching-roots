import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { VillageCard } from '../components/VillageCard';
import { MapPin, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AssignedVillages() {
  const { user } = useAuth();
  const [villages, setVillages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAssignedVillages = async () => {
    if (!user?.id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/volunteer/assigned-villages?volunteer_id=${user.id}`);
      if (!res.ok) {
        throw new Error('Failed to fetch assigned villages');
      }
      const data = await res.json();
      setVillages(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching villages.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedVillages();
  }, [user]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-2 tracking-tight">
              <MapPin className="h-8 w-8 text-green-600" />
              <span>Assigned Villages</span>
            </h1>
            <p className="text-gray-500 mt-1 text-sm sm:text-base">
              Manage and access information for the villages assigned to you, {user?.name}.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchAssignedVillages}
            disabled={loading}
            className="flex items-center gap-1.5 border-gray-300 self-start sm:self-auto"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="h-10 w-10 text-green-600 animate-spin" />
            <p className="text-gray-500 text-sm">Loading your assigned villages...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center max-w-md mx-auto">
            <p className="font-semibold">Error Loading Villages</p>
            <p className="text-sm mt-1">{error}</p>
            <Button size="sm" onClick={fetchAssignedVillages} className="mt-3 bg-red-600 hover:bg-red-700 text-white">
              Try Again
            </Button>
          </div>
        ) : villages.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg p-12 text-center max-w-lg mx-auto shadow-sm">
            <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-800">No Villages Assigned</h3>
            <p className="text-gray-500 text-sm mt-2 max-w-sm mx-auto">
              You are currently not assigned to any villages. Please contact the administrator to assign villages to your profile.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {villages.map((v) => (
              <VillageCard
                key={v.village}
                village={v.village}
                vles={v.vles}
                machines={v.machines}
                reports={v.reports}
                lastUpload={v.lastUpload}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
