with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\POS.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

depth = 0
for i, line in enumerate(lines):
    line_num = i + 1
    # Count braces ignoring strings and comments roughly
    # (Just a simple count is often enough to see trends)
    open_cnt = line.count('{')
    close_cnt = line.count('}')
    old_depth = depth
    depth += open_cnt - close_cnt
    if "export default function POS" in line:
        print(f"POS function starts at line {line_num}")
    if old_depth > 0 and depth == 0:
        print(f"Block closed at line {line_num}: {line.strip()[:60]}")
