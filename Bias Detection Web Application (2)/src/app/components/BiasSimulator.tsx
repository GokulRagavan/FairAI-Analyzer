import { useState } from 'react';
import { Sliders, Play, RotateCcw, TrendingUp, TrendingDown, ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';
import { Slider } from './ui/slider';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import type { DatasetType, BiasMetrics } from '../App';

type BiasSimulatorProps = {
  dataset: DatasetType;
  originalMetrics: BiasMetrics;
  onSimulationComplete: (metrics: BiasMetrics, config: any) => void;
  onBack: () => void;
};

export default function BiasSimulator({
  dataset,
  originalMetrics,
  onSimulationComplete,
  onBack,
}: BiasSimulatorProps) {
  const [excludedFeatures, setExcludedFeatures] = useState<string[]>([]);
  const [rebalanceData, setRebalanceData] = useState(false);
  const [decisionThreshold, setDecisionThreshold] = useState(50);
  const [hasSimulated, setHasSimulated] = useState(false);
  const [simulatedMetrics, setSimulatedMetrics] = useState<BiasMetrics | null>(null);

  const toggleFeature = (feature: string) => {
    setExcludedFeatures(prev =>
      prev.includes(feature) ? prev.filter(f => f !== feature) : [...prev, feature]
    );
  };

  const runSimulation = async () => {
    const config = {
      excludedFeatures,
      rebalanceData,
      decisionThreshold,
    };

    try {
      const projectId = "frovstyrzvvkrmvvongb";
      const publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyb3ZzdHlyenZ2a3JtdnZvbmdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNjE5MzgsImV4cCI6MjA5MjkzNzkzOH0.4X2zRIPWD4akEUiBvhpEhZkmzxa8ZGTXYw1yIaDoRjY";

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-52351ae1/simulate-bias`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            data: dataset.data,
            headers: dataset.headers,
            sensitiveAttributes: dataset.sensitiveAttributes,
            targetColumn: dataset.targetColumn,
            config,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Backend returned ${response.status}`);
      }

      const newMetrics = await response.json();

      const alerts: string[] = [];
      if (newMetrics.fairnessScore > originalMetrics.fairnessScore) {
        alerts.push('Fairness improved with these changes');
      }
      if (excludedFeatures.length > 0) {
        alerts.push(`${excludedFeatures.length} features removed from model`);
      }
      if (newMetrics.severity !== originalMetrics.severity) {
        alerts.push(`Bias severity changed from ${originalMetrics.severity} to ${newMetrics.severity}`);
      }

      newMetrics.alerts = alerts;

      setSimulatedMetrics(newMetrics);
      setHasSimulated(true);
      onSimulationComplete(newMetrics, config);
    } catch (error) {
      console.warn('Backend unavailable, using local simulation:', error);
      const newMetrics = applySimulationLocally(config);
      setSimulatedMetrics(newMetrics);
      setHasSimulated(true);
      onSimulationComplete(newMetrics, config);
    }
  };

  const applySimulationLocally = (config: any): BiasMetrics => {
    const adjustmentFactor = calculateAdjustmentFactor(config);

    const newStatisticalParity = Math.max(0, originalMetrics.statisticalParity * (1 - adjustmentFactor));
    const newDisparateImpact = Math.min(1, originalMetrics.disparateImpact + (1 - originalMetrics.disparateImpact) * adjustmentFactor);
    const newEqualOpportunity = Math.max(0, originalMetrics.equalOpportunity * (1 - adjustmentFactor));

    const rawScore = (1 - newStatisticalParity) * newDisparateImpact * (1 - newEqualOpportunity);
    const fairnessScore = Math.round(rawScore * 100);

    let severity: 'Low' | 'Medium' | 'High';
    if (fairnessScore >= 70) severity = 'Low';
    else if (fairnessScore >= 40) severity = 'Medium';
    else severity = 'High';

    const topBiasedFeatures = originalMetrics.topBiasedFeatures
      .filter(f => !config.excludedFeatures.includes(f.feature))
      .map(f => ({
        ...f,
        importance: f.importance * (1 - adjustmentFactor * 0.3),
      }));

    const alerts: string[] = [];
    if (fairnessScore > originalMetrics.fairnessScore) {
      alerts.push('Fairness improved with these changes');
    }
    if (config.excludedFeatures.length > 0) {
      alerts.push(`${config.excludedFeatures.length} features removed from model`);
    }
    if (severity !== originalMetrics.severity) {
      alerts.push(`Bias severity changed from ${originalMetrics.severity} to ${severity}`);
    }

    const recommendations = [];
    if (fairnessScore < 80) {
      recommendations.push('Consider additional fairness constraints');
    }
    if (!config.rebalanceData) {
      recommendations.push('Try enabling dataset rebalancing');
    }
    if (config.excludedFeatures.length === 0) {
      recommendations.push('Exclude high-impact biased features');
    }

    return {
      statisticalParity: newStatisticalParity,
      disparateImpact: newDisparateImpact,
      equalOpportunity: newEqualOpportunity,
      fairnessScore,
      severity,
      topBiasedFeatures,
      groupDistribution: originalMetrics.groupDistribution,
      alerts,
      recommendations,
    };
  };

  const calculateAdjustmentFactor = (config: any) => {
    let improvement = 0;

    if (config.excludedFeatures.some((f: string) => originalMetrics.topBiasedFeatures.find(bf => bf.feature === f))) {
      improvement += 0.25;
    }

    if (config.rebalanceData) {
      improvement += 0.20;
    }

    const thresholdAdjustment = Math.abs(config.decisionThreshold - 50) / 100;
    improvement += thresholdAdjustment * 0.15;

    return Math.min(improvement, 0.6);
  };


  const reset = () => {
    setExcludedFeatures([]);
    setRebalanceData(false);
    setDecisionThreshold(50);
    setHasSimulated(false);
    setSimulatedMetrics(null);
  };

  const getImprovementDelta = () => {
    if (!simulatedMetrics) return 0;
    return simulatedMetrics.fairnessScore - originalMetrics.fairnessScore;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <Card className="shadow-lg border-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Sliders className="w-6 h-6 text-purple-600" />
                What-If Bias Simulator
              </CardTitle>
              <CardDescription>
                Test different scenarios and see real-time fairness impact
              </CardDescription>
            </div>
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Baseline */}
          <Alert className="bg-blue-50 border-blue-200">
            <AlertDescription className="text-blue-800">
              <strong>Current Fairness Score:</strong> {originalMetrics.fairnessScore}/100
              <Badge className="ml-3" variant={originalMetrics.severity === 'Low' ? 'default' : 'destructive'}>
                {originalMetrics.severity} Bias
              </Badge>
            </AlertDescription>
          </Alert>

          {/* Feature Exclusion */}
          <div>
            <Label className="text-base mb-3 block">
              Features to Exclude
              <span className="ml-2 text-sm text-gray-500">(Remove from model)</span>
            </Label>
            <div className="grid grid-cols-2 gap-3 p-4 bg-gray-50 rounded-lg">
              {dataset.headers
                .filter(h => h !== dataset.targetColumn)
                .map(feature => {
                  const isHighRisk = originalMetrics.topBiasedFeatures
                    .slice(0, 2)
                    .find(f => f.feature === feature);

                  return (
                    <div
                      key={feature}
                      className={`flex items-center space-x-2 p-2 rounded ${
                        isHighRisk ? 'bg-red-50 border border-red-200' : ''
                      }`}
                    >
                      <Checkbox
                        id={feature}
                        checked={excludedFeatures.includes(feature)}
                        onCheckedChange={() => toggleFeature(feature)}
                      />
                      <label htmlFor={feature} className="text-sm cursor-pointer flex-1">
                        {feature}
                        {isHighRisk && (
                          <Badge variant="destructive" className="ml-2 text-xs">
                            High Impact
                          </Badge>
                        )}
                      </label>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Rebalancing Option */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <Label htmlFor="rebalance" className="text-base cursor-pointer">
                Enable Dataset Rebalancing
              </Label>
              <p className="text-sm text-gray-500 mt-1">
                Apply oversampling/undersampling to balance group representation
              </p>
            </div>
            <Checkbox
              id="rebalance"
              checked={rebalanceData}
              onCheckedChange={(checked) => setRebalanceData(checked as boolean)}
            />
          </div>

          {/* Decision Threshold */}
          <div>
            <Label className="text-base mb-3 block">
              Decision Threshold: {decisionThreshold}%
            </Label>
            <div className="px-2">
              <Slider
                value={[decisionThreshold]}
                onValueChange={(value) => setDecisionThreshold(value[0])}
                min={0}
                max={100}
                step={5}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>More Restrictive</span>
                <span>Balanced</span>
                <span>More Lenient</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              size="lg"
              onClick={runSimulation}
            >
              <Play className="w-4 h-4 mr-2" />
              Run Simulation
            </Button>
            <Button variant="outline" size="lg" onClick={reset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Results */}
          {hasSimulated && simulatedMetrics && (
            <div className="space-y-4 pt-4 border-t animate-in slide-in-from-top duration-500">
              <h3 className="font-semibold text-lg">Simulation Results</h3>

              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-gray-600">Original Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold">{originalMetrics.fairnessScore}</p>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm text-gray-600">Simulated Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-3xl font-bold flex items-center gap-2">
                      {simulatedMetrics.fairnessScore}
                      {getImprovementDelta() > 0 ? (
                        <TrendingUp className="w-6 h-6 text-green-600" />
                      ) : getImprovementDelta() < 0 ? (
                        <TrendingDown className="w-6 h-6 text-red-600" />
                      ) : null}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {getImprovementDelta() > 0 ? '+' : ''}
                      {getImprovementDelta()} points
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Alert className={getImprovementDelta() > 0 ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}>
                <AlertDescription className={getImprovementDelta() > 0 ? 'text-green-800' : 'text-yellow-800'}>
                  {getImprovementDelta() > 0
                    ? '✓ Configuration improves fairness! Consider applying these changes.'
                    : getImprovementDelta() < 0
                    ? '⚠ This configuration reduces fairness. Try different settings.'
                    : 'No significant change detected.'}
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
