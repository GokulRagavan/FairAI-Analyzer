# 🚀 Quick Start Guide

## Ready to Demo in 30 Seconds!

### Option 1: Use Sample Dataset (Easiest)

1. Click **"Hiring Dataset"** or **"Loan Approval Dataset"**
2. Click **"Continue to Analysis"** (sensitive attributes auto-detected)
3. Wait 3-5 seconds for analysis
4. Explore results and try the simulator
5. View interactive dashboard
6. Download report

### Option 2: Upload Your Own CSV

**CSV Format Requirements:**
```csv
Name,Age,Gender,Income,Decision
Alice,25,Female,50000,Approved
Bob,30,Male,60000,Approved
Carol,28,Female,55000,Denied
```

**Steps:**
1. Prepare CSV with at least:
   - One sensitive attribute (gender, race, age, etc.)
   - One target/decision column
   - At least 2 distinct values in sensitive attribute
2. Click "Click to upload CSV file"
3. Select your file
4. Check/uncheck sensitive attributes
5. Select target column
6. Click "Continue to Analysis"

## 🎮 Feature Walkthrough

### Step 1: Dataset Upload ⬆️
- Auto-detects sensitive attributes (gender, race, age)
- Shows data preview
- Validates column selection

### Step 2: Bias Analysis 🔍
- Computes 3 fairness metrics
- Calculates overall fairness score (0-100)
- Identifies top biased features
- Generates alerts and recommendations

### Step 3: What-If Simulator 🎛️
Try different scenarios:
- **Remove features**: Uncheck features to exclude from model
- **Rebalance dataset**: Enable oversampling for minority groups
- **Adjust threshold**: Change decision boundary (0-100%)
- **Run simulation**: See live fairness score updates
- **Compare results**: Before vs After metrics

### Step 4: Interactive Dashboard 📊
Visualizations include:
- **Fairness Gauge**: Animated 0-100 score meter
- **Comparison Chart**: Before/After bar chart
- **Metric Cards**: Statistical parity, disparate impact, equal opportunity
- **Feature Importance**: Which features cause the most bias
- **Group Distribution**: Positive/negative outcomes by group
- **Pie Chart**: Dataset group sizes
- **Smart Recommendations**: Actionable next steps

### Step 5: AI Chatbot 💬 (Bottom Right)
Click the chat bubble to ask:
- "What does my fairness score mean?"
- "How can I fix this bias?"
- "Explain statistical parity"
- "What are the most biased features?"
- "What should I do next?"

### Step 6: Report Generation 📄
Download comprehensive audit report:
- **Text format**: Human-readable summary
- **JSON format**: Machine-readable data
- Includes all metrics, visualizations, and recommendations

## 🎯 Demo Script (For Presentations)

**"Let me show you how to detect and fix AI bias in 3 minutes..."**

1. **Problem Statement** (10 sec)
   > "AI systems can perpetuate unfair biases. Here's how to find and fix them."

2. **Upload Data** (15 sec)
   > "I'll use this hiring dataset. The system auto-detects that Gender is a sensitive attribute."

3. **Run Analysis** (30 sec)
   > "In seconds, we get a fairness score of 45—moderate bias. Statistical parity shows a 20% difference in hiring rates between genders."

4. **Explain Results** (30 sec)
   > "The dashboard shows Gender has 85% importance—it's the main driver of bias. Let me ask the AI chatbot to explain..."

5. **Simulate Fix** (45 sec)
   > "Now I'll simulate removing Gender from the model and rebalancing the data... Look—fairness score jumps to 78! That's a 33-point improvement."

6. **Export Report** (20 sec)
   > "Finally, I can download a full audit report with all metrics and recommendations. Ready to implement!"

**Total: 2 minutes 30 seconds**

## 💡 Tips & Tricks

### Getting the Best Results
- Use datasets with **at least 20 rows** for meaningful statistics
- Ensure **balanced groups** (don't have 95% in one group)
- Try **multiple simulations** to find the best configuration
- **Compare before/after** to validate improvements

### Understanding Metrics
- **Fairness Score 70+**: Low bias ✅ (Good to deploy)
- **Fairness Score 40-69**: Medium bias ⚠️ (Needs improvement)
- **Fairness Score 0-39**: High bias ❌ (Do not deploy)

### Simulation Strategy
1. **First**: Try removing the top biased feature
2. **Second**: Enable dataset rebalancing
3. **Third**: Adjust decision threshold slightly (±10%)
4. **Compare**: Look for improvements in all 3 metrics

### Chatbot Pro Tips
The AI can explain:
- What each metric means
- Why your score is low/high
- How to interpret feature importance
- What actions to take next
- Group-specific insights

## 🐛 Troubleshooting

### "Analysis Taking Too Long"
- **Wait**: First analysis can take 5-10 seconds
- **Check**: Browser console for errors
- **Refresh**: Reload page and try again

### "No Metrics Showing"
- **Verify**: At least 2 groups in sensitive attribute
- **Check**: Target column has positive/negative outcomes
- **Confirm**: CSV format is correct

### "Simulation Not Working"
- **Wait**: Backend might be initializing
- **Try**: Different configuration
- **Check**: Browser console for API errors

### "Chatbot Not Responding"
- **Click**: The blue chat bubble in bottom right
- **Type**: A question and press Enter
- **Try**: Sample questions like "What does my fairness score mean?"

## 📚 Learn More

- **Fairness Metrics**: See [BACKEND_GUIDE.md](BACKEND_GUIDE.md)
- **API Documentation**: See [TEST_API.md](TEST_API.md)
- **Full README**: See [README.md](README.md)

## 🎉 You're Ready!

The platform is fully functional with:
- ✅ Real-time bias detection
- ✅ Interactive simulation
- ✅ Beautiful visualizations
- ✅ AI-powered explanations
- ✅ Comprehensive reports
- ✅ Production-ready backend

**Start detecting bias now!** 🚀
