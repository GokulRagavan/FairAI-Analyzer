import { useEffect, useState } from 'react';

type FairnessGaugeProps = {
  score: number;
};

export default function FairnessGauge({ score }: FairnessGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score);
    }, 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = (score: number) => {
    if (score >= 70) return '#10b981';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  const getLabel = (score: number) => {
    if (score >= 70) return 'Fair';
    if (score >= 40) return 'Moderate Bias';
    return 'High Bias';
  };

  const radius = 120;
  const strokeWidth = 20;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const maxAngle = 270;
  const startAngle = -225;

  const scoreOffset = circumference - (animatedScore / 100) * (maxAngle / 360) * circumference;

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
    return ['M', start.x, start.y, 'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y].join(' ');
  };

  const backgroundArc = describeArc(radius, radius, normalizedRadius, startAngle, startAngle + maxAngle);
  const scoreArc = describeArc(
    radius,
    radius,
    normalizedRadius,
    startAngle,
    startAngle + (animatedScore / 100) * maxAngle
  );

  return (
    <div className="flex flex-col items-center">
      <svg height={radius * 2} width={radius * 2} className="transform -rotate-[135deg]">
        <path
          d={backgroundArc}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        <path
          d={scoreArc}
          fill="none"
          stroke={getColor(animatedScore)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      <div className="absolute mt-16 text-center">
        <div className="text-6xl font-bold" style={{ color: getColor(animatedScore) }}>
          {animatedScore}
        </div>
        <div className="text-lg text-gray-500 mt-2">{getLabel(animatedScore)}</div>
      </div>

      <div className="flex justify-between w-full max-w-xs mt-4 text-sm">
        <div className="text-center">
          <div className="w-4 h-4 bg-red-500 rounded-full mx-auto mb-1"></div>
          <span className="text-gray-600">0-39</span>
        </div>
        <div className="text-center">
          <div className="w-4 h-4 bg-yellow-500 rounded-full mx-auto mb-1"></div>
          <span className="text-gray-600">40-69</span>
        </div>
        <div className="text-center">
          <div className="w-4 h-4 bg-green-500 rounded-full mx-auto mb-1"></div>
          <span className="text-gray-600">70-100</span>
        </div>
      </div>
    </div>
  );
}
