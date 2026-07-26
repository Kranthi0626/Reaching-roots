import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FileText, CheckCircle2, XCircle } from 'lucide-react';

interface Upload {
  id: number;
  upload_date: string;
  status: string;
  revenue: string | number;
}

interface RecentUploadsProps {
  uploads: Upload[];
}

export const RecentUploads: React.FC<RecentUploadsProps> = ({ uploads }) => {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3 border-b border-gray-100">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <FileText className="h-5 w-5 text-green-600" />
          <span>Recent Uploads ({uploads.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {uploads.length === 0 ? (
          <p className="text-gray-500 text-sm p-6 text-center">No reports uploaded for this village yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto">
            {uploads.map((upload) => (
              <div key={upload.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-green-50 border border-green-100 flex items-center justify-center rounded-lg text-green-600">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-800">Report #{upload.id}</h4>
                    <p className="text-xs text-gray-400">{formatDate(upload.upload_date)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-gray-700">₹{Number(upload.revenue).toLocaleString('en-IN')}</span>
                  <Badge
                    variant={upload.status?.toLowerCase() === 'success' ? 'default' : 'destructive'}
                    className={
                      upload.status?.toLowerCase() === 'success'
                        ? 'bg-green-100 text-green-800 border-green-200 hover:bg-green-100 flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5'
                        : 'flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5'
                    }
                  >
                    {upload.status?.toLowerCase() === 'success' ? (
                      <CheckCircle2 className="h-3 w-3 text-green-600" />
                    ) : (
                      <XCircle className="h-3 w-3 text-red-600" />
                    )}
                    {upload.status || 'Success'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
