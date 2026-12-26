"""Build the three interactive sections and standalone Skill archive from source."""
import json, zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
def read(name):
    return (root/'src'/name).read_text(encoding='utf-8')
def package():
    folder=root/'skill'
    dest=root/'downloads/financial-check.zip'
    layout=json.loads((folder/'layout.json').read_text('utf-8'))
    parts={}
    for n in layout:
        assert n.startswith('check-financial-reports/') or n in ['财报原件/','第一步：复制这段提示词.txt']
        parts[n]=b'' if n.endswith('/') else (folder/('start.txt' if n.startswith('第一步') else n)).read_bytes()
    if dest.exists():
        with zipfile.ZipFile(dest) as z:
            if z.namelist()==layout and all(z.read(n)==data for n,data in parts.items()):
                return
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as z:
        for name,data in parts.items():
            z.writestr(name,data)
package()
values=json.loads(read('data.json'))
css='\n'.join(read(n+'.css') for n in ('base','style','quick','four','game','shop'))
js='\n'.join(read(n+'.js') for n in ('base','motion','walk','quick','game','shop','control'))
out=read('template.html').replace('@@game',read('game.html')).replace('@@css',css).replace('@@js',js)
for key in ('old','refs'):
    out=out.replace('@@'+key,json.dumps(values[key],ensure_ascii=False))
assert '@@' not in out
(root/'index.html').write_bytes(out.encode())
print('Built',len(out),'characters')
