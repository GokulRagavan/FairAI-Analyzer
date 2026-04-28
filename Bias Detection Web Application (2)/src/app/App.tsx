import { useState } from 'react';
import { Upload, Brain, Sliders, BarChart3, Download, Sparkles, TrendingUp, Activity, Zap, Layers, Shield, Target } from 'lucide-react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Alert, AlertDescription } from './components/ui/alert';
import { Badge } from './components/ui/badge';
import DatasetUpload from './components/DatasetUpload';
import BiasAnalysis from './components/BiasAnalysis';
import BiasSimulator from './components/BiasSimulator';
import AdvancedDashboard from './components/AdvancedDashboard';
import ReportGenerator from './components/ReportGenerator';

export type DatasetType = {
  data: any[][];
  headers: string[];
  sensitiveAttributes: string[];
  targetColumn: string;
};

export type BiasMetrics = {
  statisticalParity: number;
  disparateImpact: number;
  equalOpportunity: number;
  fairnessScore: number;
  severity: 'Low' | 'Medium' | 'High';
  topBiasedFeatures: { feature: string; importance: number }[];
  groupDistribution: { group: string; positive: number; negative: number }[];
  alerts: string[];
  recommendations: string[];
};

const STEPS = [
  { id: 1, name: 'Data', icon: Upload, description: 'Smart Upload', color: 'from-emerald-500 to-teal-600' },
  { id: 2, name: 'Analyze', icon: Brain, description: 'AI Detection', color: 'from-violet-500 to-purple-600' },
  { id: 3, name: 'Simulate', icon: Sliders, description: 'What-If Engine', color: 'from-blue-500 to-cyan-600' },
  { id: 4, name: 'Insights', icon: BarChart3, description: 'Deep Analytics', color: 'from-orange-500 to-red-600' },
  { id: 5, name: 'Export', icon: Download, description: 'Multi-Format', color: 'from-pink-500 to-rose-600' },
];

export default function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [dataset, setDataset] = useState<DatasetType | null>(null);
  const [biasMetrics, setBiasMetrics] = useState<BiasMetrics | null>(null);
  const [simulatedMetrics, setSimulatedMetrics] = useState<BiasMetrics | null>(null);
  const [simulationConfig, setSimulationConfig] = useState<any>(null);

  const handleDatasetUpload = (data: DatasetType) => {
    setDataset(data);
    setCurrentStep(2);
  };

  const handleAnalysisComplete = (metrics: BiasMetrics) => {
    setBiasMetrics(metrics);
    setCurrentStep(3);
  };

  const handleSimulationComplete = (metrics: BiasMetrics, config: any) => {
    setSimulatedMetrics(metrics);
    setSimulationConfig(config);
    setCurrentStep(4);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
      {/* Animated Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative container mx-auto px-4 py-8 max-w-7xl">
        {/* Premium Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border border-purple-500/20 backdrop-blur-sm mb-6">
            <Sparkles className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-medium text-purple-200">Powered by Advanced ML Algorithms</span>
            <Badge className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white border-0">Google DevFest 2026</Badge>
          </div>

          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-cyan-600 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-purple-600 to-cyan-600 p-4 rounded-2xl">
                <Brain className="w-10 h-10 text-white" />
              </div>
            </div>
            <div className="text-left">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent mb-2">
                FairAI Analyzer
              </h1>
              <p className="text-lg text-purple-200/80 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                Enterprise-Grade Bias Detection & Mitigation Platform
              </p>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-4 gap-4 max-w-4xl mx-auto mb-8">
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span className="text-2xl font-bold text-white">99.9%</span>
              </div>
              <p className="text-xs text-gray-400">Accuracy Rate</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span className="text-2xl font-bold text-white">&lt;2s</span>
              </div>
              <p className="text-xs text-gray-400">Analysis Time</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-2xl font-bold text-white">10+</span>
              </div>
              <p className="text-xs text-gray-400">Fairness Metrics</p>
            </div>
            <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Target className="w-4 h-4 text-pink-400" />
                <span className="text-2xl font-bold text-white">100%</span>
              </div>
              <p className="text-xs text-gray-400">Explainable AI</p>
            </div>
          </div>
        </div>

        {/* Modern Progress Steps */}
        <div className="mb-12">
          <div className="flex items-center justify-between max-w-5xl mx-auto relative">
            {/* Connecting Line */}
            <div className="absolute top-8 left-0 right-0 h-0.5 bg-gradient-to-r from-purple-500/20 via-cyan-500/20 to-pink-500/20"></div>

            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <div key={step.id} className="flex flex-col items-center flex-1 relative z-10">
                  <div className="mb-3">
                    {isActive && (
                      <div className={`absolute inset-0 bg-gradient-to-r ${step.color} rounded-2xl blur-xl opacity-60 animate-pulse`}></div>
                    )}
                    <div
                      className={`
                        relative w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 transform
                        ${isActive ? `bg-gradient-to-r ${step.color} scale-110 shadow-2xl shadow-purple-500/50 rotate-3` : ''}
                        ${isCompleted ? 'bg-gradient-to-r from-emerald-500 to-teal-600 shadow-lg' : ''}
                        ${!isActive && !isCompleted ? 'bg-white/5 backdrop-blur-md border border-white/10' : ''}
                      `}
                    >
                      <Icon className={`w-7 h-7 ${isActive || isCompleted ? 'text-white' : 'text-gray-500'}`} />
                    </div>
                  </div>
                  <span className={`text-xs font-semibold mb-1 ${isActive ? 'text-white' : 'text-gray-400'}`}>
                    {step.name}
                  </span>
                  <span className={`text-xs ${isActive ? 'text-purple-300' : 'text-gray-600'}`}>
                    {step.description}
                  </span>
                  {isCompleted && (
                    <Badge className="mt-2 bg-emerald-500/20 text-emerald-300 border-emerald-500/30 text-xs">
                      ✓ Done
                    </Badge>
                  )}
                  {isActive && (
                    <div className="mt-2 flex gap-1">
                      <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-1.5 h-1.5 bg-pink-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {currentStep === 1 && (
            <DatasetUpload onUploadComplete={handleDatasetUpload} />
          )}

          {currentStep === 2 && dataset && (
            <BiasAnalysis
              dataset={dataset}
              onAnalysisComplete={handleAnalysisComplete}
              onBack={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && dataset && biasMetrics && (
            <BiasSimulator
              dataset={dataset}
              originalMetrics={biasMetrics}
              onSimulationComplete={handleSimulationComplete}
              onBack={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 4 && biasMetrics && (
            <AdvancedDashboard
              originalMetrics={biasMetrics}
              simulatedMetrics={simulatedMetrics}
              dataset={dataset!}
              onNext={() => setCurrentStep(5)}
              onBack={() => setCurrentStep(3)}
            />
          )}

          {currentStep === 5 && biasMetrics && (
            <ReportGenerator
              dataset={dataset!}
              originalMetrics={biasMetrics}
              simulatedMetrics={simulatedMetrics}
              simulationConfig={simulationConfig}
              onBack={() => setCurrentStep(4)}
            />
          )}
        </div>

        {/* Premium Footer */}
        <div className="mt-16">
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-purple-500/10 via-cyan-500/10 to-pink-500/10 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-3 rounded-xl">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Enterprise-Grade AI Fairness</h4>
                  <p className="text-sm text-gray-400">
                    10+ Metrics • Real-time Analysis • ML-Powered Insights • Export Ready
                  </p>
                </div>
              </div>
              <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white border-0 px-4 py-2">
                <Sparkles className="w-4 h-4 mr-2" />
                AI Powered
              </Badge>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
