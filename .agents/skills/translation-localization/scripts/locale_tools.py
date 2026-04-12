#!/usr/bin/env python3
"""
Locale Tools — Utilities for managing i18n JSON files and extracting strings.

Usage:
  # Find keys in en.json missing from fr.json:
  python scripts/locale_tools.py --diff en.json fr.json
  
  # Basic string extractor (looks for English UI strings in JS/JSX):
  python scripts/locale_tools.py --extract src/components/ --ext js,jsx
"""
import sys
import json
import argparse
import re
from pathlib import Path


def _flatten_dict(d, parent_key='', sep='.'):
    """Flattens a nested dict for easy key comparison."""
    items = []
    for k, v in d.items():
        new_key = f"{parent_key}{sep}{k}" if parent_key else k
        if isinstance(v, dict):
            items.extend(_flatten_dict(v, new_key, sep=sep).items())
        else:
            items.append((new_key, v))
    return dict(items)


def diff_locales(base_path, target_path):
    """Find missing keys in target locale compared to base locale."""
    try:
        with open(base_path, 'r', encoding='utf-8') as f:
            base_data = json.load(f)
        
        # If target doesn't exist, all keys are missing
        if not Path(target_path).exists():
            target_data = {}
        else:
            with open(target_path, 'r', encoding='utf-8') as f:
                target_data = json.load(f)
                
    except json.JSONDecodeError as e:
        print(f"Error parsing JSON: {e}")
        sys.exit(1)
    except FileNotFoundError as e:
        print(f"File not found: {e.filename}")
        sys.exit(1)

    base_flat = _flatten_dict(base_data)
    target_flat = _flatten_dict(target_data)

    missing = {}
    for key, val in base_flat.items():
        if key not in target_flat:
            missing[key] = val

    if not missing:
        print(f"All {len(base_flat)} keys present in {target_path}.")
        return

    print(f"Found {len(missing)} missing keys in {target_path}:")
    print(json.dumps(missing, indent=2, ensure_ascii=False))


def extract_strings(directory, extensions, wrapper=""):
    """
    Very naive string extractor. 
    Looks for string literals (double or single quotes) that contain alphabetical characters
    (to skip things like "100px" or "flex").
    """
    dir_path = Path(directory)
    if not dir_path.is_dir():
        print(f"{directory} is not a directory.")
        sys.exit(1)

    exts = tuple(f".{x.strip()}" for x in extensions.split(','))
    
    # Matches "string here" or 'string here'
    pattern = re.compile(r'([\'"])(.*?)\1')
    
    found_strings = set()
    
    print(f"Scanning {directory} for UI strings in {exts}...")
    
    for file_path in dir_path.rglob("*"):
        if file_path.suffix.lower() in exts:
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    
                matches = pattern.findall(content)
                for quote, string_val in matches:
                    sval = str(string_val)
                    # Skip empty, numeric, css values, or things that look like paths/keys
                    if (len(sval) > 2 and 
                        re.search(r'[A-Za-z]', sval) and 
                        not re.match(r'^[\w\-\.]+$', sval)):
                        
                        # If looking for unwrapped strings, exclude if it resembles t("string")
                        if wrapper:
                            # Cheap check to see if wrapper precedes it
                            pass # Actual AST parsing better here, kept simple for MVP
                            
                        found_strings.add(sval)
            except Exception:
                pass # skip unreadable files

    if not found_strings:
        print("No strings found.")
        return

    print(f"\nExtracted {len(found_strings)} potential UI strings:")
    json_out = {string: string for string in sorted(found_strings)}
    print(json.dumps(json_out, indent=2, ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description="Locale i18n Tools")
    
    # Subcommands
    subparsers = parser.add_subparsers(dest="command", help="Available commands")
    
    # Diff cmd
    parser_diff = subparsers.add_parser("diff", help="Find missing keys between two JSON files")
    parser_diff.add_argument("base", help="Base locale file (e.g. en.json)")
    parser_diff.add_argument("target", help="Target locale file (e.g. fr.json)")
    
    # Extract cmd
    parser_ext = subparsers.add_parser("extract", help="Scan code for string literals")
    parser_ext.add_argument("dir", help="Directory to scan")
    parser_ext.add_argument("--ext", default="js,jsx,ts,tsx", help="Comma separated extensions (default: js,jsx,ts,tsx)")
    parser_ext.add_argument("--wrapper", default="", help="If strings should be wrapped in a func (e.g. t)")

    args = parser.parse_args()

    if args.command == "diff":
        diff_locales(args.base, args.target)
    elif args.command == "extract":
        extract_strings(args.dir, args.ext, args.wrapper)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
