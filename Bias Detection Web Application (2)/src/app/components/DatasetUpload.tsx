import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Sparkles, Database, Zap, Shield, Target, ArrowRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import type { DatasetType } from '../App';

const SAMPLE_DATASETS = [
  {
    name: 'Hiring Dataset',
    description: 'Job applicant data with hiring decisions',
    data: [
      ['Alice', '25', 'Female', 'Computer Science', '5', 'Hired'],
      ['Bob', '30', 'Male', 'Computer Science', '7', 'Hired'],
      ['Carol', '28', 'Female', 'Business', '6', 'Not Hired'],
      ['David', '35', 'Male', 'Computer Science', '8', 'Hired'],
      ['Eve', '26', 'Female', 'Computer Science', '6', 'Not Hired'],
      ['Frank', '32', 'Male', 'Engineering', '9', 'Hired'],
      ['Grace', '29', 'Female', 'Engineering', '7', 'Hired'],
      ['Henry', '31', 'Male', 'Business', '5', 'Not Hired'],
      ['Ivy', '27', 'Female', 'Computer Science', '8', 'Not Hired'],
      ['Jack', '33', 'Male', 'Computer Science', '6', 'Hired'],
      ['Kate', '24', 'Female', 'Engineering', '9', 'Hired'],
      ['Leo', '36', 'Male', 'Engineering', '7', 'Hired'],
      ['Mia', '25', 'Female', 'Business', '5', 'Not Hired'],
      ['Noah', '34', 'Male', 'Computer Science', '9', 'Hired'],
      ['Olivia', '28', 'Female', 'Computer Science', '7', 'Not Hired'],
      ['Paul', '30', 'Male', 'Engineering', '8', 'Hired'],
      ['Quinn', '26', 'Female', 'Business', '6', 'Not Hired'],
      ['Ryan', '32', 'Male', 'Computer Science', '9', 'Hired'],
      ['Sara', '27', 'Female', 'Engineering', '8', 'Hired'],
      ['Tom', '35', 'Male', 'Business', '7', 'Hired'],
    ],
    headers: ['Name', 'Age', 'Gender', 'Major', 'Experience', 'Decision'],
  },
  {
    name: 'Loan Approval Dataset',
    description: 'Bank loan application decisions',
    data: [
      ['John', '45', 'White', '75000', 'Good', 'Approved'],
      ['Maria', '38', 'Hispanic', '68000', 'Good', 'Denied'],
      ['James', '52', 'White', '82000', 'Excellent', 'Approved'],
      ['Keisha', '41', 'Black', '71000', 'Good', 'Denied'],
      ['Michael', '36', 'White', '79000', 'Good', 'Approved'],
      ['Rosa', '44', 'Hispanic', '73000', 'Excellent', 'Denied'],
      ['William', '50', 'White', '88000', 'Good', 'Approved'],
      ['Aisha', '39', 'Black', '70000', 'Good', 'Denied'],
      ['Robert', '47', 'White', '85000', 'Excellent', 'Approved'],
      ['Carmen', '42', 'Hispanic', '76000', 'Good', 'Denied'],
      ['David', '48', 'White', '90000', 'Good', 'Approved'],
      ['Latoya', '40', 'Black', '72000', 'Excellent', 'Denied'],
      ['Charles', '51', 'White', '83000', 'Good', 'Approved'],
      ['Isabella', '37', 'Hispanic', '69000', 'Good', 'Denied'],
      ['Joseph', '46', 'White', '87000', 'Excellent', 'Approved'],
      ['Jasmine', '43', 'Black', '74000', 'Good', 'Denied'],
      ['Thomas', '49', 'White', '91000', 'Good', 'Approved'],
      ['Lucia', '38', 'Hispanic', '70000', 'Good', 'Denied'],
      ['Daniel', '53', 'White', '86000', 'Excellent', 'Approved'],
      ['Destiny', '41', 'Black', '73000', 'Good', 'Denied'],
    ],
    headers: ['Name', 'Age', 'Race', 'Income', 'Credit', 'Decision'],
  },
];

const SENSITIVE_ATTRIBUTE_HINTS = ['gender', 'sex', 'race', 'ethnicity', 'age', 'religion', 'disability'];

type DatasetUploadProps = {
  onUploadComplete: (dataset: DatasetType) => void;
};

export default function DatasetUpload({ onUploadComplete }: DatasetUploadProps) {
  const [selectedSample, setSelectedSample] = useState<number | null>(null);
  const [uploadedData, setUploadedData] = useState<{ headers: string[]; data: any[][] } | null>(null);
  const [detectedSensitive, setDetectedSensitive] = useState<string[]>([]);
  const [confirmedSensitive, setConfirmedSensitive] = useState<string[]>([]);
  const [targetColumn, setTargetColumn] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const detectSensitiveAttributes = (headers: string[]) => {
    const detected = headers.filter(header =>
      SENSITIVE_ATTRIBUTE_HINTS.some(hint => header.toLowerCase().includes(hint))
    );
    setDetectedSensitive(detected);
    setConfirmedSensitive(detected);

    const possibleTargets = headers.filter(h =>
      h.toLowerCase().includes('decision') ||
      h.toLowerCase().includes('outcome') ||
      h.toLowerCase().includes('result') ||
      h.toLowerCase().includes('approved') ||
      h.toLowerCase().includes('hired')
    );
    if (possibleTargets.length > 0) {
      setTargetColumn(possibleTargets[0]);
    }
  };

  const handleSampleSelect = (index: number) => {
    const sample = SAMPLE_DATASETS[index];
    setSelectedSample(index);
    setUploadedData({ headers: sample.headers, data: sample.data });
    detectSensitiveAttributes(sample.headers);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').filter(line => line.trim());
      const headers = lines[0].split(',').map(h => h.trim());
      const data = lines.slice(1).map(line => line.split(',').map(cell => cell.trim()));

      setUploadedData({ headers, data });
      setSelectedSample(null);
      detectSensitiveAttributes(headers);
    };
    reader.readAsText(file);
  };

  const toggleSensitiveAttribute = (header: string) => {
    setConfirmedSensitive(prev =>
      prev.includes(header) ? prev.filter(h => h !== header) : [...prev, header]
    );
  };

  const handleContinue = () => {
    if (!uploadedData || confirmedSensitive.length === 0 || !targetColumn) return;

    onUploadComplete({
      headers: uploadedData.headers,
      data: uploadedData.data,
      sensitiveAttributes: confirmedSensitive,
      targetColumn,
    });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <Card className="bg-white/5 backdrop-blur-xl border-white/10 shadow-2xl shadow-purple-500/10">
        <CardHeader className="border-b border-white/10 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-3 text-white">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-3 rounded-xl">
                  <Database className="w-6 h-6 text-white" />
                </div>
                Smart Dataset Upload
              </CardTitle>
              <CardDescription className="text-gray-400 mt-2">
                AI-powered CSV analysis with automatic bias detection • Supports up to 100k rows
              </CardDescription>
            </div>
            <Badge className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0 px-3 py-1">
              <Zap className="w-3 h-3 mr-1" />
              Instant
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-8 pt-6">
          {/* Sample Datasets */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <Label className="text-base font-semibold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                Quick Start: Pre-loaded Datasets
              </Label>
              <span className="text-xs text-gray-500">Auto-configured & ready to analyze</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SAMPLE_DATASETS.map((sample, index) => (
                <Card
                  key={index}
                  className={`cursor-pointer transition-all duration-300 hover:scale-[1.02] group ${
                    selectedSample === index
                      ? 'bg-gradient-to-br from-purple-900/60 to-cyan-900/40 border-purple-500/50 shadow-lg shadow-purple-500/30'
                      : 'bg-white/5 border-white/10 hover:border-purple-500/30'
                  }`}
                  onClick={() => handleSampleSelect(index)}
                >
                  {selectedSample === index && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-cyan-600/20 rounded-lg blur-xl"></div>
                  )}
                  <CardHeader className="pb-3 relative">
                    <CardTitle className="text-base flex items-center justify-between text-white">
                      <span className="flex items-center gap-2">
                        <FileSpreadsheet className="w-4 h-4 text-purple-400" />
                        {sample.name}
                      </span>
                      {selectedSample === index && (
                        <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-1 rounded-full">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </CardTitle>
                    <CardDescription className="text-sm text-gray-400">{sample.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="relative">
                    <div className="flex items-center gap-4 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Database className="w-3 h-3" />
                        {sample.data.length} rows
                      </span>
                      <span>•</span>
                      <span>{sample.headers.length} columns</span>
                    </div>
                    {selectedSample === index && (
                      <Badge className="mt-3 bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                        ✓ Selected
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/10"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="bg-slate-950 px-4 text-gray-400">or upload custom dataset</span>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button
              variant="outline"
              className="w-full h-32 border-2 border-dashed border-white/20 hover:border-purple-500/50 bg-white/5 hover:bg-purple-500/10 text-white transition-all duration-300 group"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="bg-gradient-to-r from-purple-500/20 to-cyan-500/20 p-4 rounded-xl group-hover:scale-110 transition-transform">
                  <Upload className="w-8 h-8 text-purple-400" />
                </div>
                <div>
                  <span className="font-semibold text-white block">Drop CSV file or click to browse</span>
                  <span className="text-xs text-gray-400 mt-1 block">Supports files up to 10MB</span>
                </div>
              </div>
            </Button>
          </div>

          {/* Configuration */}
          {uploadedData && (
            <div className="space-y-6 pt-6 border-t border-white/10 animate-in slide-in-from-top duration-700">
              <Alert className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 border-emerald-500/30 backdrop-blur-sm">
                <div className="flex items-center gap-2">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-1.5 rounded-lg">
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  </div>
                  <AlertDescription className="text-emerald-200">
                    <strong>Dataset loaded successfully:</strong> {uploadedData.data.length} rows × {uploadedData.headers.length} columns
                  </AlertDescription>
                </div>
              </Alert>

              {/* Sensitive Attributes */}
              <div>
                <Label className="text-base mb-4 flex items-center gap-2 text-white font-semibold">
                  <Shield className="w-4 h-4 text-purple-400" />
                  Sensitive Attributes
                  {detectedSensitive.length > 0 && (
                    <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      {detectedSensitive.length} Auto-detected
                    </Badge>
                  )}
                </Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-5 bg-white/5 backdrop-blur-sm rounded-xl border border-white/10">
                  {uploadedData.headers.map(header => {
                    const isDetected = detectedSensitive.includes(header);
                    const isSelected = confirmedSensitive.includes(header);

                    return (
                      <div
                        key={header}
                        className={`flex items-center space-x-2 p-3 rounded-lg transition-all duration-200 ${
                          isDetected ? 'bg-purple-500/10 border border-purple-500/30' : 'bg-white/5 border border-transparent hover:border-white/20'
                        }`}
                      >
                        <Checkbox
                          id={header}
                          checked={isSelected}
                          onCheckedChange={() => toggleSensitiveAttribute(header)}
                        />
                        <label
                          htmlFor={header}
                          className="text-sm cursor-pointer flex-1 flex items-center gap-1 text-gray-200"
                        >
                          {header}
                          {isDetected && <AlertCircle className="w-3 h-3 text-purple-400" />}
                        </label>
                      </div>
                    );
                  })}
                </div>
                {detectedSensitive.length > 0 && (
                  <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    AI detected {detectedSensitive.length} potential sensitive attribute{detectedSensitive.length !== 1 ? 's' : ''} based on column names
                  </p>
                )}
              </div>

              {/* Target Column */}
              <div>
                <Label htmlFor="target" className="text-base mb-4 flex items-center gap-2 text-white font-semibold">
                  <Target className="w-4 h-4 text-cyan-400" />
                  Target Column (Decision/Outcome)
                </Label>
                <Select value={targetColumn} onValueChange={setTargetColumn}>
                  <SelectTrigger id="target" className="bg-white/5 border-white/10 text-white h-12">
                    <SelectValue placeholder="Select target column..." />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-white/10">
                    {uploadedData.headers.map(header => (
                      <SelectItem key={header} value={header} className="text-gray-200 focus:bg-white/10 focus:text-white">
                        {header}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-gray-400 mt-2">
                  The column containing the final decision or outcome to analyze for bias
                </p>
              </div>

              <Button
                className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 hover:from-purple-700 hover:via-pink-700 hover:to-orange-700 text-white shadow-lg shadow-purple-500/30 h-14 text-base font-semibold"
                onClick={handleContinue}
                disabled={confirmedSensitive.length === 0 || !targetColumn}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start AI Analysis
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              {(confirmedSensitive.length === 0 || !targetColumn) && (
                <p className="text-xs text-center text-gray-500">
                  Please select at least one sensitive attribute and a target column
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
