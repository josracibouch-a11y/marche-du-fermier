with open(r"c:\Users\meagh\Downloads\personal-cloud-drive\marche-du-fermier\src\components\Portal.tsx", "r", encoding="utf-8") as f:
    lines = f.readlines()

for idx, line in enumerate(lines):
    if "const [slideshowImages" in line or "marche_slideshow_images" in line:
        print(f"Line {idx+1}: {line.strip()}")
        # print 15 lines after
        for j in range(idx+1, min(len(lines), idx + 20)):
            print(f"  {j+1}: {lines[j].strip()}")
        print("="*40)
