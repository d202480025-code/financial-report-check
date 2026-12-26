'use strict';
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const questions=@@questions,old=@@old,reg=@@reg,reports=@@reports,nums=@@nums,files=@@files;
const ext=(u,label)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const nav=all('nav a');
function route(){
 if(location.hash==='#ten'){reviewMode=true;location.replace('#cases');setTimeout(()=>view('ten',true),100);return}
 let i=Math.max(0,nav.findIndex(a=>a.hash===location.hash));
 nav.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');$(a.hash.slice(1)).hidden=i!==j});
 $('prev').hidden=i===0;
 if(i){$('prev').href=nav[i-1].hash;$('prev').textContent='← '+nav[i-1].lastChild.textContent}
 let n=nav[(i+1)%4];$('next').href=n.hash;$('next').textContent=i===3?'回到起点 ↑':n.lastChild.textContent+' →';
 updateNext(i);document.title='先胜后战 01 · 财报快速筛查 ｜ '+nav[i].lastChild.textContent;
 window.scrollTo(0,0);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('hashchange',route);nav.forEach(a=>a.onclick=()=>{if(a.getAttribute('aria-current'))scrollTo(0,0)});
const names=['恒大地产','獐子岛','康得新','康美药业','安然'],years=[2020,2016,2017,2017,2000],pages=[45,70,72,94];
function docs(done){
 $('docs').innerHTML=pages.map((p,i)=>`<div class="doc">
 <svg viewBox="0 0 60 72" aria-hidden="true" fill="none" stroke="#ac9b7b" stroke-width="1.35" stroke-linejoin="round">
 <path fill="#fffef9" d="M7 3H39L52 16V66H7Z"/><path d="M39 3V16H52M14 17H29M14 25H45M14 32H45M14 39H35"/>
 <circle cx="41" cy="53" r="14" fill="${done?'#276e69':'#b5571e'}" stroke="none"/>
 ${done?'<path d="M34 53l5 5 9-11" stroke="white" stroke-width="2.5"/>':'<text x="41" y="60" text-anchor="middle" font-size="20" font-family="Georgia" fill="white" stroke="none">?</text>'}</svg>
 <b>${names[i]}</b><small>${years[i]} ${i?'年报':'债券年报'}</small>
 ${done?`<em>标准无保留意见</em><small>${ext(old[i]+'#page='+p,'第 '+p+' 页')}</small>`:''}</div>`).join('');
}
docs(false);
function select(box,i){all('#'+box+' button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))}
for(let i=0;i<=4;i++){
 const b=document.createElement('button');b.textContent=i+' 份';$('choices').append(b);
 b.onclick=()=>{select('choices',i);docs(true);$('result').hidden=false;$('result').innerHTML=`<b>${i===4?'猜对了。':'你选了 '+i+' 份。'}四份都是标准无保留意见。</b>会计师认为财务报表在所有重大方面公允反映了财务状况、经营成果和现金流量。审计提供合理保证，不能保证每笔交易都真实，也不能排除舞弊。别把内控审计意见当成财报审计意见。`}
}
let timer;
function msg(str){$('toast').textContent=str;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,2600)}
all('[data-copy]').forEach(b=>b.onclick=async()=>{
 const el=$(b.dataset.copy);
 try{await navigator.clipboard.writeText(el.textContent);msg('已复制到剪贴板')}
 catch{const r=document.createRange(),s=getSelection();r.selectNodeContents(el);s.removeAllRanges();s.addRange(r);
 try{if(document.execCommand('copy')){s.removeAllRanges();msg('已复制到剪贴板');return}}catch{}
 msg('已选中文字，请手动复制')}
});
function download(name){
 const a=document.createElement('a'),data=Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0));
 a.href=URL.createObjectURL(new Blob([data],{type:name.endsWith('zip')?'application/zip':name.endsWith('pdf')?'application/pdf':'text/plain;charset=utf-8'}));
 a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
all('[data-file]').forEach(b=>b.onclick=()=>download(b.dataset.file));
function calculate(){
 const r=Number($('paid').value),due=30-r,cash=80+r,flow=r-20;
 $('paid').style.background=`linear-gradient(to right,#347b72 ${100*r/30}%,#d9b390 ${100*r/30}%)`;
 $('got').textContent=r;$('owed').textContent=due;
 $('statements').innerHTML=[
 ['赚了多少？ · 利润表','利润',20,[['销售收入','30'],['减去面粉成本','10']]],
 ['钱去了哪？ · 现金流量表','经营净现金流',flow,[['销售收款 − 进货付款',r+' − 20'],['筹资净额 / 投资净额','200 / −100'],['期末现金',cash]]],
 ['拥有什么？ · 资产负债表','总资产',cash+due+110,[['现金 + 应收',cash+' + '+due],['面粉 + 设备','10 + 100'],['负债 + 权益','100 + 120']]]
 ].map(([h,t,v,rows])=>`<div class="statement"><div class="kicker">${h}</div><b class="metric">${v}<small> 元 · ${t}</small></b>${rows.map(([k,n])=>`<p>${k}<b>${n}</b></p>`).join('')}</div>`).join('');
 $('lesson').textContent=`利润 20 − 应收增加 ${due} − 存货增加 10 = 经营净现金流 ${flow} 元。${due?'每多收 1 元，应收就少 1 元，利润不变。':'钱全收到了，剩下的 10 元面粉还在货架上。'}`;
}
$('paid').oninput=calculate;$('reset').onclick=()=>{$('paid').value=20;calculate()};calculate();
const cases=[
 ['64','卖房款到账，能算收入了吗？','收款时房子可能还没交。公司披露的条件包括完工验收、满足交付条件、已交付客户及合理确认能收款。',[73],'抽查年末入账的项目，把验收记录、交房签收日期和收入入账日期排在一起。未满足条件的预收房款应先查合同负债。','证监会认定，恒大地产在 2019、2020 年提前确认收入，虚增收入和利润。这里查的是境内债券发行主体。'],
 ['28','库存少了，海里的扇贝也少了吗？','水产养殖业库存量同比降 58.66%，公司解释为减少活品暂养。合并表里另有约 10.60 亿元消耗性生物资产。两项范围和单位不同。',[21,22,124],'把暂养库存和海底存量分开。按海区对照播苗、采捕、船只航迹和成本结转，看看已捕捞的区域是否还留在账上。','证监会根据船只定位等证据，认定 2016 年少计捕捞面积，虚减营业成本，并存在应核销而未核销的存货。'],
 ['87','账上的钱能随时动用吗？','货币资金约 185.04 亿元，短期借款约 65.65 亿元。资金受限或不同子公司有周转需求，也可能出现存借并存。',[74,76],'从附注找受限资金和担保，再看资金归集协议。需要向银行独立核实实际余额、划款方向和支取权。','证监会查明，康得新虚构销售等业务。康得新及三家子公司在相关银行的账户资金被实时全额归集到控股股东账户，相关财务报告存在虚假记载。'],
 ['51','赚到的钱去了哪里？','合并净利润约 40.95 亿元，经营净现金流约 18.43 亿元。期末货币资金约 341.51 亿元，同时有短期借款约 113.70 亿元。',[99,100,104,107,151,205,206],'先查备货和客户欠款是否占用现金，再用银行直接提供的回函和流水，交叉核对存款、利息收入与回款。','证监会认定，康美药业 2017 年报存在虚增货币资金、营业收入和利息收入等问题。'],
 ['43','交易对手真能承担损失吗？','10-K 附注 16 披露，交易对手是几家有限合伙企业。它们的普通合伙人由一名安然高管参与管理。用于对冲的实体收到的资产中还包括安然自己的股票和票据。',[],'画清出资、担保和回购关系。假如股价下跌，交易对手靠什么赔付？再查谁承担最终损失、谁实际控制实体。','美国证交会在对前财务总监 Fastow 的民事诉讼中指控，部分交易隐瞒了对相关实体的控制和利益关系，使实体留在表外。此处引用的是起诉指控。']
];

function num(cents,sign=false){return (sign&&cents>0?'+':'')+(cents/1e10).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})}
$('links').innerHTML=reports.map(([name,code,u,p],i)=>i%2?'':`<div class="line"><b>${name}<small>${code}</small></b>${reports.slice(i,i+2).map(([,,url,pages],j)=>`<div>${ext(url,2024+j+' 全文')}${pages.map((r,k)=>`<a target="_blank" rel="noopener noreferrer" title="第 ${r} 页" aria-label="${name} ${2024+j} ${['资产负债表','利润表','现金流量表'][k]} 第 ${r} 页" href="${url}#page=${r.split('–')[0]}">${['资产','利润','现金'][k]}</a>`).join('')}</div>`).join('')}</div>`).join('');
$('wen').innerHTML=`<b>温氏股份要看调整后列。</b>2024 年营收原披露约 1,048.63 亿元。因同一控制下企业合并，${ext(reports[5][2]+'#page=7','2025 年报第 7 页')}追溯调整为约 1,055.84 亿元。做同比用后者。<br>页码从封面算起。「资产、利润、现金」分别跳至合并三表，阅读器若忽略跳页，请搜索表名。这里仅比较披露口径。`;function vote(box,options,onPick){
 $(box).innerHTML=options.map(x=>`<button>${x}</button>`).join('');
 all('#'+box+' button').forEach((el,i)=>el.onclick=()=>{select(box,i);onPick(i)});
}
function openShop(i){
 part=-1;labMode=false;
 $('prediction').hidden=true;$('ledger').hidden=false;
 $('shopAnswer').innerHTML=`<b>${i===1?'判断正确。':'再看交货那一刻。'}利润仍是 20 元。</b> 欠款收回时，现金多 10 元，应收少 10 元，不能再记一次收入。`;
 $('ledger').scrollIntoView({block:'nearest'});
}
vote('shopVote',['增加','不变','减少'],openShop);
const snippets=[
 ['千元 · 本期',['A　合并营业收入','61,973,579'],['B　销售商品、提供劳务收现','75,068,160'],['E　期末合同负债中的物业预售收款','20,098,426']],
 ['本期与上期',['B　水产养殖业库存量变化','−58.66%'],['C　消耗性生物资产期末余额（元）','147,367,061.27'],['E　采捕时分摊成本的依据','捕捞面积占比']],
 ['元 · 期末',['A　货币资金','2,572,075,853.93'],['A　短期借款','912,603,174.93'],['F　受限货币资金','476,164,302.37']],
 ['元 · 期末',['A　货币资金','4,747,049,355.01'],['D　现金及现金等价物','4,734,722,103.22'],['E　其他货币资金','14,530,052.15']],
 ['百万美元 · 本期',['A　营业收入','14,010'],['A　净利润','136'],['D　衍生工具市值变化产生的收入','约 70']]
];
const reviews=[
 ['房子交付了吗？','B 的收现比 A 的营收多 13,094,581 千元。收款和确认收入时点不同，范围也不完全相同，不能直接当成预收款。','读 C 的交付条件，再看 E 的合同负债。抽查跨年交付单和签收日。','收入要追到履约日期，收款日不能代替交付日。'],
 ['库存量下降，期末成本就该同步下降吗？','B 的库存量按公斤计，C 的生物资产按元计。暂养周期缩短可能解释数量变化，两项不能直接相减。','看 E 如何按面积结转成本。重算采捕面积占比，还缺分区投苗、航迹和采捕记录。','先找成本按什么单位结转，再用独立实物记录复核。'],
 ['银行存款都可以随时动用吗？','C 的银行存款减 F 的随时可支付银行存款，差 375,717,000.00 元。再加 C 的其他货币资金 100,447,302.37 元，与 F 所列受限资金一致。','保证金和定期存款能解释账面差额。还要查资金归集协议、划转明细和银行独立确认的支取权。','把存款存在、资金归属和能否支取分开查。'],
 ['同一笔差额，可以从几处找到？','','','沿证据追到提供者。报表能对上，仍要找银行一侧的确认。'],
 ['对冲交易转移了多少风险？','A 的净利润为 136 百万美元，D 的衍生工具市值变动产生约 70 百万美元收入。收入和税后净利润口径不同，不能直接相减。','读 C、D，把高管、交易对手和投入的本公司股票连起来。如果股价下跌，谁有能力赔付？还缺出资、担保和回购协议。','追到最终承担损失的人，再判断风险是否真正转移。']
];
const eqs=[
 ['A 货币资金 − D 现金及现金等价物','4,747,049,355.01 − 4,734,722,103.22',[474704935501,-473472210322]],
 ['E 其他货币资金 − G 随时可支付部分','14,530,052.15 − 2,202,800.36',[1453005215,-220280036]],
 ['G 五项保证金相加','7,932,345.92 + 2,498,558.67 + 1,715,469.66 + 41,877.54 + 139,000.00',[793234592,249855867,171546966,4187754,13900000]]
];
function km(){
 return `<p>都用甲版期末数，单位为元。先自己算，再逐行点开。</p>`+eqs.map(([title,eq],i)=>`<div class="math" id="eq${i}"><div><b>${title}</b><div>${eq}</div></div><button>核算 ${i+1}</button><output hidden></output></div>`).join('')+`<div id="ind" hidden><h3>三路都对上了，有几份来自银行的独立证据？</h3><div class="actions" id="indVote"></div><div id="same" class="callout" hidden></div></div>`
}
const caseOrder=[3,2,0,1,4];let activeCase=3;
function showCase(i){
 activeCase=i;$('caseMotive').open=false;select('caseTabs',caseOrder.indexOf(i));
 const [n,q,c,pp,how,end]=cases[i], [question,calc,probe,insight]=reviews[i], [unit,...rows]=snippets[i];
 $('caseTitle').textContent='材料 '+n+' · 甲版';
 $('caseDownload').onclick=()=>download('材料'+n+'.txt');
 $('ai').open=false;$('fulltext').open=false;$('myIdea').value='';
 $('raw').textContent=new TextDecoder().decode(Uint8Array.from(atob(files['材料'+n+'.txt']),c=>c.charCodeAt(0)));
 $('materials').innerHTML=`<small>当时的合并报表节选 · ${unit}</small>`+rows.map(([label,v])=>`<div class="fact"><span>${label}</span><b>${v}</b></div>`).join('');
 $('story').innerHTML=`<details id="manual" class="step"><summary><i>02</i> 拿甲版逐行复算，找一种正常解释</summary><h3>${question}</h3>${i===3?km():`<p class="equation">${calc}</p><p>${probe}</p>`}</details>
 <details id="truth" class="step"><summary><i>03</i> 揭晓公司，核对事后调查</summary><div id="unmask"></div></details>`;
 const resultHTML=`<h3>${names[i]} · ${years[i]} ${i===4?'Form 10-K':i===0?'公司债券年报':'年报'}</h3>
 <p><b>当年原报　</b>${c}</p><p><b>事后披露　</b>${end}</p>
 <p class="refs">${pp.length?pp.map(p=>ext(old[i]+'#page='+p,'第 '+p+' 页')).join('　'):ext(old[i],'SEC 原报 · 搜 RELATED PARTY TRANSACTIONS')}　${ext(reg[i],i===4?'SEC 诉讼公告':'证监会披露')}</p>
 <div class="callout"><b>下次查账　</b>${insight}</div>`;
 const truth=$('truth'),unmask=$('unmask');truth.ontoggle=()=>{unmask.innerHTML=truth.open?resultHTML:''};
 if(i===3){
  all('.math button').forEach((b,j)=>b.onclick=()=>{
   let o=b.nextElementSibling;o.value=(eqs[j][2].reduce((s,v)=>s+v,0)/100).toLocaleString('en-US',{minimumFractionDigits:2})+' 元';o.hidden=false;b.hidden=true;
   if(all('.math output[hidden]').length===0)$('ind').hidden=false;
  });
  vote('indVote',['0 份','1 份','3 份'],j=>{$('same').hidden=false;$('same').textContent=(j===0?'答对了。':'再看来源。')+'只有一份年报，独立外证为零。三路算式解释了为什么两行钱不同。存款是否真实、谁能支取，还缺银行直接提供的回函和流水。'});
 }
}
$('caseTabs').innerHTML=caseOrder.map(i=>cases[i]).map(([n])=>`<button aria-label="材料 ${n}">${n}</button>`).join('');
all('#caseTabs button').forEach((b,i)=>b.onclick=()=>{if(caseOrder[i]!==activeCase)showCase(caseOrder[i])});
$('caseReset').onclick=()=>showCase(activeCase);showCase(3);
function compare(i){
 focusFirm=i;
 select('companies',i);const [a,b]=nums[i],delta=j=>num(b[j]-a[j],true);
 function chart(j){
 let color=j?'#a9501c':'#2c7972';
 return `<div class="chart" style="--c:${color}"><b>${j?'经营净现金流':'销售收现'} · 同比增减</b>
 <div class="metric" style="color:var(--c)">${delta(j)}<small> 亿元</small></div>
 ${[a,b].map((x,y)=>`<div class="bar"><span>${2024+y}</span><div><span style="width:${x[j]*100/Math.max(a[j],b[j])}%"></span></div><b>${num(x[j])}</b></div>`).join('')}</div>`
 }
 const refs=reports.slice(2*i,2*i+2).map(([n,,u,p],y)=>ext(u+'#page='+p[2].split('–')[0],n+' '+(2024+y)+' · 第 '+p[2]+' 页')).join('　');
 $('comparison').innerHTML=`<div class="grid">${chart(0)}<div id="guessNet"><h2>经营活动最后留下的钱呢？</h2><p>和上年相比，你猜经营净现金流会怎样？</p><div class="actions" id="netVote"></div></div></div><div id="trace"></div><small>${refs}</small>`;
 vote('netVote',['增加','持平','减少'],j=>{
  $('guessNet').innerHTML=chart(3);
  $('trace').innerHTML=`<div class="callout"><b>${j===2?'猜对了。':'方向不同。'}</b> 卖货多收 ${num(b[0]-a[0])} 亿元，经营净现金流却少了 ${num(a[3]-b[3])} 亿元。<button class="plain" id="again">重新猜 ↺</button></div>
  <details id="flows" class="step"><summary>从销售收现到经营净额，还差哪两行？</summary>
  <p>销售商品、提供劳务收到的现金，只是经营流入的一部分。经营净额 = 经营流入小计 − 经营流出小计。</p>
  <div class="numbers">${[['全年','流入','流出','净额'],...[a,b].map((x,k)=>[2024+k,num(x[1]),num(x[2]),num(x[3])]),['变化',delta(1),delta(2),delta(3)]].flat().map(x=>`<span>${x}</span>`).join('')}</div>
  <div class="equation">${num(b[1]-a[1])} − ${num(b[2]-a[2])} ≈ <b>${delta(3)} 亿元</b></div>
  <p>${i?'巨星的其他经营收付款也值得逐行对照，不能套用牧原的解释。':'总流出增加得更多。究竟付给了谁？'}</p>
  <details id="purchases" class="step"><summary>再查「购买商品、接受劳务支付的现金」</summary>
  <div class="equation">${num(b[4])} − ${num(a[4])} ≈ <b>${delta(4)} 亿元</b></div>
  <p>${i?'采购付现解释了部分增量，其余还要看其他经营支出。':'这行占流出增量的大部分。知道钱从哪行出去，还不知道为什么。'}</p>
  <div class="fact"><b>采购量或单价变了？</b><span>对照饲料采购量、价格和养殖规模。</span></div>
  <div class="fact"><b>提前付款或囤货？</b><span>查预付款、存货明细与期后到货。</span></div>
  <div class="fact"><b>集中结清旧账？</b><span>查应付账款、票据和结算周期。</span></div>
  <p class="callout">如果只是付款提前，后续现金流可能回升。若单位成本持续上升，就要调低对低谷期现金余量的估计。现有两行数字还不能区分这些解释。</p>
  </details></details><small>单位为亿元。两图各自从零起，柱长只在图内比较。按原始元数计算后取两位小数。</small>`;
  $('again').onclick=()=>compare(i);
 });
}
let focusFirm=0;all('#companies button').forEach((b,i)=>b.onclick=()=>compare(i));compare(0);
