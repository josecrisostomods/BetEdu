import os
import shutil

def rename_directories_and_files(directory):
    # Rename 'betedu' folders to 'edubet'
    for root, dirs, files in os.walk(directory, topdown=False):
        if 'node_modules' in root or '.git' in root or 'target' in root:
            continue
        for name in dirs:
            if 'betedu' in name:
                old_path = os.path.join(root, name)
                new_path = os.path.join(root, name.replace('betedu', 'edubet'))
                os.rename(old_path, new_path)
                print(f"Renamed dir: {old_path} -> {new_path}")
            elif 'BetEdu' in name:
                old_path = os.path.join(root, name)
                new_path = os.path.join(root, name.replace('BetEdu', 'EduBet'))
                os.rename(old_path, new_path)
                print(f"Renamed dir: {old_path} -> {new_path}")

def replace_in_files(directory, search_str, replace_str, search_str_lower, replace_str_lower):
    for root, dirs, files in os.walk(directory):
        if 'node_modules' in root or '.git' in root or 'target' in root:
            continue
        for file in files:
            if file.endswith(('.js', '.jsx', '.css', '.html', '.md', '.java', '.xml', '.yml', '.properties', '.sql', '.py')):
                filepath = os.path.join(root, file)
                if file == 'rename_edubet.py': continue
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    new_content = content.replace(search_str, replace_str)
                    new_content = new_content.replace(search_str_lower, replace_str_lower)
                    
                    if new_content != content:
                        with open(filepath, 'w', encoding='utf-8') as f:
                            f.write(new_content)
                        print(f'Updated: {filepath}')
                except Exception as e:
                    pass

replace_in_files(r'c:\Users\Usuario\Downloads\BetEdu', 'BetEdu', 'EduBet', 'betedu', 'edubet')
rename_directories_and_files(r'c:\Users\Usuario\Downloads\BetEdu')
