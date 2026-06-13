with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

deleted_lines = []
for idx, line in enumerate(lines):
    if line.startswith("-") and not line.startswith("---"):
        deleted_lines.append(f"Diff Line {idx+1}: {line.strip()}")

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\deleted_lines.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(deleted_lines[-100:]))
print("Done writing last 100 deleted lines")
