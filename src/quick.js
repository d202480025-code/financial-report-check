let mbStep=0,labMode=false;
const mbRefs=['2019-11-02/1207060769','2020-04-22/1207550635','2024-09-03/1221114586','2025-04-24/1223244539'].map(u=>'https://static.cninfo.com.cn/finalpage/'+u+'.PDF');
function revealMB(k){
 mbStep=k;
 $('mbAnswer').innerHTML=[
 `<div class="fact"><b>2020 年 4 月　原报</b><span>赚了 <strong>1,525.37 万</strong>，只高出 25.37 万。靠得近，够下结论吗？　${ext(mbRefs[1]+'#page=3','原公告 p.3')}</span></div>`,
 `<div class="fact"><b>2025 年 4 月　回看</b><span>同一年的利润变为 <strong>亏损 270.04 万</strong>，低于门槛 1,770.04 万。　${ext(mbRefs[3]+'#page=3','后续公告 p.3')}</span></div><details><summary>为什么另一份公告写亏损 371.59 万？</summary><p>${ext(mbRefs[2]+'#page=6','2024 年 9 月更正公告 p.6')} 列出当时的更正数 −371.59 万。这里采用 2025 年 4 月披露的完成情况表。两个版本不能混算，差额原因还要查调整明细。</p></details>`,
 `<div class="callout"><b>先找原始证据，再看处分对象。</b><p>${ext('https://www.csrc.gov.cn/jiangsu/c103902/c7567748/content.shtml','江苏证监局行政处罚决定')} 认定，为完成承诺，闽保信息等在合同未实际履行时虚增收入和利润，导致恒久科技定期报告虚假记载。</p><p>${ext('https://reportdocs.static.szse.cn/UpFiles/zqjghj/sup_jghj_0001948D24CAFE3FE534F5AD59780E3F.pdf#page=2','深交所公开谴责 p.1–2')} 针对林章威未履行补偿义务。仅凭刚过线，最多先去查验收、交付和独立回款。</p></div>`
 ].slice(0,k).join('')+(k<3?`<button class="primary" id="mbMore">${['当年报了多少？','后来还是盈利吗？','监管究竟查到了什么？'][k]} →</button>`:'')+(k?'<button id="mbReset">重新猜</button>':'');
 if($('mbMore'))$('mbMore').onclick=()=>{labMode=false;part=6+k;revealMB(k+1);view('mb',true)};
 if($('mbReset'))$('mbReset').onclick=()=>{labMode=false;part=5;revealMB(0)};
 sync()
}
function setBonus(v){
 $('profit').value=v;motivation(stress,mStep);select('bonusPick',[299,300].indexOf(+v))
}
all('#bonusPick button').forEach((b,i)=>b.onclick=()=>{part=1+i;labMode=false;setBonus(299+i)});
$('profit').oninput=e=>{labMode=false;part=+e.target.value>=300?2:+e.target.value===299?1:0;setBonus(e.target.value)};
$('restore').onclick=()=>{part=0;labMode=false;setBonus(100)};
