with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\Portal.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "atlas" in line.lower():
        print(f"Line {idx+1}: {line.strip()}")
