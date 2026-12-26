"""Check local delivery files without network access or third-party packages."""
import base64
import hashlib
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent
text = (root/'index.html').read_text('utf-8')
assert text.count('<section id=') == 4
assert '@@' not in text
files = json.JSONDecoder().raw_decode(text.split('files=',1)[1])[0]
expected = {'财务造假分析工具-HTML报告版.zip':'downloads/financial-check.zip',
            '四章知识卡.pdf':'cards/guide.pdf','审计意见原页.pdf':'downloads/audit-pages.pdf'}
expected.update({f'材料{i}.txt':f'cases/{i}.txt' for i in [51,87,64,28,43]})
assert set(files)==set(expected)
for name, path in expected.items():
    assert base64.b64decode(files[name],validate=True)==(root/path).read_bytes()
sample = json.JSONDecoder().raw_decode(text.split('const book=',1)[1])[0]
assert base64.b64decode(sample)==(root/'downloads/muyuan.html').read_bytes()
with zipfile.ZipFile(root/'downloads/financial-check.zip') as z:
    assert z.testzip() is None
    assert set(n.split('/')[0] for n in z.namelist())=={'财报原件','check-financial-reports','第一步：复制这段提示词.txt'}
    assert z.getinfo('财报原件/').is_dir()
    assert z.namelist()==json.loads((root/'skill/layout.json').read_text('utf-8'))
    for n in z.namelist():
        if not n.endswith('/'):
            assert z.read(n)==(root/'skill'/('start.txt' if n.startswith('第一步') else n)).read_bytes()
sums=(root/'reports/SHA256SUMS').read_text('utf-8').splitlines()
assert len(sums)==20
for line in sums:
    digest,name=line.split('  ')
    assert hashlib.sha256((root/'reports'/name).read_bytes()).hexdigest()==digest
cards,refs=json.loads((root/'cards/knowledge.json').read_text('utf-8'))
assert len(cards)==32
assert [sum(c[0]==i for c in cards) for i in range(4)]==[7,12,7,6]
assert all(refs[k].startswith(('http://','https://')) for c in cards for k in c[-1].split('|') if k)
print('Verified 4 chapters, 32 cards, 8 downloads, HTML example, Skill sources and 20 reports.')
