"""Build the single-file classroom from local source and verified attachments."""
import base64, json, zipfile, html
from pathlib import Path
root=Path(__file__).resolve().parent
def read(name):
    return (root/'src'/name).read_text(encoding='utf-8')
def encode(path):
    return base64.b64encode((root/path).read_bytes()).decode('ascii')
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
files={'财务造假分析工具-HTML报告版.zip':encode('downloads/financial-check.zip'),
       '审计意见原页.pdf':encode('downloads/audit-pages.pdf'),'四章知识卡.pdf':encode('cards/guide.pdf')}
for n in [64,28,87,51,43]:
    files[f'材料{n}.txt']=encode(f'cases/{n}.txt')
values=json.loads(read('data.json'))
values.update(files=files,book=encode('downloads/muyuan.html'))
css='\n'.join(read(n+'.css') for n in ('base','style','quick','four'))
js='\n'.join(read(n+'.js') for n in ('base','motion','walk','quick','control'))
out=read('template.html').replace('@@ask',html.escape(read('ask.txt'))).replace('@@css',css).replace('@@js',js)
for key,value in values.items():
    out=out.replace('@@'+key,json.dumps(value,ensure_ascii=False))
assert '@@' not in out
(root/'index.html').write_bytes(out.encode())
print('Built',len(out),'characters')
