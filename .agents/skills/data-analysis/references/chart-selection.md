# Chart Selection Guide — Data Visualization Reference

**Use this when choosing a chart type.** Match the user's analytical question to the right chart.

---

## The Golden Rule

> Ask: **"What question is this chart answering?"**  
> The chart type is determined by the question — not by what looks impressive.

---

## Question → Chart Type Matrix

| Question | Best Chart | Avoid |
|---|---|---|
| How does X change over time? | **Line chart** | Bar chart (hides trend) |
| How do N categories compare by one value? | **Bar chart (vertical)** | Pie chart (hard to compare) |
| How do many categories rank? | **Horizontal bar (sorted)** | Vertical bar (labels overlap) |
| What's the distribution of values? | **Histogram** | Bar chart (wrong abstraction) |
| How do two numeric variables relate? | **Scatter plot** | Line chart (implies order) |
| What's the composition (parts of a whole)? | **Stacked bar** or **Pie (≤5 slices)** | Pie with >5 categories |
| How do values vary across two dimensions? | **Heatmap** | 3D charts |
| How does a value spread across groups? | **Box plot** | Mean-only bar chart |
| How do many time series compare? | **Multi-line chart** | Stacked area (visual distortion) |
| What's the geographic distribution? | **Choropleth map** | Bar chart |

---

## Chart-Specific Guidelines

### Bar Chart (Vertical)
**Use when:** Comparing up to ~12 categories  
**Sort:** Always sort by value (descending) unless order is meaningful (e.g., months)  
**Avoid:** >15 categories — switch to horizontal bar  

```python
# Sorted bar
top = df.groupby('category')['value'].sum().sort_values(ascending=False)
top.head(10).plot(kind='bar')
```

---

### Horizontal Bar Chart
**Use when:** Category labels are long, or comparing >12 items  
**Sort:** Ascending (smallest at top, largest at bottom) so reader's eye ends on the winner  

```python
# Horizontal, sorted ascending so largest is at top
top.sort_values(ascending=True).plot(kind='barh')
```

---

### Line Chart
**Use when:** Data has a natural order (time, iteration, step)  
**Add:** Area fill with `fill_between()` for emphasis on volume  
**Don't use:** For categorical comparisons — use bar  

```python
ax.plot(df['date'], df['value'])
ax.fill_between(df['date'], df['value'], alpha=0.1)  # visual emphasis
```

---

### Histogram
**Use when:** Showing the distribution of a single continuous variable  
**Bins:** Use 20–50 bins for large datasets; fewer for small  
**Key insight to highlight:** Skewness, multi-modal peaks, outlier tails  

```python
df['value'].hist(bins=30, edgecolor='white')
```

---

### Scatter Plot
**Use when:** Exploring correlation between two numeric variables  
**Add:** Trend line (`np.polyfit`) or highlight color by a third dimension  
**Watch for:** Overplotting → use `alpha=0.3` or jitter  

```python
ax.scatter(df['x'], df['y'], alpha=0.4)
# Optional: color by category
ax.scatter(df['x'], df['y'], c=df['category'].astype('category').cat.codes, alpha=0.4)
```

---

### Heatmap
**Use when:** Showing correlation matrix or pivot table with many row/col combos  
**Color scale:** Use `coolwarm` for diverging (correlations), `Blues` for sequential (counts)  

```python
import seaborn as sns
sns.heatmap(df.corr(), annot=True, fmt='.2f', cmap='coolwarm', center=0)
```

---

### Box Plot
**Use when:** Comparing distribution spread across groups (reveals outliers and IQR)  
**Better than:** Bar chart of means — shows shape, not just average  

```python
df.boxplot(column='value', by='category', figsize=(10, 6))
```

---

## Formatting Rules (All Charts)

| Element | Rule |
|---|---|
| **Title** | Required on every chart. Bold. Descriptive (not "Chart 1") |
| **Axis labels** | Required on X and Y. Include units if applicable |
| **Spines** | Remove top and right spines for cleaner look |
| **Grid** | Horizontal grid lines only (`axis='y'`), dashed, alpha=0.4 |
| **Colors** | Use a single consistent palette per report. Avoid red/green together (colorblind) |
| **DPI** | Save at 150 DPI minimum for presentations; 300 DPI for print |
| **Legend** | Only when there are multiple series. Not needed for single-series charts |
| **File format** | PNG for static; HTML (Plotly) for interactive |

---

## Colorblind-Safe Palette

```python
# 6-color palette safe for deuteranopia and protanopia
COLORS = ['#0072B2', '#E69F00', '#56B4E9', '#009E73', '#F0E442', '#CC79A7']
```

---

## Plotly for Interactive Charts

Use when the user asks for interactive, zoomable, or exportable charts:

```python
import plotly.express as px

# Interactive bar
fig = px.bar(df, x='category', y='value', title='Value by Category',
             template='plotly_white')
fig.write_html('/mnt/user-data/outputs/chart_interactive.html')

# Interactive line
fig = px.line(df, x='date', y='value', title='Trend Over Time',
              template='plotly_white')
fig.write_html('/mnt/user-data/outputs/chart_trend.html')
```

Always call `present_files` on the output HTML file.
