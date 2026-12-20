"""Builds src/data/library.json from the exercise tables in the UAP BRD (section 7).

Run: python3 packages/uap/scripts/build-library.py path/to/uap-brd.md
Keeps names, groups, GIF/page links and video links. Cues live in src/data/cues.ts (our own words).
"""
import json, re, sys, pathlib

src = pathlib.Path(sys.argv[1]).read_text()
sec = src.split('## 7.')[1].split('## 8.')[0]
group = None
out = []
link = re.compile(r'\[(GIF|Page|Watch|Search YouTube)\]\(([^)]+)\)')
for line in sec.splitlines():
    if line.startswith('### '):
        group = line[4:].strip().lower().split()[0]  # lower, upper, core, plyometric, saq
        continue
    if not line.startswith('| ') or line.startswith('| Exercise') or line.startswith('|---'):
        continue
    cells = [c.strip() for c in line.strip('|').split(' | ')]
    if len(cells) < 4:
        continue
    name_cell, _used, gif_cell, video_cell = cells[:4]
    aliases = re.findall(r'"([^"]+)"', name_cell)
    name = re.sub(r'\s*\(also .*\)$', '', name_cell).strip()
    entry = {'name': name, 'group': group}
    if aliases:
        entry['aliases'] = aliases
    g = link.search(gif_cell)
    if g:
        m = re.search(r'\)\s*(same|close):\s*(.+)$', gif_cell)
        entry['media'] = {
            'kind': 'gif' if g.group(1) == 'GIF' else 'page',
            'url': g.group(2),
            'match': m.group(1) if m else 'close',
            'shows': (m.group(2).strip() if m else ''),
        }
    v = link.search(video_cell)
    if v:
        entry['video'] = {'url': v.group(2), 'confirmed': v.group(1) == 'Watch'}
    out.append(entry)

dest = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'data' / 'library.json'
dest.write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
print(f'{len(out)} exercises → {dest}')
