import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface VLE {
  id: number;
  name: string;
}

interface VLEListProps {
  vles: VLE[];
}

export const VLEList: React.FC<VLEListProps> = ({ vles }) => {
  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3 border-b border-gray-100">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Users className="h-5 w-5 text-green-600" />
          <span>All VLEs ({vles.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {vles.length === 0 ? (
          <p className="text-gray-500 text-sm p-6 text-center">No VLEs registered in this village.</p>
        ) : (
          <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto">
            {vles.map((vle) => {
              const initials = vle.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()
                .slice(0, 2);

              return (
                <Link
                  key={vle.id}
                  to={`/dashboard/${vle.id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors duration-150 group"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 bg-green-100 text-green-800 border border-green-200">
                      <AvatarFallback className="font-semibold text-xs text-green-700 bg-green-100">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium text-sm text-gray-900 group-hover:text-green-600 transition-colors">
                        {vle.name}
                      </h4>
                      <p className="text-xs text-gray-400">ID: {vle.id}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-green-600 transition-transform group-hover:translate-x-0.5" />
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
