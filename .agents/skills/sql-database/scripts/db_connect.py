#!/usr/bin/env python3
"""
Simple SQLite Database Connector for the `sql-database` skill.

Usage:
  python scripts/db_connect.py <db_path> --schema
  python scripts/db_connect.py <db_path> --query "SELECT * FROM users LIMIT 5"
  python scripts/db_connect.py <db_path> --query "..." --out results.csv
"""
import sys
import sqlite3
import argparse
import csv
from pathlib import Path
from typing import Optional


def execute_query(db_path: str, query: str, output: Optional[str] = None):
    if not Path(db_path).exists():
        print(f"Error: Database not found at {db_path}")
        sys.exit(1)

    # Basic safety check (rely on Claude to enforce read-only rules)
    is_mutation = any(kw in query.upper() for kw in ('INSERT', 'UPDATE', 'DELETE', 'DROP', 'ALTER'))
    if is_mutation:
        print("WARNING: This query mutates data.")
        print("This script relies on Claude ensuring the user approved the mutation.")

    try:
        conn = sqlite3.connect(db_path)
        # return rows as dicts
        conn.row_factory = sqlite3.Row
        cur = conn.cursor()
        
        cur.execute(query)
        
        if is_mutation:
            conn.commit()
            print(f"Mutation executed. {cur.rowcount} rows affected.")
            conn.close()
            return
            
        rows = cur.fetchall()
        if not rows:
            print("Query executed successfully. 0 rows returned.")
            conn.close()
            return
            
        columns = rows[0].keys()
        
        # Save to CSV
        if output:
            out_dir = Path("/mnt/user-data/outputs")
            out_dir.mkdir(parents=True, exist_ok=True)
            out_path = out_dir / output
            
            with open(out_path, 'w', newline='', encoding='utf-8') as f:
                writer = csv.writer(f)
                writer.writerow(columns)
                for row in rows:
                    writer.writerow(row)
            print(f"Results saved to {out_path} ({len(rows)} rows)")
            print("Call present_files on this path so the user can download it.")
            
        # Print to stdout (limit to avoid flooding chat)
        else:
            print(f"Results ({len(rows)} rows total):")
            print(" | ".join(columns))
            print("-" * (len(columns) * 15))
            
            display_limit = min(50, len(rows))
            for i in range(display_limit):
                print(" | ".join(str(val) for val in rows[i]))
                
            if len(rows) > display_limit:
                print(f"... and {len(rows) - display_limit} more rows. Use --out to export to CSV.")
                
        conn.close()
        
    except sqlite3.Error as e:
        print(f"Database error: {e}")
        sys.exit(1)


def show_schema(db_path: str):
    query = """
    SELECT name, sql 
    FROM sqlite_master 
    WHERE type='table' AND name NOT LIKE 'sqlite_%';
    """
    print("Database Schema:")
    print("================")
    execute_query(db_path, query)


def main():
    parser = argparse.ArgumentParser(description="SQLite CLI Tool")
    parser.add_argument("db", help="Path to SQLite database")
    parser.add_argument("--query", help="SQL query to execute")
    parser.add_argument("--schema", action="store_true", help="List all tables and their CREATE statements")
    parser.add_argument("--out", help="Save results to CSV filename in /outputs directory")

    args = parser.parse_args()

    if args.schema:
        show_schema(args.db)
    elif args.query:
        execute_query(args.db, args.query, args.out)
    else:
        print("Error: Must provide either --query or --schema")
        parser.print_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
