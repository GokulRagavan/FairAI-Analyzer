import { ArrowLeft, ArrowRight, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { DatasetType, BiasMetrics } from '../App';
import FairnessGauge from './FairnessGauge';
import BiasExplainerChat from './BiasExplainerChat';

type DashboardProps = {
  originalMetrics: BiasMetrics;
  simulatedMetrics: BiasMetrics | null;
  dataset: DatasetType;
  onNext: () => void;
  onBack: () => void;
};

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

export default function Dashboard({
  originalMetrics,
  simulatedMetrics,
  dataset,
  onNext,
  onBack,
}: DashboardProps) {
  const metricsToShow = simulatedMetrics || originalMetrics;
  const hasComparison = !!simulatedMetrics;

  const getComparisonData = () => {
    if (!hasComparison) return [];

    return [
      {
        metric: 'Statistical Parity',
        original: (1 - originalMetrics.statisticalParity) * 100,
        simulated: (1 - simulatedMetrics.statisticalParity) * 100,
      },
      {
        metric: 'Disparate Impact',
        original: originalMetrics.disparateImpact * 100,
        simulated: simulatedMetrics.disparateImpact * 100,
      },
      {
        metric: 'Equal Opportunity',
        original: (1 - originalMetrics.equalOpportunity) * 100,
        simulated: (1 - simulatedMetrics.equalOpportunity) * 100,
      },
    ];
  };

  const getFeatureImportanceData = () => {
    return metricsToShow.topBiasedFeatures.map(f => ({
      feature: f.feature,
      importance: Math.round(f.importance * 100),
    }));
  };

  const getGroupDistributionData = () => {
    return metricsToShow.groupDistribution.map(g => ({
      name: g.group,
      Positive: g.positive,
      Negative: g.negative,
    }));
  };

  const getPieData = () => {
    return metricsToShow.groupDistribution.map(g => ({
      name: g.group,
      value: g.positive + g.negative,
    }));
  };

  return (
    <>
      <BiasExplainerChat metrics={metricsToShow} />
      <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header Actions */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Simulator
        </Button>
        <Button
          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          onClick={onNext}
        >
          Generate Report
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Fairness Score Gauge */}
      <Card className="shadow-lg border-2">
        <CardHeader>
          <CardTitle className="text-center">Fairness Score</CardTitle>
          <CardDescription className="text-center">
            Overall bias assessment (0-100 scale)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <FairnessGauge score={metricsToShow.fairnessScore} />
          <div className="text-center mt-6">
            <Badge
              variant={metricsToShow.severity === 'Low' ? 'default' : 'destructive'}
              className="text-lg px-6 py-2"
            >
              {metricsToShow.severity} Bias Level
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      {metricsToShow.alerts.length > 0 && (
        <div className="space-y-2">
          {metricsToShow.alerts.map((alert, index) => (
            <Alert
              key={index}
              className={
                alert.includes('improve') || alert.includes('Fair')
                  ? 'bg-green-50 border-green-200'
                  : 'bg-yellow-50 border-yellow-200'
              }
            >
              {alert.includes('improve') || alert.includes('Fair') ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
              )}
              <AlertDescription
                className={
                  alert.includes('improve') || alert.includes('Fair')
                    ? 'text-green-800'
                    : 'text-yellow-800'
                }
              >
                {alert}
              </AlertDescription>
            </Alert>
          ))}
        </div>
      )}

      {/* Comparison Chart */}
      {hasComparison && (
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Before vs After Comparison</CardTitle>
            <CardDescription>Impact of simulation changes on fairness metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getComparisonData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="metric" />
                <YAxis label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="original" fill="#3b82f6" name="Original" />
                <Bar dataKey="simulated" fill="#10b981" name="Simulated" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Statistical Parity</CardTitle>
            <CardDescription>Difference in positive outcome rates</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {(metricsToShow.statisticalParity * 100).toFixed(1)}%
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {metricsToShow.statisticalParity < 0.1 ? 'Excellent' : metricsToShow.statisticalParity < 0.2 ? 'Good' : 'Needs Improvement'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Disparate Impact</CardTitle>
            <CardDescription>Ratio of group outcome rates</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {metricsToShow.disparateImpact.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {metricsToShow.disparateImpact >= 0.8 ? 'Acceptable' : 'Below Threshold'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Equal Opportunity</CardTitle>
            <CardDescription>Fairness in true positive rates</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {(metricsToShow.equalOpportunity * 100).toFixed(1)}%
            </p>
            <p className="text-sm text-gray-500 mt-2">
              {metricsToShow.equalOpportunity < 0.1 ? 'Good' : 'Moderate'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Feature Importance */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Top Biased Features</CardTitle>
            <CardDescription>Features contributing most to bias</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getFeatureImportanceData()} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" label={{ value: 'Importance (%)', position: 'insideBottom', offset: -5 }} />
                <YAxis dataKey="feature" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="importance" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Group Distribution */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Group Outcome Distribution</CardTitle>
            <CardDescription>Positive vs negative outcomes by group</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getGroupDistributionData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Positive" stackId="a" fill="#10b981" />
                <Bar dataKey="Negative" stackId="a" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Dataset Distribution Pie */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Dataset Distribution</CardTitle>
          <CardDescription>Sample count by protected group</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={getPieData()}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {getPieData().map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="shadow-lg border-2 border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Smart Recommendations
          </CardTitle>
          <CardDescription>Actionable steps to improve fairness</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {metricsToShow.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
    </>
  );
}
