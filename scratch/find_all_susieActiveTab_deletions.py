with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

out = []
for idx, line in enumerate(lines):
    if line.startswith("-") and "susieActiveTab ===" in line and "&&" in line:
        out.append(f"Diff Line {idx+1}: {line.strip()}")
        # print 5 lines before it
        out.append("Preceding:")
        for j in range(max(0, idx - 5), idx):
            out.append(f"  {j+1}: {lines[j].strip()}")
        out.append("="*40)

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\all_susie_deletions.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("All deletions saved to all_susie_deletions.txt")
