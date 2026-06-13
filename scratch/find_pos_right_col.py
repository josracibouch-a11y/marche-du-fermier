import sys

sys.stdout.reconfigure(encoding='utf-8')

file_path = r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\POS.tsx"

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Search for the closing of the left column
# Left column starts at {posLeftView === 'online-orders' ? ( ... ) : ( ... )}
# Let's search for "RIGHT:" or find the element that has "w-full lg:w-"
for idx, line in enumerate(lines):
    if "lg:w-" in line or "lg:max-w-" in line or "w-96" in line or "w-80" in line or "col-span-4" in line:
        if idx > 1690:
            print(f"Line {idx + 1}: {line.strip()}")
            start = idx - 5
            end = min(len(lines), idx + 15)
            for i in range(start, end):
                print(f"  {i + 1}: {lines[i]}", end="")
            print("\n" + "="*40 + "\n")
