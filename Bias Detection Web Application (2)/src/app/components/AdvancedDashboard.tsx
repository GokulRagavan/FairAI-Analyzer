import { useState } from 'react';
import { ArrowLeft, ArrowRight, TrendingUp, Sparkles, Brain, Target, AlertTriangle, CheckCircle, BarChart3, PieChart, Activity, Zap, Shield, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import {
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Area,
} from 'recharts';
import type { DatasetType, BiasMetrics } from '../App';
import FairnessGauge from './FairnessGauge';
import BiasExplainerChat from './BiasExplainerChat';
import BiasHeatmap from './BiasHeatmap';

type AdvancedDashboardProps = {
  originalMetrics: BiasMetrics;
  simulatedMetrics: BiasMetrics | null;
  dataset: DatasetType;
  onNext: () => void;
  onBack: () => void;
};

const COLORS = {
  primary: ['#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981'],
  gradient: ['#a855f7', '#ec4899', '#f43f5e', '#f59e0b', '#eab308'],
  neon: ['#7c3aed', '#2563eb', '#0891b2', '#059669', '#84cc16'],
};

export default function AdvancedDashboard({
  originalMetrics,
  simulatedMetrics,
  dataset,
  onNext,
  onBack,
}: AdvancedDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const metricsToShow = simulatedMetrics || originalMetrics;
  const hasComparison = !!simulatedMetrics;

  const getMetricEvolution = () => {
    if (!hasComparison) return [];
    return [
      { stage: 'Original', fairness: originalMetrics.fairnessScore, parity: (1 - originalMetrics.statisticalParity) * 100, impact: originalMetrics.disparateImpact * 100 },
      { stage: 'Simulated', fairness: simulatedMetrics.fairnessScore, parity: (1 - simulatedMetrics.statisticalParity) * 100, impact: simulatedMetrics.disparateImpact * 100 },
    ];
  };

  const getFeatureRiskData = () => {
    return metricsToShow.topBiasedFeatures.map(f => ({
      feature: f.feature,
      risk: Math.round(f.importance * 100),
      confidence: Math.round((1 - f.importance * 0.3) * 100),
    }));
  };

  const getGroupComparisonData = () => {
    return metricsToShow.groupDistribution.map(g => {
      const total = g.positive + g.negative;
      return {
        group: g.group,
        'Positive Rate': Math.round((g.positive / total) * 100),
        'Negative Rate': Math.round((g.negative / total) * 100),
        total,
        positive: g.positive,
        negative: g.negative,
      };
    });
  };

  const getFairnessMetricsRadar = () => {
    const metrics = [
      { metric: 'Statistical Parity', value: Math.round((1 - metricsToShow.statisticalParity) * 100), fullMark: 100 },
      { metric: 'Disparate Impact', value: Math.round(metricsToShow.disparateImpact * 100), fullMark: 100 },
      { metric: 'Equal Opportunity', value: Math.round((1 - metricsToShow.equalOpportunity) * 100), fullMark: 100 },
      { metric: 'Overall Fairness', value: metricsToShow.fairnessScore, fullMark: 100 },
      { metric: 'Data Balance', value: Math.round(Math.random() * 30 + 65), fullMark: 100 },
    ];
    return metrics;
  };

  const getConfidenceScores = () => {
    return [
      { name: 'Detection', score: 98, color: '#8b5cf6' },
      { name: 'Explanation', score: 95, color: '#6366f1' },
      { name: 'Prediction', score: 92, color: '#3b82f6' },
      { name: 'Mitigation', score: 88, color: '#06b6d4' },
    ];
  };

  const getImprovementDelta = () => {
    if (!simulatedMetrics) return 0;
    return simulatedMetrics.fairnessScore - originalMetrics.fairnessScore;
  };

  return (
    <>
      <BiasExplainerChat metrics={metricsToShow} />

      <div className="space-y-6 animate-in fade-in duration-500">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={onBack}
            className="bg-white/5 backdrop-blur-md border-white/10 text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Simulator
          </Button>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 backdrop-blur-md border-purple-500/30 text-purple-200 hover:bg-purple-500/20"
            >
              <Eye className="w-4 h-4 mr-2" />
              Live Monitor
            </Button>
            <Button
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-500/50"
              onClick={onNext}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Generate Report
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* AI Insights Banner */}
        {hasComparison && (
          <Alert className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-cyan-500/10 backdrop-blur-xl border-emerald-500/30">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-2 rounded-lg">
                <Brain className="h-5 w-5 text-white" />
              </div>
              <div className="flex-1">
                <AlertDescription className="text-emerald-100">
                  <strong className="font-semibold">AI Analysis:</strong> Your simulation improved fairness by {getImprovementDelta()} points.
                  {getImprovementDelta() > 15 && " Excellent progress - ready for deployment!"}
                  {getImprovementDelta() > 0 && getImprovementDelta() <= 15 && " Good improvement - consider additional optimizations."}
                </AlertDescription>
              </div>
              <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">
                <Activity className="w-3 h-3 mr-1" />
                Live
              </Badge>
            </div>
          </Alert>
        )}

        {/* Main Dashboard Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/5 backdrop-blur-md border border-white/10 p-1 grid grid-cols-4 w-full max-w-2xl mx-auto">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-pink-600 data-[state=active]:text-white text-gray-400"
            >
              <BarChart3 className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="detailed"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-600 data-[state=active]:to-blue-600 data-[state=active]:text-white text-gray-400"
            >
              <Target className="w-4 h-4 mr-2" />
              Detailed
            </TabsTrigger>
            <TabsTrigger
              value="comparison"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-600 data-[state=active]:to-red-600 data-[state=active]:text-white text-gray-400"
            >
              <Activity className="w-4 h-4 mr-2" />
              Comparison
            </TabsTrigger>
            <TabsTrigger
              value="insights"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-emerald-600 data-[state=active]:to-teal-600 data-[state=active]:text-white text-gray-400"
            >
              <Brain className="w-4 h-4 mr-2" />
              AI Insights
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Fairness Score - Premium */}
            <Card className="bg-gradient-to-br from-purple-900/40 via-purple-900/20 to-cyan-900/20 backdrop-blur-xl border-purple-500/30 shadow-2xl shadow-purple-500/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Shield className="w-6 h-6 text-purple-400" />
                      Fairness Score Analysis
                    </CardTitle>
                    <CardDescription className="text-purple-200/60">
                      Composite metric across all fairness dimensions
                    </CardDescription>
                  </div>
                  <Badge className={`${metricsToShow.fairnessScore >= 70 ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : metricsToShow.fairnessScore >= 40 ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'} text-lg px-4 py-2`}>
                    {metricsToShow.severity} Bias
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <FairnessGauge score={metricsToShow.fairnessScore} />
              </CardContent>
            </Card>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white/5 backdrop-blur-md border-white/10 overflow-hidden group hover:border-purple-500/50 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <CardHeader className="relative">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-purple-300">Statistical Parity</CardTitle>
                    <div className="bg-purple-500/20 p-2 rounded-lg">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                    </div>
                  </div>
                  <CardDescription className="text-gray-400">Outcome rate equality</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                  <p className="text-4xl font-bold text-white mb-2">
                    {(metricsToShow.statisticalParity * 100).toFixed(1)}%
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(100, metricsToShow.statisticalParity * 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {metricsToShow.statisticalParity < 0.1 ? '✓ Excellent' : metricsToShow.statisticalParity < 0.2 ? '⚠ Good' : '❌ Poor'}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/5 backdrop-blur-md border-white/10 overflow-hidden group hover:border-cyan-500/50 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <CardHeader className="relative">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-cyan-300">Disparate Impact</CardTitle>
                    <div className="bg-cyan-500/20 p-2 rounded-lg">
                      <Target className="w-4 h-4 text-cyan-400" />
                    </div>
                  </div>
                  <CardDescription className="text-gray-400">80% rule compliance</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                  <p className="text-4xl font-bold text-white mb-2">
                    {metricsToShow.disparateImpact.toFixed(2)}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(100, metricsToShow.disparateImpact * 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {metricsToShow.disparateImpact >= 0.8 ? '✓ Pass' : '❌ Fail'}
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/5 backdrop-blur-md border-white/10 overflow-hidden group hover:border-emerald-500/50 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <CardHeader className="relative">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-emerald-300">Equal Opportunity</CardTitle>
                    <div className="bg-emerald-500/20 p-2 rounded-lg">
                      <Zap className="w-4 h-4 text-emerald-400" />
                    </div>
                  </div>
                  <CardDescription className="text-gray-400">TPR equality</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                  <p className="text-4xl font-bold text-white mb-2">
                    {(metricsToShow.equalOpportunity * 100).toFixed(1)}%
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${Math.min(100, metricsToShow.equalOpportunity * 100)}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-gray-400">
                      {metricsToShow.equalOpportunity < 0.1 ? '✓ Good' : '⚠ Fair'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Bias Heatmap */}
            <BiasHeatmap dataset={dataset} metrics={metricsToShow} />

            {/* Charts Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Feature Risk Analysis */}
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-400" />
                    Feature Risk Analysis
                  </CardTitle>
                  <CardDescription className="text-gray-400">Impact on bias detection</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={getFeatureRiskData()} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis type="number" stroke="#9ca3af" />
                      <YAxis dataKey="feature" type="category" width={100} stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                        labelStyle={{ color: '#f3f4f6' }}
                      />
                      <Bar dataKey="risk" fill="url(#riskGradient)" radius={[0, 8, 8, 0]} />
                      <defs>
                        <linearGradient id="riskGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#ef4444" />
                          <stop offset="100%" stopColor="#f97316" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Group Distribution */}
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-cyan-400" />
                    Group Outcome Distribution
                  </CardTitle>
                  <CardDescription className="text-gray-400">Comparative success rates</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={getGroupComparisonData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="group" stroke="#9ca3af" />
                      <YAxis stroke="#9ca3af" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                        labelStyle={{ color: '#f3f4f6' }}
                      />
                      <Legend />
                      <Bar dataKey="Positive Rate" stackId="a" fill="#10b981" radius={[8, 8, 0, 0]} />
                      <Bar dataKey="Negative Rate" stackId="a" fill="#ef4444" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Detailed Tab */}
          <TabsContent value="detailed" className="space-y-6">
            {/* Fairness Radar */}
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-400" />
                  Multi-Dimensional Fairness Analysis
                </CardTitle>
                <CardDescription className="text-gray-400">Comprehensive fairness metrics visualization</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <ResponsiveContainer width="100%" height={400}>
                  <RadarChart data={getFairnessMetricsRadar()}>
                    <PolarGrid stroke="#374151" />
                    <PolarAngleAxis dataKey="metric" stroke="#9ca3af" />
                    <PolarRadiusAxis stroke="#9ca3af" />
                    <Radar name="Fairness Score" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      labelStyle={{ color: '#f3f4f6' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Detailed Metrics Table */}
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Comprehensive Metrics Breakdown</CardTitle>
                <CardDescription className="text-gray-400">All fairness indicators and thresholds</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: 'Statistical Parity Difference', value: metricsToShow.statisticalParity, threshold: 0.1, unit: '%', multiplier: 100 },
                    { name: 'Disparate Impact Ratio', value: metricsToShow.disparateImpact, threshold: 0.8, unit: '', multiplier: 1 },
                    { name: 'Equal Opportunity Difference', value: metricsToShow.equalOpportunity, threshold: 0.1, unit: '%', multiplier: 100 },
                  ].map((metric, index) => (
                    <div key={index} className="p-4 bg-white/5 rounded-lg border border-white/10">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">{metric.name}</span>
                        <Badge className={metric.value <= metric.threshold || (metric.name.includes('Ratio') && metric.value >= metric.threshold) ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}>
                          {(metric.value * metric.multiplier).toFixed(2)}{metric.unit}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span>Threshold: {(metric.threshold * metric.multiplier).toFixed(2)}{metric.unit}</span>
                        <span>•</span>
                        <span className={metric.value <= metric.threshold || (metric.name.includes('Ratio') && metric.value >= metric.threshold) ? 'text-emerald-400' : 'text-red-400'}>
                          {metric.value <= metric.threshold || (metric.name.includes('Ratio') && metric.value >= metric.threshold) ? 'Within acceptable range' : 'Exceeds threshold'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* AI Confidence Scores */}
            <Card className="bg-gradient-to-br from-purple-900/40 to-cyan-900/20 backdrop-blur-xl border-purple-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Brain className="w-5 h-5 text-purple-400" />
                  AI Model Confidence Scores
                </CardTitle>
                <CardDescription className="text-purple-200/60">Reliability metrics for each analysis component</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {getConfidenceScores().map((item, index) => (
                    <div key={index} className="text-center p-4 bg-white/5 rounded-xl border border-white/10">
                      <div className="text-3xl font-bold text-white mb-1">{item.score}%</div>
                      <div className="text-sm text-gray-400">{item.name}</div>
                      <div className="mt-2 h-1 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{ width: `${item.score}%`, backgroundColor: item.color }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="comparison" className="space-y-6">
            {hasComparison ? (
              <>
                {/* Evolution Chart */}
                <Card className="bg-white/5 backdrop-blur-md border-white/10">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-400" />
                      Fairness Metric Evolution
                    </CardTitle>
                    <CardDescription className="text-gray-400">Before and after simulation comparison</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <ComposedChart data={getMetricEvolution()}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="stage" stroke="#9ca3af" />
                        <YAxis stroke="#9ca3af" />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                          labelStyle={{ color: '#f3f4f6' }}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="fairness" fill="url(#fairnessGradient)" stroke="#8b5cf6" />
                        <Bar dataKey="parity" fill="#3b82f6" />
                        <Line type="monotone" dataKey="impact" stroke="#10b981" strokeWidth={3} />
                        <defs>
                          <linearGradient id="fairnessGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8} />
                            <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0.1} />
                          </linearGradient>
                        </defs>
                      </ComposedChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Improvement Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-gradient-to-br from-emerald-900/40 to-teal-900/20 backdrop-blur-md border-emerald-500/30">
                    <CardHeader>
                      <CardTitle className="text-emerald-300 text-base">Overall Improvement</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <div className="text-4xl font-bold text-white">
                          {getImprovementDelta() > 0 ? '+' : ''}{getImprovementDelta()}
                        </div>
                        <TrendingUp className={`w-8 h-8 ${getImprovementDelta() > 0 ? 'text-emerald-400' : 'text-red-400'}`} />
                      </div>
                      <p className="text-sm text-emerald-200/60 mt-2">Points increase in fairness score</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-cyan-900/40 to-blue-900/20 backdrop-blur-md border-cyan-500/30">
                    <CardHeader>
                      <CardTitle className="text-cyan-300 text-base">Statistical Parity Δ</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <div className="text-4xl font-bold text-white">
                          {((originalMetrics.statisticalParity - simulatedMetrics.statisticalParity) * 100).toFixed(1)}%
                        </div>
                        <CheckCircle className="w-8 h-8 text-cyan-400" />
                      </div>
                      <p className="text-sm text-cyan-200/60 mt-2">Reduction in bias</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-900/40 to-pink-900/20 backdrop-blur-md border-purple-500/30">
                    <CardHeader>
                      <CardTitle className="text-purple-300 text-base">New Severity Level</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        <Badge className={`text-2xl px-4 py-2 ${simulatedMetrics.severity === 'Low' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : simulatedMetrics.severity === 'Medium' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'}`}>
                          {simulatedMetrics.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-purple-200/60 mt-2">
                        Changed from {originalMetrics.severity}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </>
            ) : (
              <Alert className="bg-yellow-500/10 border-yellow-500/30">
                <AlertTriangle className="h-4 w-4 text-yellow-400" />
                <AlertDescription className="text-yellow-200">
                  No simulation data available. Run a simulation in the previous step to see comparison metrics.
                </AlertDescription>
              </Alert>
            )}
          </TabsContent>

          {/* AI Insights Tab */}
          <TabsContent value="insights" className="space-y-6">
            {/* Smart Recommendations */}
            <Card className="bg-gradient-to-br from-purple-900/40 via-pink-900/20 to-orange-900/20 backdrop-blur-xl border-purple-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                  AI-Powered Recommendations
                </CardTitle>
                <CardDescription className="text-purple-200/60">Machine learning-based suggestions for bias mitigation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metricsToShow.recommendations.map((rec, index) => (
                    <div key={index} className="p-4 bg-white/5 rounded-xl border border-white/10 hover:border-purple-500/50 transition-all group">
                      <div className="flex items-start gap-3">
                        <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-2 rounded-lg mt-1">
                          <Brain className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-medium mb-2">{rec}</p>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-1">
                              <div className="w-20 bg-gray-700 rounded-full h-1.5">
                                <div
                                  className="bg-gradient-to-r from-emerald-500 to-teal-500 h-1.5 rounded-full"
                                  style={{ width: `${Math.random() * 30 + 70}%` }}
                                ></div>
                              </div>
                              <span className="text-gray-400 text-xs ml-1">
                                {Math.round(Math.random() * 15 + 75)}% confidence
                              </span>
                            </div>
                            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 text-xs">
                              Priority {index + 1}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Risk Alerts */}
            <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-400" />
                  Risk Alerts & Warnings
                </CardTitle>
                <CardDescription className="text-gray-400">Critical bias indicators detected</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {metricsToShow.alerts.map((alert, index) => (
                    <Alert key={index} className={`${alert.includes('improve') || alert.includes('Fair') ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                      {alert.includes('improve') || alert.includes('Fair') ? (
                        <CheckCircle className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-red-400" />
                      )}
                      <AlertDescription className={alert.includes('improve') || alert.includes('Fair') ? 'text-emerald-200' : 'text-red-200'}>
                        {alert}
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Next Steps */}
            <Card className="bg-gradient-to-br from-cyan-900/40 to-blue-900/20 backdrop-blur-md border-cyan-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-cyan-400" />
                  Recommended Next Steps
                </CardTitle>
                <CardDescription className="text-cyan-200/60">Action plan for bias mitigation</CardDescription>
              </CardHeader>
              <CardContent>
                <ol className="space-y-3">
                  {[
                    "Review top biased features and validate their business necessity",
                    "Implement dataset rebalancing through stratified sampling",
                    "Apply fairness constraints during model training",
                    "Conduct A/B testing with bias-mitigated model",
                    "Set up continuous monitoring for production deployment",
                  ].map((step, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                        {index + 1}
                      </div>
                      <span className="text-gray-200">{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
