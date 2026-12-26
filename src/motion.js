const refs=@@refs;
const pressures=[
['上市','准备申报的企业','选定申报标准','报告期末','核对申报条件','申报方案要求盈利。若最后一单跨年，条件还成立吗？具体看所在板块和适用标准。','核跨年订单的签收人及入账人。','有独立交付凭证，或另有适用标准，疑点就减弱。'],
['融资','申请借款的企业','申请授信','年底审查','银行放款','假设银行要求净资产 500 万，账上有 480 万，差 20 万。','查谁能审批资产减值和坏账估计。','银行已书面豁免该条件，压力就会不同。'],
['对赌','负有补偿义务的原股东','收购签约','年末考核','结算补偿','承诺赚 600 万，只赚 530 万。差 70 万，补偿额另按协议算。','原股东还管不管经营？核年末大单和费用归属。','查承诺是否变更、交易是否按期验收。'],
['股权激励','获授股份的员工','设定条件','年度考核','分批解锁','收入要增长 10%，现在只增长 9%，还差一个百分点。','销售负责人能否左右交货日？查退货和合同。','若客户确实提早验收，或个人条件未满足，应修正推测。'],
['债务危机','即将还款的企业','核可用资金','月底还款','查实际支付','月底要还 400 万，可用现金 260 万，仍缺 140 万。','看谁管账户和对账，查资金受限与临时流入。','若已有长期授信或贷款展期，压力可能下降。']
];
let stress=0,mStep=0;
function motivation(i,step){
 stress=i;mStep=step;select('pressure',i);
 const [tag,who,t1,t2,t3,term,power,counter]=pressures[i];
 const value=+$('profit').value;
 $('actual').textContent=value+' 万';$('gap').textContent=Math.max(300-value,0)+' 万';$('award').textContent=(value>=300?30:0)+' 万';
 $('achieved').style.width=value/4+'%';
 $('why').innerHTML=`<div class="timeline"><span>${t1}</span><span>${t2}</span><span>${t3}</span></div>
 <div class="fact"><b>谁受益 · ${who}</b><span>${term}</span></div>
 ${step>=1?`<div class="fact"><b>推测 · 有什么机会？</b><span>${power}</span></div>`:''}
 ${step>=2?`<div class="fact"><b>反证 · 还缺什么？</b><span>${counter}</span></div><p class="callout">商业压力只能提出问题。公开文件证明条款存在，不证明有人干预。没发现明显动机，也要查完十项。</p>`:''}
 ${step<2?`<button id="mMore" class="plain">${step?'怎样推翻这个猜测？':'谁能影响哪些数字？'} ＋</button>`:''}`;
 if($('mMore'))$('mMore').onclick=()=>motivation(i,step+1);
 sync();
}
vote('pressure',pressures.map(x=>x[0]),i=>motivation(i,0));
$('profit').oninput=()=>motivation(stress,mStep);
$('restore').onclick=()=>{$('profit').value=100;motivation(0,0)};
const modes=[
 ['虚构赊销','收入、应收一起增加','期后回款跟不上','真实交付 1,200，其中 200 还没收回。','报表多列一笔没有交付依据的赊销 120。',{rev:120,ar:120},'应收多 120，经营现金没有增加。','客户签收单和期后回款','设备维修记录','正常放宽账期也会增加应收。按客户核对交付、账龄和资金来源。','东方金钰','监管认定','2018 年半年报虚构销售，虚增应收账款 7,720 万元。原案还涉及成本，本例只隔离收入和应收。','证监会处罚决定 · 搜 7,720'],
 ['虚构已收现金','账上现金和收入增加','银行一侧无法核实','银行与收款记录支持本期实收 1,060，期末现金 260。','报表列出额外的现金销售 80，实际没有收到。',{rev:80,recv:80},'账面经营现金流也多 80，真实存款没变。','向银行独立核对进账与支取权','拿同一份报表再加一遍','在途款或受限资金可能造成口径差异。核交易日期、原始流水和账户控制权。','康美药业','监管认定','证监会认定其虚增营业收入及货币资金等。这里只比较两端同时失真的现象，不能把简化账当成原案分录。','证监会处罚决定 · 搜 虚增货币资金'],
 ['提前确认订单','收入提前，合同负债减少','交付时间在次年','顾客预付 60，约好明年取货。今年已经收钱，仍欠顾客包子。','把尚未履约的预收款 60 算入今年收入。',{rev:60,advance:-60},'原来就收到了钱，现金不再增加。','合同、签收与验收日期','顾客是否已经付款','合同条款不同，控制权转移时点也可能不同。查截止日前后单据。','恒大地产','监管认定','证监会认定其在 2019、2020 年提前确认收入，虚增收入和利润。主体为境内债券发行人。','证监会处罚通报 · 提前确认收入'],
 ['少结转面粉成本','成本偏低，存货偏高','实物盘点和耗用不符','买进面粉 700，用掉 600，还剩 100。','账面耗用只有 530，少计成本 70。',{cost:-70,stock:70},'货架上没有多出面粉，账面库存却多了 70。','盘点、配方耗用和销售数量','只看今年销售额','节约损耗、原料降价也能降低成本。按数量和单价拆开查。','獐子岛','监管认定','2016 年账面结转捕捞面积偏少，虚减营业成本 6,002.99 万元。可复用的检查是用实物记录重算成本。','证监会处罚决定 · 搜 6,002.99'],
 ['日常支出资本化','费用减少，长期资产增加','新增资产没有长期用途','当期费用 400 中，90 是当年已耗用的日常保养服务。','这 90 被列为长期资产，付款也被误列为投资支出。本期末入账，暂不计新增折旧。',{expense:-90,cap:90,paid:-90},'经营净额多 90，投资净额少 90，总现金不动。两项错列要分开核实。','合同、资产验收及未来用途','只核对期末现金','真正延长寿命且满足确认条件的改造可以资本化。核验项目内容和资产使用记录。','世通 WorldCom','公司专项调查','调查报告指出，2001 年至 2002 年初将经营性线路成本不当资本化。现金流分类是课堂附加假设。','SEC 收录调查报告 · 搜 operating line costs'],
 ['延长折旧年限','每年折旧减少，利润上升','寿命依据和设备状态','设备 500，零残值，直线法用 5 年，每完整年度折旧 100。','对比从一开始按 10 年估计的情况。500 ÷ 10 = 50，每年少 50。',{dep:-50},'利润多 50，现金不变。实际中途调整要按剩余金额和剩余寿命计算。','技术评估和同类设备寿命','只看利润是否上升','维护改善、设备更新都可能延长寿命。有依据的会计估计变更可以合理，须看披露与未来适用。','上海石化','估计变更公告','公司披露部分化工装置折旧年限由 12 年改为 16 年，预计 2026 年少提折旧约 2,671 万元。这是估计变更示例，未据此认定违规。','巨潮公告 · 临 2026-022 第 1–2 页'],
 ['隐藏债务','负债偏低，权益偏高','仍有还本义务','老板投 500，另外借入 300。借款要还。','其中 100 的借款被误列为投入资本，合同还款义务未消失。',{loan:-100,capital:100},'利润没变，筹资合计没变。债务少报 100，权益多报 100。','查看还款义务、借款合同和付息','只看销售毛利','真实增资或已完成的债转股也会改变结构，核协议生效及后续还款。','索菱股份','监管认定','证监会查明存在借款未入账、未及时披露。例中权益错列只用于演示，不能推定原案如此处理。','证监会处罚决定 · 搜 未将该笔借款入账'],
 ['关联交易做利润','集团收入、毛利偏高','内部往来未抵销','同一集团两家店之间调货。成本 100 的货仍在集团内，外部顾客还没买。','内部标价 150，款未结。合并时漏抵销内部交易及往来。',{rev:150,cost:100,stock:50,ar:150,ap:150},'内部毛利 50 未实现。应收、应付各多 150，存货多 50，外部现金没进来。','核合并范围、外部销售和内部抵销','只看两家店签没签合同','关联方可能在合并范围外。真实交易须查定价和风险转移，不能见到关联就全额抵销。','安然 Enron','原报机制类比','2000 年 10-K 附注 16 披露向关联方出售未启用光纤，确认毛利 6,700 万美元。只借此追问交易关系，不能据此断言该笔属于漏抵销。','SEC 原报 · 搜 dark fiber inventory']
];
const original={rev:1200,cost:600,expense:400,dep:100,ar:200,stock:100,advance:60,loan:300,capital:500,recv:1060,paid:1100,cap:500,ap:0};
function ledger(diff){
 const x={...original};for(const [k,v] of Object.entries(diff))x[k]+=v;
 x.profit=x.rev-x.cost-x.expense-x.dep;x.cfo=x.recv-x.paid;x.cfi=-x.cap;x.cff=x.loan+x.capital;x.cash=x.cfo+x.cfi+x.cff;
 x.fixed=x.cap-x.dep;x.assets=x.cash+x.ar+x.stock+x.fixed;x.liabs=x.loan+x.ap+x.advance;x.equity=x.capital+x.profit;
 return x
}
const metrics=[['利润表',['收入','rev'],['销售成本','cost'],['日常费用','expense'],['折旧','dep'],['利润','profit']],['现金流量表',['经营收款','recv'],['经营付款','paid'],['经营净额','cfo'],['投资净额','cfi'],['筹资净额','cff'],['期末现金','cash']],['资产负债表',['现金','cash'],['应收','ar'],['库存','stock'],['长期资产净额','fixed'],['资产','assets'],['负债','liabs'],['权益','equity']]];
function sheet(x,after){
 const base=ledger({});
 return metrics.map(([h,...rows])=>`<div class="sheet"><div class="row3"><b>${h}</b><small>真实</small><small>${after?'对照':'变化'}</small></div>${rows.map(([label,k])=>`<div class="row3 ${x[k]!==base[k]?'delta':''} ${['profit','cash','assets','cfo'].includes(k)?'sum':''}"><span>${label}</span><span>${base[k]}</span><b>${after?x[k]:'—'}</b></div>`).join('')}</div>`).join('')
}
const labState=Array.from({length:8},()=>({step:0,answer:-1}));
let which=0;
function lab(i,k=labState[i].step){
 which=i;const st=labState[i];st.step=k;
 const [name,change,trace,real,action,diff,effect,proof,weak,normal,company,status,story,source]=modes[i];
 const x=ledger(k?diff:{});$('op').value=i;
 const opts=i%2?[weak,proof]:[proof,weak];
 $('board').innerHTML=`<div class="baseline"><b>真实经营 · 万元　</b>${real}</div>
 <details id="baseFacts"><summary>真账从哪来？</summary><p>期初为零。老板投 500，借 300，买设备 500。交付收入 1,200，收回 1,000，另预收未交货款 60。买面粉付 700，耗用 600，日常费用付 400，计折旧 100。忽略税费、利息、奖金与分红。</p><p>利润 1,200 − 600 − 400 − 100 = 100。经营净额 1,060 − 1,100 = −40。现金 −40 − 500 + 800 = 260。资产 960 = 负债 360 + 权益 600。</p></details>
 ${k?`<div class="operation"><b>仅改变这一项　</b>${action}</div>`:`<button class="primary" id="apply">看报表怎样变 · ${name} →</button>`}
 <div class="sheets">${sheet(x,k)}</div>
 <div class="balance">利润 ${x.rev} − ${x.cost} − ${x.expense} − ${x.dep} = ${x.profit}　距奖金线还差 ${300-x.profit}　｜　资产 ${x.assets} = 负债 ${x.liabs} + 权益 ${x.equity}</div>
 ${k?`<p class="explain">${effect}</p><h3>先想一个正常解释。你会找哪份证据来验证？</h3><div class="actions" id="proof">${opts.map((o,j)=>`<button aria-pressed="${st.answer===j&&k>=2}">${o}</button>`).join('')}</div>`:''}
 ${k>=2?`<div class="callout" id="counter"><b>${st.answer<0?'优先查':st.answer===i%2?'这条更直接，查':'还需要查'}${proof}。</b> ${normal}</div>`:''}
 ${k===2?'<button id="showSource" class="primary">揭晓现实案例 →</button>':''}
 ${k===3?`<div id="example"><i>${status}</i><h2>${company}</h2><p>${story}</p>${ext(refs[i],source)}</div>`:''}`;
 if(!k)$('apply').onclick=()=>lab(i,1);
 all('#proof button').forEach((b,j)=>b.onclick=()=>{st.answer=j;lab(i,2);view('counter')});
 if(k===2)$('showSource').onclick=()=>{lab(i,3);view('example')};
 sync()
}
$('overviewRows').innerHTML=`<div class="overviewRow"><b>操作方式</b><b>财报上的表现</b><b>可能留下的痕迹</b></div>`+modes.map(([t,x,y],i)=>`<button class="overviewRow"><b>${i+1}　${t}</b><span>${x}</span><span>${y} →</span></button>`).join('');
$('op').innerHTML=modes.map(([t],i)=>`<option value="${i}">${i+1} / 8　${t}</option>`).join('');
function choose(i){labMode=true;$('overview').open=false;lab(i);view('bench',true)}
all('button.overviewRow').forEach((b,i)=>b.onclick=()=>choose(i));
$('op').onchange=e=>choose(+e.target.value);
$('oneReset').onclick=()=>{labState[which].answer=-1;lab(which,0);view('bench',true)};
