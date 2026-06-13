import subprocess

res = subprocess.run(
    ["git", "diff", "-U20", "src/components/Portal.tsx"],
    cwd=r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier",
    capture_output=True,
    text=True,
    encoding="utf-8"
)

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "w", encoding="utf-8") as f:
    f.write(res.stdout)
print("Git diff written to git_diff.txt")
