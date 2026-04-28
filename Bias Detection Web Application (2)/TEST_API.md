# API Testing Guide

## Quick Test

### 1. Test the Health Endpoint

```bash
curl https://frovstyrzvvkrmvvongb.supabase.co/functions/v1/make-server-52351ae1/health
```

Expected response:
```json
{"status":"ok"}
```

### 2. Test Bias Analysis

```bash
curl -X POST https://frovstyrzvvkrmvvongb.supabase.co/functions/v1/make-server-52351ae1/analyze-bias \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyb3ZzdHlyenZ2a3JtdnZvbmdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNjE5MzgsImV4cCI6MjA5MjkzNzkzOH0.4X2zRIPWD4akEUiBvhpEhZkmzxa8ZGTXYw1yIaDoRjY" \
  -d '{
    "data": [
      ["Alice", "Female", "Hired"],
      ["Bob", "Male", "Hired"],
      ["Carol", "Female", "Not Hired"],
      ["David", "Male", "Hired"],
      ["Eve", "Female", "Not Hired"]
    ],
    "headers": ["Name", "Gender", "Decision"],
    "sensitiveAttributes": ["Gender"],
    "targetColumn": "Decision"
  }'
```

### 3. Test from Browser Console

Open the app in your browser and run:

```javascript
// Test analyze-bias endpoint
const testAnalysis = async () => {
  const response = await fetch(
    'https://frovstyrzvvkrmvvongb.supabase.co/functions/v1/make-server-52351ae1/analyze-bias',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyb3ZzdHlyenZ2a3JtdnZvbmdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNjE5MzgsImV4cCI6MjA5MjkzNzkzOH0.4X2zRIPWD4akEUiBvhpEhZkmzxa8ZGTXYw1yIaDoRjY'
      },
      body: JSON.stringify({
        data: [
          ["Alice", "Female", "Hired"],
          ["Bob", "Male", "Hired"],
          ["Carol", "Female", "Not Hired"],
          ["David", "Male", "Hired"],
          ["Eve", "Female", "Not Hired"]
        ],
        headers: ["Name", "Gender", "Decision"],
        sensitiveAttributes: ["Gender"],
        targetColumn: "Decision"
      })
    }
  );
  
  const result = await response.json();
  console.log('Analysis Result:', result);
  return result;
};

testAnalysis();
```

### 4. Test Simulation Endpoint

```javascript
const testSimulation = async () => {
  const response = await fetch(
    'https://frovstyrzvvkrmvvongb.supabase.co/functions/v1/make-server-52351ae1/simulate-bias',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyb3ZzdHlyenZ2a3JtdnZvbmdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzczNjE5MzgsImV4cCI6MjA5MjkzNzkzOH0.4X2zRIPWD4akEUiBvhpEhZkmzxa8ZGTXYw1yIaDoRjY'
      },
      body: JSON.stringify({
        data: [
          ["Alice", "Female", "Hired"],
          ["Bob", "Male", "Hired"],
          ["Carol", "Female", "Not Hired"],
          ["David", "Male", "Hired"],
          ["Eve", "Female", "Not Hired"]
        ],
        headers: ["Name", "Gender", "Decision"],
        sensitiveAttributes: ["Gender"],
        targetColumn: "Decision",
        config: {
          excludedFeatures: [],
          rebalanceData: true,
          decisionThreshold: 50
        }
      })
    }
  );
  
  const result = await response.json();
  console.log('Simulation Result:', result);
  return result;
};

testSimulation();
```

## Expected Metrics

For the gender-biased hiring example above, you should see:

- **Statistical Parity**: ~0.4 (40% difference between male and female hiring rates)
- **Disparate Impact**: ~0.33 (only 33% as many females hired)
- **Fairness Score**: ~20-40 (High bias)
- **Severity**: High
- **Top Biased Feature**: Gender

## Troubleshooting

### Error: "Missing required fields"
- Check that all fields are present: data, headers, sensitiveAttributes, targetColumn

### Error: "Target column or sensitive attribute not found"
- Verify column names match exactly (case-sensitive)

### Error: "Need at least 2 groups for bias analysis"
- Ensure your sensitive attribute has at least 2 distinct values

### No response / Timeout
- Check that the Supabase Edge Function is deployed
- Verify the project ID and anon key in utils/supabase/info.tsx

## Integration Verification

To verify the frontend is properly connected:

1. Open the app
2. Select "Hiring Dataset" sample
3. Click "Continue to Analysis"
4. Check browser console for network requests to Supabase
5. Verify analysis completes and shows metrics
6. Try the simulator and check for API calls
7. Open AI chatbot and ask questions

## Performance Notes

- Analysis typically takes 2-4 seconds (including animations)
- Simulation runs in real-time (<1 second)
- Both endpoints log to Supabase function logs
- Check logs at: Supabase Dashboard → Edge Functions → Logs
