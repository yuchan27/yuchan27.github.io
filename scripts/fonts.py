"""Cut the typefaces down to the characters the site uses.

Needs `pip install fonttools brotli` and a folder with these files from
github.com/google/fonts: Newsreader, HankenGrotesk, ChironSungHK, ChironHeiHK (.ttf).
Usage: python scripts/fonts.py <folder>
Run it after adding Chinese copy; `npm test` fails if a character is missing.
"""
import pathlib, subprocess, sys, tempfile
root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1])
text = (root / 'src/content.mjs').read_text('utf8') + (root / 'scripts/build.mjs').read_text('utf8') + (root / '404.html').read_text('utf8')
latin = ''.join(map(chr, range(0x20, 0x7F))) + '\u00a0’‘“”–…©'
cjk = ''.join(sorted({c for c in text if ord(c) > 0x2E7F} | set('，。、；：？！「」《》（）｜')))
for name, out, chars, axes in (
    ('Newsreader', 'newsreader', latin, ['wght=300', 'opsz=72']),
    ('HankenGrotesk', 'hanken-grotesk', latin, ['wght=400:600']),
    ('ChironSungHK', 'chiron-sung', cjk, ['wght=300']),
    ('ChironHeiHK', 'chiron-hei', cjk, ['wght=350:600']),
):
    with tempfile.TemporaryDirectory() as tmp:
        cut = f'{tmp}/cut.ttf'
        subprocess.run(['pyftsubset', src / f'{name}.ttf', f'--text={chars}', '--layout-features=kern,liga,locl,mark,ccmp', f'--output-file={cut}'], check=True)
        subprocess.run(['fonttools', 'varLib.instancer', '-q', cut, *axes, '-o', f'{tmp}/one.ttf'], check=True)
        subprocess.run(['pyftsubset', f'{tmp}/one.ttf', '--unicodes=*', '--flavor=woff2', '--layout-features=*', f'--output-file={root}/assets/fonts/{out}.woff2'], check=True)
(root / 'assets/fonts/cjk-glyphs.txt').write_text(cjk, 'utf8')
