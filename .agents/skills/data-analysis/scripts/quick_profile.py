#!/usr/bin/env python3
"""
Auto-generate a data profile report for any tabular file (CSV, XLSX, JSON, TSV).

Usage:
  python scripts/quick_profile.py <path>
  python scripts/quick_profile.py <path> --output report.md
  python scripts/quick_profile.py <path> --sample 5
"""
import sys
import argparse
import textwrap
from pathlib import Path
from typing import Optional

try:
    import pandas as pd  # type: ignore
except ImportError:
    print("Install pandas: pip install pandas openpyxl --break-system-packages -q")
    sys.exit(1)


def load_file(path: str) -> pd.DataFrame:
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
    else:
        raise ValueError(f"Unsupported extension: {ext}. Supported: csv, xlsx, xls, json, tsv")


def profile(path: str, output: Optional[str] = None, sample_rows: int = 5) -> str:
    df = load_file(path)
    name = Path(path).name

    lines = []
    lines.append(f"# Data Profile: {name}")
    lines.append(f"\n**Shape:** {df.shape[0]:,} rows × {df.shape[1]} columns")
    lines.append(f"**Duplicates:** {df.duplicated().sum():,} duplicate rows")
    lines.append(f"**Memory:** {df.memory_usage(deep=True).sum() / 1e6:.2f} MB")

    # Large-file warning
    if df.shape[0] > 500_000:
        lines.append(f"\n> ⚠️ **Large dataset:** {df.shape[0]:,} rows. Consider sampling with `nrows=10000` for faster analysis.")

    # Column table
    lines.append("\n## Columns\n")
    lines.append("| # | Column | Type | Non-Null | Null % | Unique | Sample Values |")
    lines.append("|---|---|---|---|---|---|---|")
    for idx, col in enumerate(df.columns, 1):
        dtype = str(df[col].dtype)
        nonnull = df[col].count()
        null_pct = df[col].isnull().sum() / len(df) * 100 if len(df) else 0
        unique = df[col].nunique()
        sample = df[col].dropna().unique()[:3]
        sample_parts: list[str] = []
        for v in sample:
            sv: str = str(v)
            sample_parts.append(f"`{textwrap.shorten(sv, width=20, placeholder='…')}`")
        sample_str = ", ".join(sample_parts)
        lines.append(f"| {idx} | {col} | {dtype} | {nonnull:,} | {null_pct:.1f}% | {unique:,} | {sample_str} |")

    # Numeric summary
    num_df = df.select_dtypes("number")
    if not num_df.empty:
        lines.append("\n## Numeric Summary\n")
        try:
            lines.append(num_df.describe().round(2).to_markdown())
        except ImportError:
            lines.append(num_df.describe().round(2).to_string())

    # Categorical columns (top values)
    cat_df = df.select_dtypes("object")
    if not cat_df.empty:
        lines.append("\n## Categorical Columns — Top Values\n")
        for col in cat_df.columns[:5]:  # limit to first 5 categorical cols
            top = df[col].value_counts().head(5)
            lines.append(f"**{col}:**")
            for val, cnt in top.items():
                pct = cnt / len(df) * 100
                val_str: str = textwrap.shorten(str(val), width=30, placeholder="…")
                lines.append(f"  - `{val_str}` — {cnt:,} ({pct:.1f}%)")

    # Sample rows
    lines.append(f"\n## Sample ({sample_rows} rows)\n")
    try:
        lines.append(df.head(sample_rows).to_markdown(index=False))
    except ImportError:
        lines.append(df.head(sample_rows).to_string(index=False))

    report = "\n".join(lines)

    if output:
        with open(output, "w", encoding="utf-8") as f:
            f.write(report)
        print(f"Saved profile report: {output}")
    else:
        print(report)

    return report


def main():
    parser = argparse.ArgumentParser(description="Data profile report generator")
    parser.add_argument("path", help="Path to data file (csv, xlsx, json, tsv)")
    parser.add_argument("--output", default=None, help="Save report to this .md file")
    parser.add_argument("--sample", type=int, default=5, help="Number of sample rows (default: 5)")
    args = parser.parse_args()

    profile(args.path, args.output, args.sample)


if __name__ == "__main__":
    main()
