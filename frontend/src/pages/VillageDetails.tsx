import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { VLEList } from '../components/VLEList';
import { MachineList } from '../components/MachineList';
import { RecentUploads } from '../components/RecentUploads';
import { MapPin, RefreshCw, Upload, ArrowLeft, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VillageDetails() {
  const { name } = useParams<{ name: string }>();
  const [details, setDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVillageDetails = async () => {
    if (!name) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/volunteer/village/${encodeURIComponent(name)}/details`);
      if (!res.ok) {
        throw new Error('Failed to fetch village details');
      }
      const data = await res.json();
      setDetails(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVillageDetails();
  }, [name]);

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Back Link */}
        <div className="flex items-center justify-between">
          <Link to="/assigned-villages" className="flex items-center gap-1 text-sm font-semibold text-green-700 hover:text-green-800 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Assigned Villages
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchVillageDetails}
            disabled={loading}
            className="flex items-center gap-1.5 border-gray-300"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <Loader2 className="h-10 w-10 text-green-600 animate-spin" />
            <p className="text-gray-500 text-sm">Loading village details...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-center max-w-md mx-auto">
            <p className="font-semibold">Error Loading Village Details</p>
            <p className="text-sm mt-1">{error}</p>
            <Button size="sm" onClick={fetchVillageDetails} className="mt-3 bg-red-600 hover:bg-red-700 text-white">
              Try Again
            </Button>
          </div>
        ) : !details ? (
          <div className="text-center text-gray-500 py-10">No village details found.</div>
        ) : (
          <div className="space-y-6">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-6 rounded-lg border border-gray-200 shadow-sm gap-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center text-green-700 shadow-inner">
                  <MapPin className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">{details.village}</h1>
                  <p className="text-gray-500 text-xs md:text-sm mt-0.5">Village Performance & Assignment Profile</p>
                </div>
              </div>
              <Link to="/upload" className="self-start md:self-auto">
                <Button className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload New Report
                </Button>
              </Link>
            </div>

            {/* Content Lists */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <VLEList vles={details.vles || []} />
              <MachineList machines={details.machines || []} />
              <RecentUploads uploads={details.recentUploads || []} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
