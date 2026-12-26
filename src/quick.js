const book=@@book, sources=@@sources, peers=@@peers;
let sampleURL;
all('[data-report]').forEach(b=>{
 if(!book){b.hidden=true;return}
 b.onclick=()=>{
  if(!sampleURL){sampleURL=URL.createObjectURL(new Blob([Uint8Array.from(atob(book),c=>c.charCodeAt(0))],{type:'text/html;charset=utf-8'}));$('frame').src=sampleURL}
  $('viewer').showModal();
 }
});
$('closeReport').onclick=()=>$('viewer').close();
$('toQ').onclick=()=>{study(0);view('study',true)};
$('own').onclick=()=>{location.hash='reports';setTimeout(()=>{view('try',true);$('company').focus({preventScroll:true})},100)};
$('company').oninput=()=>$('made').hidden=true;
$('make').onclick=()=>{
 let v=$('company').value.trim();
 if(!v){$('company').focus();msg('先输入公司名或代码');return}
 $('request').textContent=`请用已加载的工具核查「${v}」。先确认主体和代码，按实际查询时点核对公开原件，输出一份可用浏览器打开的完整 HTML 报告。`;
 $('made').hidden=false;view('made')
};
$('company').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('make').click()};
const sourceLinks=items=>items.map(([i,p,t])=>ext(sources[i]+'#page='+p,t+' p.'+p)).join('　');
$('sampleLinks').innerHTML=sourceLinks([[31,110,'应收'],[31,114,'收入']]);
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
const samples=[
 ['年收入只增长 4.49%，应收涨了多少？','2024 年末应收净额','2.31 亿','2025 年末应收净额','5.89 亿','先算增幅，再看这笔钱相当于几天的收入。','应收净额 +154.62%　｜　期末天数 0.61 → 1.49 天','期末应收净额 ÷ 全年营业收入 × 365。用全部收入代替赊销额，天数仍短。2026 年一季度末应收 7.75 亿，上年同期 2.30 亿。','客户结构或账期可能改变。按新增大客户核对合同、期后银行回款和付款人。若按约收齐，收款风险的疑点就减弱。',[[300,129,'2024 应收'],[300,133,'2024 收入'],[31,110,'2025 应收'],[31,114,'2025 收入'],[31,171,'账龄'],[230,5,'2025 一季'],[1,5,'2026 一季']]],
 ['员工持股计划要达标，第四季还差多少？','首期收入门槛','均值 × 112%','2025 前三季收入','1,117.90 亿','三项计划看经审计的合并营业收入，基数是 2022 至 2024 年平均值。','门槛 1,394.90 亿 − 前三季 1,117.90 亿 ≈ 277.00 亿','实际第四季 323.55 亿。全年 1,441.45 亿，高出 46.55 亿。经营者、奋斗者、骨干员工计划首期份额依次为 40%、40%、50%，个人条件另核。','是否全靠饲料原料业务才过线？固定基数，假设该业务改按毛利列示，减掉成本 33.36 亿，仍高出 13.19 亿。这只是试算。要查货物控制权，统一历年口径，不能据此认定会计处理有误。',[[177,16,'经营者'],[174,15,'奋斗者'],[169,15,'骨干员工'],[154,1,'过户'],[322,142,'2022'],[319,139,'2023'],[300,133,'2024'],[145,8,'前三季'],[31,114,'全年'],[30,89,'原料成本']]],
 ['全年卖货多收了钱，第四季也一样吗？','全年销售收现同比','+92.68 亿','第四季销售收现同比','先猜方向','全年累计数减去前三季累计数。两个年份都这样算。','2024 第四季 409.67 亿 → 2025 第四季 336.82 亿','销售收现减少 72.85 亿。同期经营净现金流减少 68.89 亿，其他收付款抵消了一部分。销售收现只是经营流入的一项。','先对照售价、销量、账期和跨期结算，再核重分类。其他经营收款按差额倒推曾为负，不能当作单季实际负收款。若量价和付款节奏解释了变化，就降低疑点优先级。',[[300,137,'2024 全年'],[316,10,'2024 前三季'],[31,118,'2025 全年'],[145,9,'2025 前三季'],[145,10,'净额']]]
];
let qi=0,qk=0;
function study(i,k=0){
 intro=false;qi=i;qk=k;tail=0; select('qTabs',i);
 const [title,l,a,r,b,p,h,detail,follow,links]=samples[i];
 $('qBody').innerHTML=`<h2>${title}</h2><div class="pair"><div>${l}<strong>${a}</strong></div><span>→</span><div>${r}<strong>${k&&i===2?'−72.85 亿':b}</strong></div></div><p>${p}</p>
 ${k?`<div class="equation">${h}</div><p>${detail}</p><details><summary>用原数复算 · 金额单位为元</summary><p>${['(588,644,078.00 ÷ 231,188,535.57 − 1) × 100% ≈ 154.62%。同期营业收入从 137,946,892,076.87 增至 144,144,965,371.68。','(124,826,212,177.74 + 110,860,727,714.40 + 137,946,892,076.87) ÷ 3 × 112%。全年收入 144,144,965,371.68，减前三季 111,790,004,878.72。','2024 年 139,571,501,962.38 − 98,604,777,768.48 = 40,966,724,193.90。2025 年 148,839,803,701.86 − 115,157,711,555.67 = 33,682,092,146.19。'][i]}</p></details>`:''}
 ${k===2?`<div class="callout" id="follow">${follow}</div>`:''}
 ${!k&&i===2?'<div class="actions" id="qVote"><button>更多</button><button>更少</button><button>差不多</button></div>':k<2?`<button class="primary" id="qMore">${k?'什么证据能改变判断？':'展开复算'} →</button>`:''} ${k?'<button id="qReset">重来</button>':''}
 <p class="refs">${sourceLinks(links)}</p>`;
 if($('qMore'))$('qMore').onclick=()=>{study(i,k+1);view(k?'follow':'study',!k)};
 if($('qReset'))$('qReset').onclick=()=>study(i);
 all('#qVote button').forEach((b,j)=>b.onclick=()=>{study(i,1);msg(['你猜更多','你猜更少','你猜差不多'][j]+'，实际少收了 72.85 亿')});
 sync()
}
all('#qTabs button').forEach((b,i)=>b.onclick=()=>study(i));
$('peerTable').innerHTML='<div><b>公司</b><b>营业收入</b><b>经营净额</b><b>净额 / 收入</b></div>'+peers.map(([n,a,b,x,y,r])=>{let [name,,url]=reports.find(([nn],j)=>j%2&&nn.startsWith(n));return `<div><span>${name}</span><span>${ext(url+'#page='+a,x)}</span><span>${ext(url+'#page='+b,y)}</span><b>${r}</b></div>`}).join('');