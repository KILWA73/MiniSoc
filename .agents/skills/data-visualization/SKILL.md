---
name: data-visualization
description: |
  Use this skill when you have ALREADY-PROCESSED numbers or a small, clean dataset and need to create publication-quality charts. Use this for: pasted numbers, small tables, computed results that need a chart. Do NOT use for raw CSV/Excel files with unknown structure — use the `data-analysis` skill for those (it includes its own visualization step). Triggers: "make a chart from these numbers", "plot this data" (with numbers already in chat), "bar chart", "line graph", "pie chart", "scatter plot", "heatmap", "dashboard", "visualize these numbers", "infographic", "data viz". Produces publication-quality PNG/HTML output. Do NOT use for UI component design — use frontend-design for that.
---

> Load `references/chart-selection.md` before proceeding.

> **Skill boundary:** This skill is for pre-processed numbers only.
> - Raw CSV/Excel file? → Use the `data-analysis` skill (it includes visualization).
> - Numbers already in hand? → You're in the right place.



# Data Visualization

## Chart Selection Guide

| Question | Best Chart |
|---|---|
| How does X change over time? | Line chart |
| How do categories compare? | Bar / column chart |
| What's the distribution? | Histogram / box plot |
| How do two variables relate? | Scatter plot |
| What's the composition? | Stacked bar / pie (≤5 categories) |
| How do values compare across two dimensions? | Heatmap |
| How does a value rank? | Horizontal bar (sorted) |

See `references/chart-selection.md` for more details.



## Setup

```bash
pip install matplotlib seaborn plotly pandas --break-system-packages -q
```



## The `chart_factory.py` Script

The script `scripts/chart_factory.py` provides automated utilities for generating professional charts directly from CSV files.

### 1. Bar Chart Example
```bash
python scripts/chart_factory.py /mnt/user-data/uploads/data.csv --chart bar --x category --y revenue
```

### 2. Line Chart Example
```bash
python scripts/chart_factory.py /path/to/data.csv --chart line --x date --y value
```

### 3. Output
The script automatically saves high-quality PNGs to `/mnt/user-data/outputs/` and provides instructions to call `present_files`.



## Custom Charts (Matplotlib/Seaborn)

If the requested chart is too complex for the CLI script (e.g. multi-chart dashboard), write python code using this template:

```python
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd

df = pd.read_csv("/mnt/user-data/uploads/data.csv")
fig, ax = plt.subplots(figsize=(10, 6))

# ... visualization logic ...

# Theming rules — apply to ALL charts for consistent, professional output:
ax.spines['top'].set_visible(False)
ax.spines['right'].set_visible(False)
ax.set_facecolor('#FAFAFA')      # subtle off-white background
ax.grid(axis='y', linestyle='--', alpha=0.4, color='#CCCCCC')
ax.tick_params(labelsize=11)
ax.set_title('Clear Title', fontsize=14, fontweight='bold', pad=15)
plt.tight_layout()

plt.savefig('/mnt/user-data/outputs/custom_chart.png', dpi=150, bbox_inches='tight')
print("Saved to /mnt/user-data/outputs/custom_chart.png")
```

### Recommended Color Palette

Use these harmonious colors rather than default matplotlib blues:
```python
PALETTE = ['#2E86AB', '#E84855', '#F4A261', '#57CC99', '#9B5DE5', '#F15BB5']
# Apply: ax.bar(..., color=PALETTE[0]) or sns.barplot(..., palette=PALETTE)
```



## Interactive Charts (Plotly → HTML)

If the user asks for an interactive, zoomable, or web chart:

**Bar chart:**
```python
import plotly.express as px
import pandas as pd

df = pd.read_csv("/mnt/user-data/uploads/data.csv")
fig = px.bar(df, x='category', y='revenue',
             title='Revenue by Category',
             template='plotly_white',
             color_discrete_sequence=['#2E86AB'])
fig.update_layout(plot_bgcolor='white', font_size=13)
fig.write_html('/mnt/user-data/outputs/chart_interactive.html')
print("Saved interactive chart.")
```

**Time series (line + range slider):**
```python
import plotly.express as px

fig = px.line(df, x='date', y='value', title='Value Over Time',
              template='plotly_white')
fig.update_xaxes(rangeslider_visible=True)  # adds interactive date range selector
fig.write_html('/mnt/user-data/outputs/chart_timeseries.html')
```

**Subplots (side-by-side charts):**
```python
from plotly.subplots import make_subplots
import plotly.graph_objects as go

fig = make_subplots(rows=1, cols=2,
                    subplot_titles=('Revenue by Category', 'Units Sold'))
fig.add_trace(go.Bar(x=df['category'], y=df['revenue'], name='Revenue',
                     marker_color='#2E86AB'), row=1, col=1)
fig.add_trace(go.Bar(x=df['category'], y=df['units'], name='Units',
                     marker_color='#E84855'), row=1, col=2)
fig.update_layout(template='plotly_white', title_text='Sales Dashboard')
fig.write_html('/mnt/user-data/outputs/dashboard.html')
```

**Always call `present_files` on every chart file produced.**