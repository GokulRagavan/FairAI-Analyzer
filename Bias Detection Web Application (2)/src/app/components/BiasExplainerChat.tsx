import { useState } from 'react';
import { MessageCircle, Send, X, Bot } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import type { BiasMetrics } from '../App';

type BiasExplainerChatProps = {
  metrics: BiasMetrics;
};

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function BiasExplainerChat({ metrics }: BiasExplainerChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Hi! I'm your AI Fairness Assistant. I can help explain the bias analysis results in simple terms. Your current fairness score is ${metrics.fairnessScore}/100 (${metrics.severity} bias). What would you like to know?`,
    },
  ]);
  const [input, setInput] = useState('');

  const generateResponse = (question: string): string => {
    const lowerQuestion = question.toLowerCase();

    if (lowerQuestion.includes('fairness score') || lowerQuestion.includes('score mean')) {
      return `Your fairness score of ${metrics.fairnessScore}/100 is a combined metric that considers three key factors:

1. **Statistical Parity** (${(metrics.statisticalParity * 100).toFixed(1)}%): How different the positive outcome rates are between groups. Lower is better.

2. **Disparate Impact** (${metrics.disparateImpact.toFixed(2)}): The ratio of positive outcomes between groups. Should be ≥ 0.8. Yours is ${metrics.disparateImpact >= 0.8 ? 'acceptable' : 'below threshold'}.

3. **Equal Opportunity** (${(metrics.equalOpportunity * 100).toFixed(1)}%): Whether all groups have equal chances of positive outcomes.

${metrics.fairnessScore >= 70 ? '✓ Your score is good!' : metrics.fairnessScore >= 40 ? '⚠ There is moderate bias that should be addressed.' : '⚠️ High bias detected - immediate action recommended!'}`;
    }

    if (lowerQuestion.includes('statistical parity')) {
      return `Statistical Parity measures the difference in positive outcome rates between groups. Your value is ${(metrics.statisticalParity * 100).toFixed(1)}%.

For example, if 70% of Group A gets positive outcomes but only 50% of Group B does, the statistical parity difference is 20%.

${metrics.statisticalParity < 0.1 ? '✓ Your difference is very low - excellent!' : metrics.statisticalParity < 0.2 ? '⚠ Moderate difference - consider improvements.' : '⚠️ High difference - this indicates potential discrimination.'}`;
    }

    if (lowerQuestion.includes('disparate impact')) {
      return `Disparate Impact is the ratio of positive outcome rates. It's calculated as: (lowest group rate) / (highest group rate).

The "80% rule" states this ratio should be at least 0.8. Your ratio is ${metrics.disparateImpact.toFixed(2)}.

${metrics.disparateImpact >= 0.8 ? '✓ You meet the 80% rule!' : '⚠️ Below 0.8 - this suggests one group is significantly disadvantaged.'}`;
    }

    if (lowerQuestion.includes('equal opportunity')) {
      return `Equal Opportunity ensures that qualified individuals from all groups have equal chances of positive outcomes.

Your equal opportunity difference is ${(metrics.equalOpportunity * 100).toFixed(1)}%. This means the true positive rates differ by this amount across groups.

${metrics.equalOpportunity < 0.1 ? '✓ Very fair opportunity distribution!' : '⚠ Some groups may face barriers even when qualified.'}`;
    }

    if (lowerQuestion.includes('fix') || lowerQuestion.includes('improve')) {
      return `Here are the top recommendations to improve fairness:

${metrics.recommendations.slice(0, 3).map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

The most important feature to address is "${metrics.topBiasedFeatures[0]?.feature}" which has ${(metrics.topBiasedFeatures[0]?.importance * 100).toFixed(1)}% impact on bias.

Use the Simulator tab to test these changes and see the impact before implementing them!`;
    }

    if (lowerQuestion.includes('biased feature') || lowerQuestion.includes('feature importance')) {
      const topFeature = metrics.topBiasedFeatures[0];
      return `The most biased feature is **${topFeature?.feature}** with ${(topFeature?.importance * 100).toFixed(1)}% importance.

This means this feature has a strong correlation with the outcome and may be driving unfair decisions.

Top 3 biased features:
${metrics.topBiasedFeatures.slice(0, 3).map((f, i) => `${i + 1}. ${f.feature}: ${(f.importance * 100).toFixed(1)}%`).join('\n')}

Consider removing or reducing the weight of these features in your model.`;
    }

    if (lowerQuestion.includes('what') && lowerQuestion.includes('do')) {
      return `Based on your ${metrics.severity} bias severity, here's what you should do:

1. **Immediate**: Review the top biased features and consider if they should be included in the model
2. **Test**: Use the Simulator to try removing biased features and rebalancing the dataset
3. **Compare**: Look at the group distribution charts to see which groups are affected
4. **Implement**: Apply the changes that show improvement in the simulator
5. **Monitor**: Re-run the analysis after changes to verify improvement

The alerts say: ${metrics.alerts.join(', ')}`;
    }

    if (lowerQuestion.includes('group') || lowerQuestion.includes('distribution')) {
      return `Your dataset has the following group distribution:

${metrics.groupDistribution.map(g => `**${g.group}**: ${g.positive} positive, ${g.negative} negative outcomes (${((g.positive / (g.positive + g.negative)) * 100).toFixed(1)}% positive rate)`).join('\n')}

${Math.abs(metrics.groupDistribution[0].positive / (metrics.groupDistribution[0].positive + metrics.groupDistribution[0].negative) - metrics.groupDistribution[1].positive / (metrics.groupDistribution[1].positive + metrics.groupDistribution[1].negative)) > 0.15 ? '⚠️ There is a significant difference in positive outcome rates between groups.' : '✓ The positive outcome rates are relatively balanced.'}`;
    }

    return `I can help explain:
- Fairness score and what it means
- Statistical parity, disparate impact, and equal opportunity
- Which features are most biased
- How to fix the bias
- Your group distribution
- What actions to take next

Try asking: "What does my fairness score mean?" or "How can I fix this?"`;
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    const response = generateResponse(input);
    const assistantMessage: Message = { role: 'assistant', content: response };

    setMessages([...messages, userMessage, assistantMessage]);
    setInput('');
  };

  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          size="lg"
          className="rounded-full w-16 h-16 shadow-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          onClick={() => setIsOpen(true)}
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
        <Badge className="absolute -top-2 -right-2 bg-green-500">AI</Badge>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96">
      <Card className="shadow-2xl border-2">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              AI Fairness Assistant
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 h-96 overflow-y-auto mb-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask about your bias results..."
              className="flex-1"
            />
            <Button
              onClick={handleSend}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>

          <p className="text-xs text-gray-500 mt-2 text-center">
            Powered by rule-based AI explanations
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
