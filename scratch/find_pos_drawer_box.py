import sys

sys.stdout.reconfigure(encoding='utf-8')

file_path = r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\POS.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "PHYSICAL RJ12 CASH DRAWER BOX POPPER" in line:
        print(f"Line {idx + 1}: {line.strip()}")
        # print 30 lines after
        for i in range(idx, min(len(lines), idx + 30)):
            print(f"  {i + 1}: {lines[i]}", end="")
        break
