import React from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { MapPin, Users, Cpu, FileText, Calendar } from 'lucide-react';

interface VillageCardProps {
  village: string;
  vles: number;
  machines: number;
  reports: number;
  lastUpload: string | null;
}

export const VillageCard: React.FC<VillageCardProps> = ({
  village,
  vles,
  machines,
  reports,
  lastUpload,
}) => {
  const formatLastUpload = (dateStr: string | null) => {
    if (!dateStr) return 'No uploads yet';
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Yesterday';
    if (diffDays === 2) return '2 days ago';
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <Card className="hover:shadow-lg transition-shadow duration-300 border-green-100 bg-white">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-green-600" />
          {village}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pt-2">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-green-500" />
            <span>VLEs</span>
          </span>
          <span className="font-semibold text-gray-900">{vles}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-green-500" />
            <span>Machines</span>
          </span>
          <span className="font-semibold text-gray-900">{machines}</span>
        </div>
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span className="flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-green-500" />
            <span>Reports</span>
          </span>
          <span className="font-semibold text-gray-900">{reports}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-gray-400" />
            <span>Last Upload:</span>
          </span>
          <span className="font-medium text-gray-700">{formatLastUpload(lastUpload)}</span>
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <Link to={`/villages/${encodeURIComponent(village)}`} className="w-full">
          <Button variant="outline" className="w-full border-green-600 text-green-700 hover:bg-green-50">
            View Details
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};
