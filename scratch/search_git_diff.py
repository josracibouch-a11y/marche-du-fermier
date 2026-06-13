with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

# Search for the lines containing 'emails' or 'controls' in the diff lines
out = []
for idx, line in enumerate(lines):
    if "susieActiveTab" in line:
        out.append(f"Line {idx+1}: {line.strip()}")
        # print 15 lines before and after
        start = max(0, idx - 15)
        end = min(len(lines), idx + 15)
        out.append("--- CONTEXT ---")
        for j in range(start, end):
            out.append(f"Diff Line {j+1}: {lines[j].strip()}")
        out.append("="*40)

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\diff_context.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("Diff context written to diff_context.txt")
