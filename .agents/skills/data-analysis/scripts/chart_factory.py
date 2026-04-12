#!/usr/bin/env python3
"""
Chart factory — generate publication-quality charts from CSV/XLSX files.

Usage:
  python scripts/chart_factory.py <data_file> --chart bar --x category --y revenue
  python scripts/chart_factory.py <data_file> --chart line --x date --y value
  python scripts/chart_factory.py <data_file> --chart hist --y price
  python scripts/chart_factory.py <data_file> --chart heatmap
  python scripts/chart_factory.py <data_file> --chart scatter --x age --y income

Outputs PNG to /mnt/user-data/outputs/ (or --out <path>)
"""
import sys
import argparse
from pathlib import Path

try:
    import pandas as pd  # type: ignore
    import matplotlib.pyplot as plt  # type: ignore
    import matplotlib  # type: ignore
    matplotlib.use("Agg")   # headless — no display needed
except ImportError:
    print("Install required libs: pip install pandas matplotlib seaborn --break-system-packages -q")
    sys.exit(1)


CHART_COLORS = {
    "blue": "#2E86AB",
    "red": "#E84855",
    "green": "#3BB273",
    "purple": "#7B2D8B",
    "orange": "#F4A261",
}

STYLE = {
    "font.family": "DejaVu Sans",
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.linestyle": "--",
    "grid.alpha": 0.4,
}


def load_data(path: str) -> pd.DataFrame:
    p = Path(path)
    ext = p.suffix.lower()
    if ext == ".csv":
        return pd.read_csv(path)
    elif ext in (".xlsx", ".xls"):
        return pd.read_excel(path)
    elif ext == ".json":
        return pd.read_json(path)
    elif ext == ".tsv":
        return pd.read_csv(path, sep="\t")
    raise ValueError(f"Unsupported file type: {ext}")


def chart_bar(df, x, y, title, out, top_n=15, color="#2E86AB"):
    plt.rcParams.update(STYLE)
    if x and y:
        grouped = df.groupby(x)[y].sum().nlargest(top_n).sort_values()
    else:
        grouped = df[y].value_counts().nlargest(top_n).sort_values()

    fig, ax = plt.subplots(figsize=(10, max(5.0, len(grouped) * 0.4 + 1.0)))
    grouped.plot(kind="barh", ax=ax, color=color)
    ax.set_title(title or f"Top {top_n} {x} by {y}", fontsize=14, fontweight="bold")
    ax.set_xlabel(y)
    plt.tight_layout()
    plt.savefig(out, dpi=150, bbox_inches="tight")
    return out


def chart_line(df, x, y, title, out, color="#E84855"):
    plt.rcParams.update(STYLE)
    if x:
        df = df.copy()
        df[x] = pd.to_datetime(df[x], errors="coerce")
        df = df.sort_values(x).dropna(subset=[x])
        xdata, ydata = df[x], df[y]
    else:
        xdata, ydata = df.index, df[y]

    fig, ax = plt.subplots(figsize=(12, 5))
    ax.plot(xdata, ydata, color=color, linewidth=2)
    ax.fill_between(xdata, ydata, alpha=0.08, color=color)
    ax.set_title(title or f"{y} Over Time", fontsize=14, fontweight="bold")
    plt.tight_layout()
    plt.savefig(out, dpi=150, bbox_inches="tight")
    return out


def chart_hist(df, y, title, out, bins=30, color="#3BB273"):
    plt.rcParams.update(STYLE)
    fig, ax = plt.subplots(figsize=(10, 5))
    df[y].dropna().plot(kind="hist", bins=bins, ax=ax, color=color, edgecolor="white")
    ax.set_title(title or f"Distribution of {y}", fontsize=14, fontweight="bold")
    ax.set_xlabel(y)
    plt.tight_layout()
    plt.savefig(out, dpi=150, bbox_inches="tight")
    return out


def chart_scatter(df, x, y, title, out, color="#7B2D8B"):
    plt.rcParams.update(STYLE)
    data = df[[x, y]].dropna()
    fig, ax = plt.subplots(figsize=(9, 6))
    ax.scatter(data[x], data[y], alpha=0.5, color=color, edgecolors="white", linewidth=0.5)
    ax.set_title(title or f"{x} vs {y}", fontsize=14, fontweight="bold")
    ax.set_xlabel(x)
    ax.set_ylabel(y)
    plt.tight_layout()
    plt.savefig(out, dpi=150, bbox_inches="tight")
    return out


def chart_heatmap(df, title, out):
    try:
        import seaborn as sns  # type: ignore
    except ImportError:
        print("Install seaborn: pip install seaborn --break-system-packages -q")
        sys.exit(1)

    numeric = df.select_dtypes("number")
    if numeric.shape[1] < 2:
        print("Need at least 2 numeric columns for a heatmap.")
        sys.exit(1)

    corr = numeric.corr()
    fig, ax = plt.subplots(figsize=(max(6.0, len(corr) * 0.8), max(5.0, len(corr) * 0.7)))
    sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm",
                center=0, ax=ax, square=True, linewidths=0.5)
    ax.set_title(title or "Correlation Matrix", fontsize=14, fontweight="bold")
    plt.tight_layout()
    plt.savefig(out, dpi=150, bbox_inches="tight")
    return out


def main():
    parser = argparse.ArgumentParser(description="Chart factory for data analysis")
    parser.add_argument("data", help="Path to data file (csv/xlsx/json/tsv)")
    parser.add_argument("--chart", choices=["bar", "line", "hist", "scatter", "heatmap"],
                        default="bar", help="Chart type")
    parser.add_argument("--x", default=None, help="Column for X axis / grouping")
    parser.add_argument("--y", default=None, help="Column for Y axis / values")
    parser.add_argument("--title", default=None, help="Chart title")
    parser.add_argument("--out", default=None, help="Output PNG path")
    parser.add_argument("--top", type=int, default=15, help="Top N for bar charts")
    parser.add_argument("--bins", type=int, default=30, help="Bins for histogram")
    args = parser.parse_args()

    df = load_data(args.data)
    stem = Path(args.data).stem
    out_dir = Path("/mnt/user-data/outputs")
    out_dir.mkdir(parents=True, exist_ok=True)
    out = args.out or str(out_dir / f"chart_{stem}_{args.chart}.png")

    chart_fns = {
        "bar": lambda: chart_bar(df, args.x, args.y, args.title, out, args.top),
        "line": lambda: chart_line(df, args.x, args.y, args.title, out),
        "hist": lambda: chart_hist(df, args.y, args.title, out, args.bins),
        "scatter": lambda: chart_scatter(df, args.x, args.y, args.title, out),
        "heatmap": lambda: chart_heatmap(df, args.title, out),
    }

    result = chart_fns[args.chart]()
    print(f"Saved: {result}")
    print("Call present_files on this path to share the chart.")


if __name__ == "__main__":
    main()
