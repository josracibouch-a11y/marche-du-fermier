import sys

sys.stdout.reconfigure(encoding='utf-8')

file_path = r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\POS.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "SÉLECTION DU MODE DE RÈGLEMENT" in line or "MONTANT À COMBINER" in line:
        print(f"Line {idx + 1}: {line.strip()}")
        # print 45 lines before
        start = max(0, idx - 45)
        end = min(len(lines), idx + 5)
        for i in range(start, end):
            print(f"  {i + 1}: {lines[i]}", end="")
        break
