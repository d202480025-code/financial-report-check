import json,pathlib,html,re,pymupdf as pdf
from playwright.sync_api import sync_playwright
P=pathlib.Path
import os
os.chdir(P(__file__).resolve().parent)
cards,u=json.loads(P('knowledge.json').read_text('utf8'))
nav=['01 基础与两本书','02 包子铺','03 历史复盘','04 实战牧原']
starts=[next(i for i,v in enumerate(cards,1) if v[0]==j) for j in range(4)]
s="""<!doctype html><html lang=zh><meta charset=utf-8><title>先胜后战 01 · 财报知识提示卡</title><style>
@page{size:900px 1200px;margin:0}*{box-sizing:border-box}body{margin:0;color:#1c3333;background:#fbfaf5;font:32px 'Microsoft YaHei';-webkit-print-color-adjust:exact}
section{width:900px;height:1200px;padding:45px 55px;position:relative;break-after:page}section:last-child{break-after:auto}
header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:12px}header{font-size:22px;color:#156457;font-weight:700}
a{text-decoration:none;color:inherit}nav{margin:17px 0 22px}nav a{flex:1;background:#e7eee7;font-size:21px;text-align:center;padding:10px 0;border-radius:6px}.on{background:#0b6258;color:white}
h1{font-size:44px;line-height:1.3;margin:0 0 14px}small{display:block;font-size:24px;color:#66726a;margin-bottom:18px}
article{padding:.39em 0;border-top:1px solid #d7ded4;line-height:1.39}strong{display:block;color:#086557;font-size:.85em;margin-bottom:3px}
aside{font-size:26px;background:#f7ebdb;color:#714115;padding:16px 20px;border-left:6px solid #bb6b34;line-height:1.39}
footer{position:absolute;bottom:36px;left:55px;right:55px;font-size:20px;color:#34665e}footer a{margin-right:17px;text-decoration:underline}footer b{margin-left:auto}

article{white-space:pre-line}h1{font-size:39px}footer a{margin-right:12px}
.twins{display:grid;grid-template-columns:1fr 1fr;gap:15px 16px;margin-top:5px}
.twins div{background:#e5f0e9;border-radius:12px;padding:17px 16px;white-space:pre-line;font-size:.91em;line-height:1.5}
.twins div:nth-child(even){background:#e5eef6;color:#193b57}
.twins div:nth-child(-n+2){background:#126256;color:white;font-size:.81em;font-weight:700}
.twins div:nth-child(2){background:#2c5271}
.twins div:nth-child(5),.twins div:nth-child(6){font-variant-numeric:tabular-nums;font-size:.81em;line-height:1.94;font-weight:bold}
.twins aside{grid-column:span 2}
</style>"""
md='# 先胜后战 01 · 财报知识提示卡\n\n'
for i,(n,title,sub,*tail) in enumerate(cards,1):
 rows=tail[:-2];key,src=tail[-2:];links=src.split('|') if src else []
 extra={1:[(2,'审计意见'),(3,'四份原报'),(7,'两本书')],3:[(7,'两本书')],8:[(9,'真账'),(11,'两案对照')],9:[(10,'门槛'),(11,'对照')],11:list(enumerate(['赊销','收现','预收','成本','费用','折旧','债务','关联'],12)),20:[(21,'康美'),(22,'康得新'),(23,'恒大'),(24,'獐子岛与安然'),(25,'十问')],27:[(29,'应收'),(30,'门槛'),(31,'收现')]}.get(i,[(9,'真账'),(11,'对照')] if 12<=i<=19 else [])
 if i in starts:md+=f'# {nav[n]}\n\n'
 shortcuts=''.join(f'<a href="#p{a}">{b}</a>' for a,b in extra)
 md+=f'## {i:02}　{title}\n\n{sub}\n\n'
 s+=f'<section id="p{i}"><header><span>先胜后战　/　01</span><span>{nav[n]}　　 {i:02} / {len(cards)}</span></header><nav>'
 for x,lab in enumerate(nav):s+=f'<a class="{"on" if n==x else ""}" href="#p{starts[x]}">{lab}</a>'
 s+=f'</nav><h1>{title}</h1><small>{sub}</small><main>'
 if i==11:s=s[:-6]+"<main class=twins>"
 if i==11:
  md+="|"+rows[0][0]+"|"+rows[0][1]+"|\n|---|---|\n"
  for j,(a,b) in enumerate(rows):
   if j:md+='|'+a.replace('\n','<br>')+'|'+b.replace('\n','<br>')+'|\n'
   for q,val in enumerate((a,b)):
    s+=('<div><a href="#p'+str(12+q)+'">'+val+'</a></div>' if j==0 else '<div>'+val+'</div>')
  md+='\n'
  rows=[]
 for h,t in rows:
  jump={2:[4,5,6]}
  pos=[x[0] for x in rows].index(h)
  label=f'<a href="#p{jump[i][pos]}">{h}</a>' if i==2 and pos<3 else h
  s+=f'<article><strong>{label}</strong>{t}</article>'
  md+=f'**{h}**　{t}\n\n'
 s+=f'<aside>{key}</aside></main><footer><div>'+shortcuts+''.join(f'<a href="{u[q]}">{q}</a>' for q in links)+'</div><b><a href="#p'+str(i%len(cards)+1)+'">'+('下一页 →' if i<len(cards) else '回到首页')+'</a></b></footer></section>'
 md+='> '+key+'\n\n'+'　'.join(f'[{q}]({u[q]})' for q in links)+'\n\n'
name='legacy-guide'
P(name+'.md').write_bytes(md.encode('utf8'))
with sync_playwright() as pw:
 b=pw.chromium.launch();page=b.new_page(viewport=dict(width=900,height=1200));page.set_content(s);page.emulate_media(media='print')
 print(page.evaluate("""() => Array.from(document.querySelectorAll("main")).map(m=>{let f=34;do{m.style.fontSize=f+"px";f-=0.5}while(m.getBoundingClientRect().bottom>m.nextSibling.getBoundingClientRect().top-20&&f>=23);return [f+.5,m.nextSibling.getBoundingClientRect().top-m.getBoundingClientRect().bottom]})"""))
 page.pdf(path=name+'.pdf',prefer_css_page_size=True,print_background=True);b.close()
f=pdf.open(name+'.pdf');assert len(f)==len(cards)
for i,pg in enumerate(f):
 ls=pg.get_links()
 assert all(0<=t['page']<len(f) for t in ls if 'page' in t)
 assert {v-1 for v in starts}.issubset({t.get('page') for t in ls})
 clean=lambda x:re.sub(r'\s+','',x)
 txt=clean(pg.get_text())
 for t in cards[i][1:-1]:
  assert clean(''.join(t)) in txt,(i,t)
print('verified',len(f))
