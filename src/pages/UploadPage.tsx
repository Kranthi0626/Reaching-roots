import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Upload, FileText, Edit, Check, X } from 'lucide-react';

interface DigitizedData {
  'VLE ID': string;
  'Machine Type': string;
  'Earnings (INR)': string;
}

const UploadPage: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [digitizedData, setDigitizedData] = useState<DigitizedData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<DigitizedData | null>(null);
  const [fullReport, setFullReport] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUploadAndDigitize = async () => {
    if (!file) {
      toast({
        title: 'Missing File',
        description: 'Please select a file to upload.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('http://localhost:3000/upload-direct', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process document');
      }

      const report: string = data.report;
      setFullReport(report);

      // Extract VLE ID and machine details
      const vleIdMatch = report.match(/VLE Id[:\s]+(.+)/i);
      const machineMatch = report.match(/Machine Details[:\s]+(.+)/i);
      const vleId = vleIdMatch?.[1]?.trim() || 'N/A';

      const tempData: DigitizedData = {
        'VLE ID': vleId,
        'Machine Type': machineMatch?.[1]?.trim() || 'N/A',
        'Earnings (INR)': 'Fetching...',
      };

      setDigitizedData(tempData);

      // Fetch earnings
      const earningsResponse = await fetch(`http://localhost:3000/revenue/${vleId}`);
      const earningsData = await earningsResponse.json();

      if (!earningsResponse.ok) {
        throw new Error(earningsData.error || 'Failed to fetch earnings');
      }

      const finalData: DigitizedData = {
        ...tempData,
        'Earnings (INR)': earningsData.totalEarnings?.toString() || '0',
      };

      setDigitizedData(finalData);

      toast({
        title: 'Digitization Complete',
        description: 'The document has been processed. Please verify the extracted data.',
      });

      toast({
        title: 'Data Stored Successfully',
        description: `Data for VLE ID ${vleId} has been saved to the database.`,
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setEditData({ ...digitizedData! });
    setIsEditing(true);
  };

  const handleSaveChanges = () => {
    setDigitizedData({ ...editData! });
    setIsEditing(false);
    toast({
      title: 'Changes Saved',
      description: 'Data has been updated successfully.',
    });
  };

  const handleCancelEdit = () => {
    setEditData(null);
    setIsEditing(false);
  };

  const handleConfirmSubmit = () => {
    alert(`Data for VLE ID: ${digitizedData?.['VLE ID']} submitted successfully!`);

    // Reset form
    setFile(null);
    setDigitizedData(null);
    setFullReport(null);
    setIsEditing(false);
    setEditData(null);

    const fileInput = document.getElementById('file-input') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Upload VLE Report</h1>
          <p className="text-gray-600">Upload and digitize Village Level Entrepreneur reports</p>
        </div>

        {!digitizedData ? (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload Document
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="file-input">Report File (PDF or Image)</Label>
                <Input
                  id="file-input"
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  className="cursor-pointer"
                />
                {file && (
                  <p className="text-sm text-gray-600 flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    {file.name}
                  </p>
                )}
              </div>

              <Button
                onClick={handleUploadAndDigitize}
                className="w-full bg-green-600 hover:bg-green-700"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing Document...
                  </>
                ) : (
                  'Upload and Digitize'
                )}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {isEditing ? 'Edit Digitized Data' : 'Verify Digitized Data'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-300 px-4 py-2 text-left">Field</th>
                        <th className="border border-gray-300 px-4 py-2 text-left">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(isEditing ? editData! : digitizedData).map(([key, value]) => (
                        <tr key={key}>
                          <td className="border border-gray-300 px-4 py-2 font-medium">{key}</td>
                          <td className="border border-gray-300 px-4 py-2">
                            {isEditing ? (
                              <Input
                                value={value}
                                onChange={(e) =>
                                  setEditData((prev) => ({ ...prev!, [key]: e.target.value }))
                                }
                                className="w-full"
                              />
                            ) : (
                              value
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {fullReport && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Full Report
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="bg-gray-100 p-4 text-sm overflow-x-auto whitespace-pre-wrap rounded-md">
                    {fullReport}
                  </pre>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {isEditing ? (
                <>
                  <Button
                    onClick={handleSaveChanges}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Save Changes
                  </Button>
                  <Button onClick={handleCancelEdit} variant="outline">
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={handleEdit} variant="outline">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Data
                  </Button>
                  <Button
                    onClick={handleConfirmSubmit}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Check className="h-4 w-4 mr-2" />
                    Confirm & Submit
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadPage;
