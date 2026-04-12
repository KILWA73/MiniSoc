---
name: data-analysis
description: |
  Use this skill whenever the user wants to explore, analyze, clean, summarize, or visualize data — even if they don't use technical terms. Triggers: "analyze this data", "what does this CSV contain", "find patterns in", "clean up this spreadsheet", "show me a chart of", "compute statistics", "summarize this dataset", "pandas", "numpy", "correlation", "outliers", "distribution", "top 10 by", "monthly trend", "bar chart", "line graph", "plot this", "make a chart", "heatmap", "scatter plot". Also trigger when the user uploads a .csv, .xlsx, .tsv, or .json file and asks questions about its contents involving calculation, aggregation, or visualization. Always ends with a Findings Summary block. Visualization is included in this skill — do NOT use a separate visualization skill.
---

> Load `references/chart-selection.md` before proceeding with any visualization requests.

# Data Analysis (+ Visualization)

## Workflow — Follow This Order Every Time

1. **Load** — detect format, load with pandas
2. **Profile** — understand shape, types, nulls, distributions
3. **Clean** — handle nulls, fix types, drop duplicates
4. **Analyze** — answer the user's specific question
5. **Visualize** — produce charts when keywords indicate (chart/plot/graph/visualize)
6. **Report** — Findings Summary block

---

## Step 1 — Load Data

> ⚠️ **Large-file warning:** If the file is >100MB or >500K rows, sample first to avoid memory errors:
> ```python
> df = pd.read_csv(path, nrows=10000)  # sample first 10K rows
> ```
> Tell the user you are working with a sample and offer to run full analysis on specific columns.

```python
import pandas as pd
import warnings
warnings.filterwarnings('ignore')
from pathlib import Path

def load_file(path):
    path = str(path)
    if path.endswith('.csv'):
        return pd.read_csv(path)
    elif path.endswith(('.xlsx', '.xls')):
        return pd.read_excel(path)
    elif path.endswith('.json'):
        return pd.read_json(path)
    elif path.endswith('.tsv'):
        return pd.read_csv(path, sep='\t')
    else:
        raise ValueError(f"Unsupported format: {path}")

df = load_file("/mnt/user-data/uploads/data.csv")

# Quick size check
if len(df) > 500_000:
    print(f"⚠️ Large dataset: {len(df):,} rows. Consider sampling with nrows=10000.")
```

---

## Step 2 — Profile (Always Run First)

```bash
python scripts/quick_profile.py /mnt/user-data/uploads/data.csv
```

Or inline:
```python
print(f"Shape: {df.shape[0]:,} rows × {df.shape[1]} columns")
print(f"Columns: {list(df.columns)}")
print(f"\nTypes:\n{df.dtypes}")
print(f"\nNull counts:\n{df.isnull().sum()}")
print(f"\nDuplicates: {df.duplicated().sum():,}")
print(f"\nNumeric summary:\n{df.describe().round(2)}")
print(f"\nFirst 5 rows:\n{df.head().to_string()}")
```

---

## Step 3 — Clean

```python
rows_before = len(df)

df = df.drop_duplicates()

# Drop rows missing critical fields (adapt to actual column names)
# df = df.dropna(subset=['critical_column'])

# Fill optional fields
# df['optional'] = df['optional'].fillna('Unknown')

# Fix types — SAFE datetime parsing
# ⚠️ CRITICAL: Only attempt datetime parsing on columns whose NAME suggests
# they contain dates/times. NEVER auto-try on all object columns — this will
# silently corrupt version strings ("1.2.3"), IDs, free-text, and product codes.
DATE_NAME_HINTS = ('date', 'time', 'created', 'updated', 'modified',
                   'timestamp', 'at', 'on', 'dt', 'year', 'month', 'day')
for col in df.select_dtypes('object'):
    if any(hint in col.lower() for hint in DATE_NAME_HINTS):
        try:
            df[col] = pd.to_datetime(df[col], errors='raise')
        except Exception:
            pass  # Not a date after all — leave as-is
    else:
        df[col] = df[col].str.strip()  # strip whitespace from string columns

rows_after = len(df)
print(f"Cleaned: {rows_before:,} → {rows_after:,} rows ({rows_before - rows_after:,} removed)")
```

---

## Step 4 — Common Analysis Patterns

**Aggregation (top N by value):**
```python
result = df.groupby('category')['value'].agg(['sum', 'mean', 'count'])
print(result.sort_values('sum', ascending=False).head(10))
```

**Correlation matrix:**
```python
numeric = df.select_dtypes('number')
print(numeric.corr().round(2))
```

**Time series resampling:**
```python
df['date'] = pd.to_datetime(df['date'])
monthly = df.set_index('date').resample('ME')['value'].sum()
print(monthly)
```

**Find outliers:**
```python
from scipy import stats
z = stats.zscore(df.select_dtypes('number'))
outliers = (abs(z) > 3).any(axis=1)
print(f"Outlier rows: {outliers.sum()}")
print(df[outliers])
```

---

## Step 5 — Visualize (Trigger on: chart/plot/graph/visualize/show me)

```bash
pip install matplotlib seaborn --break-system-packages -q
```

**Bar chart:**
```python
import matplotlib.pyplot as plt

top = df.groupby('category')['value'].sum().nlargest(10).sort_values()
fig, ax = plt.subplots(figsize=(10, 6))
top.plot(kind='barh', ax=ax, color='#2E86AB')
ax.set_title('Top 10 by Value', fontsize=14, fontweight='bold')
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
plt.tight_layout()
plt.savefig('/mnt/user-data/outputs/chart_bar.png', dpi=150, bbox_inches='tight')
print("Saved: chart_bar.png")
```

**Line chart (time series):**
```python
fig, ax = plt.subplots(figsize=(12, 5))
ax.plot(monthly.index, monthly.values, color='#E84855', linewidth=2)
ax.fill_between(monthly.index, monthly.values, alpha=0.1, color='#E84855')
ax.set_title('Value Over Time')
ax.grid(axis='y', linestyle='--', alpha=0.4)
plt.tight_layout()
plt.savefig('/mnt/user-data/outputs/chart_line.png', dpi=150)
```

**Heatmap (correlation):**
```python
import seaborn as sns

fig, ax = plt.subplots(figsize=(10, 8))
sns.heatmap(numeric.corr(), annot=True, fmt='.2f', cmap='coolwarm', center=0, ax=ax)
ax.set_title('Correlation Matrix')
plt.tight_layout()
plt.savefig('/mnt/user-data/outputs/chart_heatmap.png', dpi=150)
```

**Scatter plot (relationship between two variables):**
```python
fig, ax = plt.subplots(figsize=(8, 6))
ax.scatter(df['col_x'], df['col_y'], alpha=0.6, color='#2E86AB', edgecolors='white', linewidth=0.5)
ax.set_xlabel('col_x')
ax.set_ylabel('col_y')
ax.set_title('col_x vs col_y')
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
plt.tight_layout()
plt.savefig('/mnt/user-data/outputs/chart_scatter.png', dpi=150)
```

**Histogram (distribution):**
```python
fig, ax = plt.subplots(figsize=(8, 5))
ax.hist(df['numeric_col'].dropna(), bins=30, color='#E84855', edgecolor='white', linewidth=0.8)
ax.set_xlabel('numeric_col')
ax.set_ylabel('Count')
ax.set_title('Distribution of numeric_col')
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
plt.tight_layout()
plt.savefig('/mnt/user-data/outputs/chart_histogram.png', dpi=150)
```

**Categorical analysis (for string columns):**
```python
# Value counts for a categorical column
for col in df.select_dtypes('object').columns[:5]:
    print(f"\n{col} — top values:")
    print(df[col].value_counts().head(10).to_string())
```

Always save to `/mnt/user-data/outputs/` and call `present_files` on the chart.

**Chart Selection Guide:**

| Question | Best Chart |
|---|---|
| How does X change over time? | Line chart |
| How do categories compare? | Bar / column chart |
| What's the distribution? | Histogram / box plot |
| How do two variables relate? | Scatter plot |
| What's the composition? | Stacked bar / pie (≤5 categories) |
| Cross two dimensions? | Heatmap |

> For standalone chart creation from already-processed numbers, the `data-visualization` skill can also be used.

---

## Step 6 — Findings Summary (Always Include)

```
## Findings

- **Dataset:** N rows × M columns (after cleaning: N' rows)
- **Key insight 1:** [specific metric with column name]
- **Key insight 2:** [trend, correlation, or anomaly]
- **Data quality issues:** [nulls, duplicates, type mismatches found]
- **Recommended next step:** [deeper analysis, export, or chart]
```