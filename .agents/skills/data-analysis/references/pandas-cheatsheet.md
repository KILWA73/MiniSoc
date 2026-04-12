# Pandas Cheatsheet — Data Analysis Reference

Quick reference for all common pandas operations used in the data-analysis skill.

---

## Loading Data

```python
import pandas as pd

pd.read_csv("file.csv")                          # CSV (default UTF-8)
pd.read_csv("file.csv", encoding="latin-1")      # Windows encoding
pd.read_csv("file.csv", sep=";")                 # Semicolon-delimited
pd.read_excel("file.xlsx", sheet_name="Sheet1") # Specific sheet
pd.read_excel("file.xlsx", sheet_name=None)     # All sheets → dict
pd.read_json("file.json")                        # JSON
pd.read_sql("SELECT * FROM table", conn)         # SQL connection
```

---

## Profiling

```python
df.shape                     # (rows, cols)
df.dtypes                    # column types
df.info()                    # types + null summary
df.describe()                # numeric stats
df.head(10)                  # first N rows
df.tail(5)                   # last N rows
df.isnull().sum()            # nulls per column
df.duplicated().sum()        # duplicate row count
df.nunique()                 # unique values per column
df['col'].value_counts()     # frequency table for one column
df.memory_usage(deep=True)   # memory per column in bytes
```

---

## Selecting & Filtering

```python
df['col']                         # single column (Series)
df[['col1', 'col2']]              # multiple columns
df.iloc[0:5, 0:3]                 # by position
df.loc[df['col'] > 100]           # by condition
df.query("col > 100 and col2 == 'A'")  # SQL-like string filter
df[df['col'].isin(['A', 'B'])]    # filter by list
df[df['col'].str.contains('abc')] # string contains
df.nlargest(10, 'col')            # top N rows
df.nsmallest(5, 'col')            # bottom N rows
df.sample(n=100)                  # random sample
```

---

## Cleaning

```python
df.drop_duplicates()                          # remove exact duplicates
df.drop_duplicates(subset=['col1', 'col2'])   # subset dedup
df.dropna()                                   # drop rows with any null
df.dropna(subset=['col'])                     # drop rows null in col
df.fillna(0)                                  # fill all nulls with 0
df['col'].fillna(df['col'].median())          # fill with median
df['col'] = pd.to_numeric(df['col'], errors='coerce')  # convert to number
df['date'] = pd.to_datetime(df['date'], errors='coerce')  # parse dates
df.rename(columns={'old': 'new'})             # rename columns
df.drop(columns=['col'])                      # drop column
df.reset_index(drop=True)                     # reset index
str_cols = df.select_dtypes('object').columns
df[str_cols] = df[str_cols].apply(lambda x: x.str.strip())  # strip whitespace
```

---

## Aggregation

```python
df.groupby('col')['val'].sum()              # sum by group
df.groupby('col')['val'].mean()            # mean by group
df.groupby('col').agg({'val': ['sum', 'mean', 'count']})  # multiple aggs
df.groupby(['col1', 'col2'])['val'].sum()   # multi-level group
df.pivot_table(values='val', index='row', columns='col', aggfunc='sum')

# Value counts with normalization
df['col'].value_counts(normalize=True) * 100  # percentage
```

---

## Sort & Rank

```python
df.sort_values('col', ascending=False)
df.sort_values(['col1', 'col2'], ascending=[True, False])
df['rank'] = df['col'].rank(ascending=False)
df['pct_rank'] = df['col'].rank(pct=True)
```

---

## Time Series

```python
df['date'] = pd.to_datetime(df['date'])
df = df.set_index('date').sort_index()

df.resample('ME')['val'].sum()    # monthly totals  (ME = month end)
df.resample('W')['val'].mean()    # weekly averages
df.resample('QE')['val'].sum()    # quarterly totals

df['rolling_7'] = df['val'].rolling(7).mean()  # 7-day rolling average
df['pct_change'] = df['val'].pct_change()        # period-over-period change
```

---

## Joins & Merging

```python
pd.merge(df1, df2, on='key', how='inner')         # inner join
pd.merge(df1, df2, on='key', how='left')           # left join
pd.merge(df1, df2, left_on='a', right_on='b')     # different key names
pd.concat([df1, df2], ignore_index=True)            # stack vertically
pd.concat([df1, df2], axis=1)                       # stack horizontally
```

---

## Exporting

```python
df.to_csv("/mnt/user-data/outputs/result.csv", index=False)
df.to_excel("/mnt/user-data/outputs/result.xlsx", index=False)
df.to_json("/mnt/user-data/outputs/result.json", orient='records')
df.to_markdown(index=False)     # markdown table string
print(df.to_string(index=False))  # plain text table
```

---

## Common Gotchas

| Issue | Fix |
|---|---|
| `SettingWithCopyWarning` | Use `.loc[]` for assignment: `df.loc[mask, 'col'] = val` |
| Date parsing fails | `pd.to_datetime(col, errors='coerce')` + inspect NaT values |
| Float type columns have `.0` | Cast: `df['col'].astype(int)` after filling nulls |
| `groupby` fails on null keys | `df.groupby('col', dropna=False)` to include NaN group |
| Large files slow to load | Use `usecols=['a','b']` and `dtype={'col': 'int32'}` |
| CSV with thousands separator | `pd.read_csv(path, thousands=',')` |
