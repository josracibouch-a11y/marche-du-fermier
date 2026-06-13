import re

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\Portal.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

out = []
div_depth = 0
brace_depth = 0
paren_depth = 0

# Analyze from line 2080 to 3200 (0-indexed is 2079 to 3199)
for idx in range(2079, 3200):
    if idx >= len(lines):
        break
    line_num = idx + 1
    line = lines[idx]
    
    # Strip comments for simple analysis
    clean_line = re.sub(r'\{\/\*.*?\*\/\s*\}', '', line) # remove JSX comments
    clean_line = re.sub(r'\/\/.*', '', clean_line) # remove single-line comments
    
    opens_div = len(re.findall(r'<div\b', clean_line))
    closes_div = len(re.findall(r'</div>', clean_line))
    div_depth += opens_div - closes_div
    
    # Simple curly brace matching
    opens_brace = len(re.findall(r'\{', clean_line))
    closes_brace = len(re.findall(r'\}', clean_line))
    brace_depth += opens_brace - closes_brace
    
    # Simple paren matching
    opens_paren = len(re.findall(r'\(', clean_line))
    closes_paren = len(re.findall(r'\)', clean_line))
    paren_depth += opens_paren - closes_paren
    
    if opens_div > 0 or closes_div > 0 or opens_brace > 0 or closes_brace > 0 or opens_paren > 0 or closes_paren > 0:
        out.append(
            f"Line {line_num:4d} | Divs: {opens_div:d}-{closes_div:d} (Net:{div_depth:2d}) | "
            f"Braces: {opens_brace:d}-{closes_brace:d} (Net:{brace_depth:2d}) | "
            f"Parens: {opens_paren:d}-{closes_paren:d} (Net:{paren_depth:2d}) | "
            f"Content: {line.strip()}"
        )

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\nesting_analysis.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("Nesting analysis saved to nesting_analysis.txt")
