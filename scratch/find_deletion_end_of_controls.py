with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

out = []
# Let's find Diff Line 1315 (approx index 1314) and look at the preceding lines
for idx, line in enumerate(lines):
    if "susieActiveTab === 'orders'" in line and line.startswith("-"):
        out.append(f"Found at diff line {idx+1}")
        # Print 15 lines before
        start = max(0, idx - 15)
        for j in range(start, idx + 5):
            out.append(f"{j+1}: {lines[j].strip()}")
        out.append("="*40)

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch/deleted_orders_boundary.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("Results saved to deleted_orders_boundary.txt")
