import sys

sys.stdout.reconfigure(encoding='utf-8')

file_path = r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\POS.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx in range(2769, min(len(lines), 2820)):
    print(f"{idx + 1}: {lines[idx]}", end="")
