import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Cpu, CheckCircle, AlertTriangle } from 'lucide-react';

interface Machine {
  id: number;
  name: string;
  type_of_service: string;
  status: string;
}

interface MachineListProps {
  machines: Machine[];
}

export const MachineList: React.FC<MachineListProps> = ({ machines }) => {
  return (
    <Card className="border-gray-200">
      <CardHeader className="pb-3 border-b border-gray-100">
        <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-green-600" />
          <span>Machines ({machines.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {machines.length === 0 ? (
          <p className="text-gray-500 text-sm p-6 text-center">No machines assigned to this village.</p>
        ) : (
          <div className="divide-y divide-gray-100 max-h-[300px] overflow-y-auto">
            {machines.map((machine) => (
              <div key={machine.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 bg-blue-50 border border-blue-100 flex items-center justify-center rounded-lg text-blue-600">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-800">{machine.name}</h4>
                    <p className="text-xs text-gray-400">{machine.type_of_service || 'General Service'}</p>
                  </div>
                </div>
                <Badge
                  variant={machine.status?.toLowerCase() === 'active' ? 'default' : 'destructive'}
                  className={
                    machine.status?.toLowerCase() === 'active'
                      ? 'bg-green-100 text-green-800 border-green-200 hover:bg-green-100 flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5'
                      : 'flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5'
                  }
                >
                  {machine.status?.toLowerCase() === 'active' ? (
                    <CheckCircle className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {machine.status || 'Active'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
