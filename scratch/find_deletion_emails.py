with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\git_diff.txt", "r", encoding="utf-8") as f:
    diff_text = f.read()

out = []
chunks = diff_text.split("@@")
for idx, chunk in enumerate(chunks):
    if "susieActiveTab === 'emails'" in chunk or "susieActiveTab === 'controls'" in chunk:
        out.append(f"--- Chunk {idx} ---")
        lines = chunk.splitlines()
        out.append("First 20 lines of chunk:")
        for line in lines[:20]:
            out.append(line)
        out.append("...")
        out.append("Last 30 lines of chunk:")
        for line in lines[-30:]:
            out.append(line)
        out.append("="*60)

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\deletion_emails.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(out))
print("Done writing to deletion_emails.txt")
