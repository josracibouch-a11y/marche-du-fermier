with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    lines = f.readlines()

out = []
for idx in range(2220, min(len(lines), 2290)):
    out.append(f"Diff Line {idx+1}: {lines[idx].strip()}")

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\diff_around_emails.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("Diff context written to diff_around_emails.txt")
