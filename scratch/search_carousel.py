import os
import re

search_terms = ["slide", "carousel", "marche_slideshow_images", "Hero"]
src_dir = r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src"

results = []
for root, dirs, files in os.walk(src_dir):
    for file in files:
        if file.endswith((".tsx", ".ts")):
            path = os.path.join(root, file)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
            for term in search_terms:
                if term in content:
                    results.append(f"{file} contains '{term}'")

with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\scratch\carousel_search.txt", "w", encoding="utf-8") as out_f:
    out_f.write("\n".join(set(results)))
print("Search done")
