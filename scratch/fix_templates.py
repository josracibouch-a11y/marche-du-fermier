def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace escaped template strings and escaped backticks
    fixed = content.replace('\\${', '${').replace('\\`', '`')
    
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(fixed)
    print(f"Fixed {filepath}")

fix_file('c:/Users/meagh/Downloads/personal-cloud-drive/marche-du-fermier/src/components/POS.tsx')
fix_file('c:/Users/meagh/Downloads/personal-cloud-drive/marche-du-fermier/src/components/Portal.tsx')
