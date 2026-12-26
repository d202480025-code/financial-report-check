"""Render local evidence into one portable HTML. Python 3.9+, stdlib only."""
import csv, datetime, json, re, sys
from pathlib import Path
from urllib.parse import urlsplit
from html import escape
root=Path(__file__).resolve().parents[1]
def require(ok,msg):
    if not ok: raise ValueError(msg)
def obj(pairs):
    require(len(dict(pairs))==len(pairs),'JSON 键重复')
    return dict(pairs)
def e(v):
    require(isinstance(v,str) and v.strip(),'字段须为非空文本')
    return escape(v.strip())
def render(d):
    a=root/'assets'
    with (a/'coverage.csv').open(encoding='utf-8-sig') as f: table=list(csv.DictReader(f))
    ids=[r['方法ID'] for r in table]
    require(len(ids)==len(set(ids))==100,'百项底表异常')
    c=d['checks']; issues=d['issues']; src=d['sources']
    require(not set(c).difference(ids),'检查编号错误')
    cut=datetime.date.fromisoformat(d['date'])
    for key,(title,date,url) in src.items():
        require(re.fullmatch(r'[A-Z]\d+',key),'来源编号错误')
        if date!='本地':require(datetime.date.fromisoformat(date)<=cut,'来源晚于截止日 '+key)
        if url:
            u=urlsplit(url)
            require(u.scheme=='https' and u.hostname and not u.username and not u.password and not u.fragment and not re.search(r'[\s\\]',url),'请使用无片段的公开 HTTPS 地址')
    def refs(s):
        out=[]
        for t in s.split():
            key,sep,loc=t.partition(':')
            require(key in src and sep and loc,'来源缺失或未定位 '+t)
            name,date,url=src[key]
            pg=re.fullmatch(r'(\d+)(?:-(\d+))?',loc)
            if pg:require(int(pg[1])>0 and int(pg[2] or pg[1])>=int(pg[1]),'页码错误')
            pos='PDF '+loc+' 页' if pg else loc
            text=e(f'{key} · {name} · {pos} · {date}')
            if url:
                link=e(url)+('#page='+pg[1] if pg else '')
                out.append(f'<a href="{link}" target="_blank" rel="noopener noreferrer">{text} ↗</a>')
            else:out.append('<span>'+text+' · 仅本地</span>')
        return '<div class="refs">'+''.join(out)+'</div>'
    states='未决 已解释 资料不足 未发现 不适用 未查 部分核查 已解释部分'.split()
    count=dict.fromkeys(states,0)
    byq={i:[] for i in issues}
    questions=['谁有压力，差多少才达标？', '账上的钱能用吗？', '赚到的钱收回来了吗？', '货真的交了吗？', '库存和成本对得上吗？', '今天花的钱摊到了哪几年？', '这笔现金从哪来，算在哪一期？', '和同行比，效率差在哪？', '生意跟谁做，还有谁的债要还？', '今年和去年用的是同一把尺子吗？']
    groups={}
    for row in table:
        k=row['方法ID']
        s,why,ref,q,step=c.get(k,['未查','未收到此项记录','','','重新打开该项规则并补查。'])
        require(s in states and (s!='未决' or q.strip()),'状态或疑点编号缺失 '+k)
        if s in ['未决','已解释','已解释部分','未发现','部分核查']:require(ref.strip(),'缺证据定位 '+k)
        count[s]+=1
        links=''
        for n in q.split():
            require(n in issues,'未知疑点 '+n)
            byq[n].append(k)
            links+=f' <a href="#{e(n)}">{e(n)}</a>'
        g=groups.setdefault(row['检查顺序'],[])
        g.append(f'<details id="{k}" class="check" data-s="{s}"><summary><span class="badge">{s}</span>{k}　{e(row["检查内容"])}</summary><p>{e(why)}</p><p><b>下一步</b>　{e(step)}{links}</p>{refs(ref)}</details>')
    def block(title,txt):return f'<h4>{e(title)}</h4><p>{e(txt)}</p>'
    nav=[];cards=[]
    for n,t in sorted(issues.items(),key=lambda x:'高中低'.index(x[1]['priority'])):
        require(re.fullmatch('Q[0-9]{3,}',n) and byq[n] and t['priority'] in ['高','中','低'],'无关联检查或优先级不符 '+n)
        label=e(n)+'　'+{'高':'优先查','中':'值得查','低':'可跟踪'}[t['priority']]
        title=e(t['title'])
        nav.append(f'<a class="entry" href="#{n}"><b>{label}</b><span>{title}</span><i>↘</i></a>')
        body=block('为什么值得查',t['impact'])
        require(isinstance(t['evidence'],list) and t['evidence'] and isinstance(t['steps'],list) and len(t['steps'])>=2,'需要证据和具体调查步骤 '+n)
        facts=[]
        for text,ref in t['evidence']:
            require(ref.strip(),'缺少证据 '+n)
            facts.append(f'<div class="fact"><p>{e(text)}</p><details class="source"><summary>查原页 · {len(ref.split())} 处</summary>{refs(ref)}</details></div>')
        body+=facts[0]
        body+=block('正常解释与已找到的反证',t['counter'])+block('还缺什么',t['gap'])
        body+='<h4>按这个顺序继续查</h4><ol>'+''.join('<li>'+e(v)+'</li>' for v in t['steps'])+'</ol>'
        body+='<div class="pair"><div>'+block('疑点减弱',t['down'])+'</div><div>'+block('更值得查',t['up'])+'</div></div>'
        more='<h4>其余证据与计算</h4>'+''.join(facts[1:]) if len(facts)>1 else ''
        prompt=e(f'复核 {d["company"]} {n}，沿用 {d["date"]}（{d["zone"]}）截止口径。{t["ask"]} 请查原页、列算式和反证，缺资料时说明影响。保留全报告及编号，另存带变更记录的新版 HTML。')
        trace=' '.join(f'<a href="#{k}">{k}</a>' for k in byq[n])
        cards.append(f'<details id="{n}" class="issue"><summary><small>{label}</small><strong>{title}</strong></summary><div class="inner">{body}<div class="ask"><button class="copy">复制追问</button><b>交给 Agent 继续查</b><p>{prompt}</p></div>{more}<div class="trace">关联检查　{trace}　<a href="#list">回目录 ↑</a></div></div></details>')
    def notes(items):
        return ''.join(f'<details><summary>{e(name)}</summary><p>{e(text)}</p>{refs(ref)}</details>' for name,text,ref in items)
    require(len(groups)==10 and d['pressures'] and d['notes'],'请交代动机、范围与分析')
    warn=count['未查']
    note=f'尚有 {warn} 项未查，以下为阶段结果。' if warn else '100 项均有记录，证据是否充分请看分项。'
    if not nav:nav=['<p>现有材料未形成可单列的未决疑点。请先核对资料缺口，不能据此排除风险。</p>']
    if len(nav)>3:
        nav=nav[:3]+[f'<details class="more"><summary>其余 {len(nav)-3} 个问题</summary>'+''.join(nav[3:])+'</details>']
    buttons=''.join(f'<button data-filter="{s}">{s} {v}</button>' for s,v in count.items() if v)
    checks=''.join('<section class="group"><h3>'+e(g[0]+' '+questions[j])+'</h3>'+''.join(v)+'</section>' for j,(g,v) in enumerate(groups.items()))
    sub=dict(COMPANY=e(d['company']),DATE=e(d['date']+' · '+d['zone']),VERSION=e(d['version']),LEAD=e(d['lead']),SCOPE=e(d['scope']),WARN=note,NUM=str(len(issues)),GAP=str(count['资料不足']),PRESS=notes(d['pressures']),INDEX=''.join(nav),CARDS=''.join(cards),NOTES=notes(d['notes']),BUTTONS=buttons,CHECKS=checks,CHANGE=e(d['changes']))
    return re.sub(r'@@([A-Z]+)@@',lambda m:sub[m[1]],(a/'report.html').read_text('utf8'))
if __name__=='__main__':
    inp,out=map(Path,sys.argv[1:])
    require(out.suffix.lower()=='.html','输出扩展名必须为 .html')
    dest=out.resolve()
    require(not out.is_symlink() and root not in dest.parents and '财报原件' not in dest.parts,'不能写入技能或原件')
    data=json.loads(inp.read_text('utf-8-sig'),object_pairs_hook=obj)
    result=render(data).encode('utf8')
    with out.open('xb') as f:f.write(result)
    require(out.read_bytes()==result,'文件回读不一致')
    print('OK',len(data['issues']),len(data['checks']),len(result))
