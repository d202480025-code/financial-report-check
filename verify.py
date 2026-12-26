"""Check local delivery files without network access or third-party packages."""
import base64
import hashlib
import json
import zipfile
from pathlib import Path

root = Path(__file__).resolve().parent
text = (root/'index.html').read_text('utf-8')
assert text.count('<section id=')==3
assert '@@' not in text
assert all(n not in text for n in ['四份审计原页','四章知识卡','实战牧原','id="reports"','id="cases"','data-file=','id="company"'])
assert all(t in text for t in ['id="game"','id="lab"','id="motive"'])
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
guide=(root/'cards/guide.md').read_text('utf-8')
assert '实战牧原' not in guide and '财报原件' in guide
assert '第一步：复制这段提示词.txt' in guide
print('Verified 3 sections, Markdown cards, Skill archive and 20 reports.')
