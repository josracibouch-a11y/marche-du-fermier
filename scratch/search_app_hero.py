with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\App.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "Hero" in line or "slideshow" in line or "carousel" in line:
        print(f"Line {idx+1}: {line.strip()}")
