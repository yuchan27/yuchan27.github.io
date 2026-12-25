"""Subset the two typefaces to the characters the site uses.

Needs: pip install fonttools brotli, and the source files from
github.com/google/fonts (ofl/nationalpark, ofl/chirongoroundtc).
Usage: python scripts/fonts.py NationalPark.ttf ChironGoRoundTC.ttf
Run it after adding Chinese copy; `npm test` fails if a character is missing.
"""
import pathlib, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
text = (root / 'src/content.mjs').read_text('utf8') + (root / 'scripts/build.mjs').read_text('utf8')
latin = ''.join(map(chr, range(0x20, 0x7F))) + '\u00a0’‘“”–…©'
cjk = ''.join(sorted({c for c in text if ord(c) > 0x2E7F} | set('，。、；：？！「」《》（）｜')))
for src, out, chars in ((sys.argv[1], 'national-park', latin), (sys.argv[2], 'chiron-goround-tc', cjk)):
    subprocess.run(['pyftsubset', src, f'--text={chars}', '--flavor=woff2', '--layout-features=kern,liga,locl,mark,palt,ccmp',
                    f'--output-file={root}/assets/fonts/{out}.woff2'], check=True)
(root / 'assets/fonts/cjk-glyphs.txt').write_text(cjk, 'utf8')
