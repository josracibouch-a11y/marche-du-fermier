import re

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\Portal.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

controls_lines = lines[2090:2905] # lines 2091 to 2906 (1-indexed is 2091 to 2906)

depth = 0
out_lines = []
for idx, line in enumerate(controls_lines):
    line_num = 2091 + idx
    # Check for div tags
    opens = len(re.findall(r'<div\b', line))
    closes = len(re.findall(r'</div>', line))
    depth += opens - closes
    if opens > 0 or closes > 0:
        out_lines.append(f"Line {line_num:4d} | Opens: {opens} | Closes: {closes} | Net: {depth:2d} | Content: {line.strip()}")

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\tag_depth.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out_lines))
print("Done writing to tag_depth.txt")
