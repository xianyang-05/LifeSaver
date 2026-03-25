import os

directories = [
    r'c:\Users\User\Documents\LifeSaver\components',
    r'c:\Users\User\Documents\LifeSaver\app',
    r'c:\Users\User\Documents\LifeSaver\lib'
]

def replace_in_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    new_content = content
    # Exact case replacements to preserve camelCase and PascalCase
    new_content = new_content.replace('AmphiBot', 'Boat')
    new_content = new_content.replace('amphibot', 'boat')
    
    new_content = new_content.replace('Robot', 'Boat')
    new_content = new_content.replace('robot', 'boat')
    new_content = new_content.replace('ROBOT', 'BOAT')

    if content != new_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {filepath}")

for directory in directories:
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith('.ts') or file.endswith('.tsx'):
                replace_in_file(os.path.join(root, file))
