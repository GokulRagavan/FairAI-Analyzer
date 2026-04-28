# Backend Integration Guide

## Current Implementation

The Fairness Auditor platform is now fully integrated with Supabase Edge Functions for real-time bias detection and simulation.

### Architecture

```
Frontend (React + Tailwind)
    ↓
Supabase Edge Functions (Deno + Hono)
    ↓
Bias Detection Algorithms (TypeScript)
    ↓
Supabase KV Storage (optional persistence)
```

### API Endpoints

#### 1. `/make-server-52351ae1/analyze-bias` (POST)

Analyzes a dataset for bias and returns fairness metrics.

**Request Body:**
```json
{
  "data": [["row1col1", "row1col2"], ["row2col1", "row2col2"]],
  "headers": ["Column1", "Column2", "Decision"],
  "sensitiveAttributes": ["Column1"],
  "targetColumn": "Decision"
}
```

**Response:**
```json
{
  "fairnessScore": 65,
  "severity": "Medium",
  "statisticalParity": 0.15,
  "disparateImpact": 0.82,
  "equalOpportunity": 0.18,
  "topBiasedFeatures": [
    { "feature": "Gender", "importance": 0.85 }
  ],
  "groupDistribution": [
    { "group": "Male", "positive": 15, "negative": 5 },
    { "group": "Female", "positive": 8, "negative": 12 }
  ],
  "alerts": ["High risk of discrimination detected"],
  "recommendations": ["Remove or reduce weight of Gender"]
}
```

#### 2. `/make-server-52351ae1/simulate-bias` (POST)

Simulates bias changes based on configuration adjustments.

**Request Body:**
```json
{
  "data": [...],
  "headers": [...],
  "sensitiveAttributes": [...],
  "targetColumn": "...",
  "config": {
    "excludedFeatures": ["Gender"],
    "rebalanceData": true,
    "decisionThreshold": 60
  }
}
```

**Response:** Same as analyze-bias endpoint

### Bias Detection Algorithms

The backend implements:

1. **Statistical Parity Difference**: Measures the difference in positive outcome rates between groups
2. **Disparate Impact**: Ratio of positive outcome rates (should be ≥ 0.8)
3. **Equal Opportunity**: Difference in true positive rates between groups
4. **Feature Importance**: Correlation-based analysis of features with outcomes
5. **Dataset Rebalancing**: Oversampling to balance group representation

### Data Persistence

Analysis results are automatically stored in Supabase KV store with timestamps:
```typescript
await kv.set(`analysis_${Date.now()}`, JSON.stringify(metrics));
```

## Advanced ML Integration (Optional)

### Using Python ML Libraries

While the current implementation uses TypeScript for compatibility with Deno, you can extend this with Python-based ML processing in several ways:

#### Option 1: External Python API

1. Deploy a separate Python FastAPI service (e.g., on Railway, Heroku, or AWS Lambda)
2. Install real ML libraries:
   ```bash
   pip install fairlearn scikit-learn pandas numpy
   ```
3. Call from Supabase Edge Function:
   ```typescript
   const response = await fetch('https://your-python-api.com/analyze', {
     method: 'POST',
     body: JSON.stringify(dataset)
   });
   ```

#### Option 2: Python in Supabase (using Deno's Python bridge)

Deno can execute Python code using `deno_python`:
```typescript
import { python } from "https://deno.land/x/python/mod.ts";

const np = python.import("numpy");
const fairlearn = python.import("fairlearn.metrics");
```

#### Example Python Bias Detection:

```python
from fairlearn.metrics import (
    demographic_parity_difference,
    equalized_odds_difference,
    MetricFrame
)
from sklearn.linear_model import LogisticRegression
import pandas as pd
import numpy as np

def analyze_bias(data, sensitive_attr, target):
    df = pd.DataFrame(data['data'], columns=data['headers'])
    
    X = df.drop(columns=[target])
    y = df[target]
    sensitive = df[sensitive_attr]
    
    # Train model
    model = LogisticRegression()
    model.fit(X, y)
    predictions = model.predict(X)
    
    # Compute fairness metrics
    dpd = demographic_parity_difference(
        y, predictions, sensitive_features=sensitive
    )
    
    eod = equalized_odds_difference(
        y, predictions, sensitive_features=sensitive
    )
    
    # Feature importance
    importance = dict(zip(X.columns, model.coef_[0]))
    
    return {
        "statistical_parity": dpd,
        "equal_opportunity": eod,
        "feature_importance": importance
    }
```

### Adding More Metrics

You can extend the backend to include:

- **Calibration**: How well predicted probabilities match actual outcomes
- **Predictive Parity**: Equal positive predictive value across groups
- **False Positive Rate Parity**: Equal FPR across groups
- **Counterfactual Fairness**: Would the decision change if sensitive attribute changed?

### Performance Optimization

For large datasets:
1. Use streaming JSON parsing
2. Implement pagination in API responses
3. Cache frequently analyzed datasets
4. Use Supabase Postgres for structured storage instead of KV

### Security Considerations

- ✅ CORS is enabled for all origins (adjust for production)
- ✅ API key authentication via Bearer token
- ⚠️ No rate limiting (add for production)
- ⚠️ No input validation limits (add max dataset size)

### Monitoring & Logging

All errors are logged to console:
```typescript
console.log("Error in analyze-bias endpoint:", error);
```

For production, integrate with:
- Sentry for error tracking
- LogRocket for session replay
- Supabase Analytics for usage metrics

## Testing the Backend

### Test with cURL:

```bash
curl -X POST https://frovstyrzvvkrmvvongb.supabase.co/functions/v1/make-server-52351ae1/analyze-bias \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -d '{
    "data": [["Alice", "Female", "Hired"], ["Bob", "Male", "Hired"]],
    "headers": ["Name", "Gender", "Decision"],
    "sensitiveAttributes": ["Gender"],
    "targetColumn": "Decision"
  }'
```

### Test from Browser Console:

```javascript
const { projectId, publicAnonKey } = await import('/utils/supabase/info');

const response = await fetch(
  `https://${projectId}.supabase.co/functions/v1/make-server-52351ae1/analyze-bias`,
  {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`
    },
    body: JSON.stringify({
      data: [["Alice", "Female", "Hired"], ["Bob", "Male", "Not Hired"]],
      headers: ["Name", "Gender", "Decision"],
      sensitiveAttributes: ["Gender"],
      targetColumn: "Decision"
    })
  }
);

const result = await response.json();
console.log(result);
```

## Deployment

The Supabase Edge Function is automatically deployed. To update:

1. Modify `/supabase/functions/server/index.tsx`
2. Click "Deploy" in Figma Make settings
3. Changes are live immediately

## Future Enhancements

- [ ] Add support for multi-class classification
- [ ] Implement causal fairness metrics
- [ ] Add explainability with SHAP values
- [ ] Support for time-series fairness tracking
- [ ] Integration with MLflow for model versioning
- [ ] Add bias mitigation techniques (reweighting, adversarial debiasing)
- [ ] Support for intersectional fairness (multiple sensitive attributes)
- [ ] Real-time monitoring dashboard for production ML models
