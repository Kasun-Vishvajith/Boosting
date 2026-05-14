import os

def build():
    with open('index.html', 'w', encoding='utf-8') as f:
        f.write('<!DOCTYPE html>\n<html lang="en">\n<head>\n')
        f.write(open('parts/meta.html', encoding='utf-8').read())
        f.write('<style>\n')
        if os.path.exists('parts/style.css'):
            f.write(open('parts/style.css', encoding='utf-8').read())
        f.write('</style>\n</head>\n<body>\n')
        if os.path.exists('parts/body.html'):
            f.write(open('parts/body.html', encoding='utf-8').read())
        f.write('\n<script>\n')
        if os.path.exists('parts/script.js'):
            f.write(open('parts/script.js', encoding='utf-8').read())
        f.write('</script>\n</body>\n</html>')

if __name__ == "__main__":
    build()
    print("Build complete.")
