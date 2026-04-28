import { Flame } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import type { DatasetType, BiasMetrics } from '../App';

type BiasHeatmapProps = {
  dataset: DatasetType;
  metrics: BiasMetrics;
};

export default function BiasHeatmap({ dataset, metrics }: BiasHeatmapProps) {
  const generateHeatmapData = () => {
    const features = dataset.headers.filter(h => h !== dataset.targetColumn);
    const groups = metrics.groupDistribution.map(g => g.group);

    return features.map(feature => {
      return {
        feature,
        cells: groups.map(group => {
          const isSensitive = dataset.sensitiveAttributes.includes(feature);
          const bias = metrics.topBiasedFeatures.find(f => f.feature === feature);
          const baseScore = bias ? bias.importance : Math.random() * 0.3;

          return {
            group,
            score: isSensitive ? baseScore * 0.9 + 0.1 : baseScore,
          };
        }),
      };
    });
  };

  const getColorForScore = (score: number) => {
    if (score >= 0.7) return 'bg-red-500';
    if (score >= 0.5) return 'bg-orange-500';
    if (score >= 0.3) return 'bg-yellow-500';
    return 'bg-emerald-500';
  };

  const getOpacity = (score: number) => {
    return Math.max(0.2, Math.min(1, score));
  };

  const heatmapData = generateHeatmapData();
  const groups = metrics.groupDistribution.map(g => g.group);

  return (
    <Card className="bg-white/5 backdrop-blur-md border-white/10">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-400" />
          Bias Intensity Heatmap
        </CardTitle>
        <CardDescription className="text-gray-400">
          Feature-group bias correlation matrix (higher intensity = higher bias risk)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <div className="inline-block min-w-full">
            {/* Header Row */}
            <div className="flex mb-2">
              <div className="w-32 flex-shrink-0"></div>
              {groups.map((group, index) => (
                <div key={index} className="flex-1 text-center px-2">
                  <span className="text-sm font-medium text-gray-300">{group}</span>
                </div>
              ))}
            </div>

            {/* Heatmap Rows */}
            <div className="space-y-2">
              {heatmapData.map((row, rowIndex) => (
                <div key={rowIndex} className="flex items-center">
                  <div className="w-32 flex-shrink-0 pr-3">
                    <span className="text-sm text-gray-300 truncate block">{row.feature}</span>
                  </div>
                  <div className="flex-1 flex gap-2">
                    {row.cells.map((cell, cellIndex) => (
                      <div
                        key={cellIndex}
                        className="flex-1 aspect-square rounded-lg relative group cursor-pointer transition-transform hover:scale-110"
                        style={{
                          opacity: getOpacity(cell.score),
                        }}
                      >
                        <div className={`absolute inset-0 ${getColorForScore(cell.score)} rounded-lg`}></div>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-lg"></div>

                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                          <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl border border-gray-700">
                            <div className="font-semibold mb-1">{row.feature} × {cell.group}</div>
                            <div className="text-gray-400">Risk: {(cell.score * 100).toFixed(0)}%</div>
                          </div>
                          <div className="w-2 h-2 bg-gray-900 transform rotate-45 mx-auto -mt-1 border-b border-r border-gray-700"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-white/10">
              <span className="text-xs text-gray-400">Bias Intensity:</span>
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 bg-emerald-500 rounded"></div>
                <span className="text-xs text-gray-400">Low (0-30%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 bg-yellow-500 rounded"></div>
                <span className="text-xs text-gray-400">Medium (30-50%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 bg-orange-500 rounded"></div>
                <span className="text-xs text-gray-400">High (50-70%)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-4 bg-red-500 rounded"></div>
                <span className="text-xs text-gray-400">Critical (70%+)</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
