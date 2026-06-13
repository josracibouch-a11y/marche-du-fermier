with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

out = []
for idx, line in enumerate(lines):
    if line.startswith("-") and "susieActiveTab ===" in line:
        out.append(f"Diff Line {idx+1}: {line.strip()}")
        # print 10 deleted/unchanged lines after this to see how the tab ended
        out.append("--- FOLLOWING ORIGINAL LINES ---")
        j = idx + 1
        count = 0
        while j < len(lines) and count < 15:
            if not lines[j].startswith("+"):
                out.append(f"  {lines[j].strip()}")
                count += 1
            j += 1
        out.append("="*40)

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\deleted_boundary.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("Deleted boundaries saved to deleted_boundary.txt")
