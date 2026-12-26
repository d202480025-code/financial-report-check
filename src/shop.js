const days=[
 ['开店前','如果这家店归你管','先往前倒几天。门还没开，店里一分钱也没有。准备开店的第一笔钱，从哪儿来？','投入 10 万'],
 ['筹备日 · 存入本金','投了 10 万，赚了多少？','从自己的卡里转 10 万到店里。店里多了钱，今天一个包子都没卖。','向银行借款'],
 ['筹备日 · 贷款到账','店里有 15 万，全是我的？','银行又借给店里 5 万。要是现在关门，先得把银行的钱还了。','买设备'],
 ['筹备日 · 布置厨房','花掉 3 万，就亏了 3 万？','买了整套蒸柜和和面机。钱付出去了，厨房里多了一套能用 50 个月的设备。','买面粉'],
 ['第一天 · 清晨','买面粉花了 20 元','先只看这一单，暂不摊房租、人工和折旧。面粉刚搬回店，袋子还没拆。','卖第一单'],
 ['第一天 · 收摊','现金没多，今天赚了吗？','面粉只用了一半。包子卖了 30 元，已经交货。顾客先付 20 元，剩下的明天给。','揭晓第一单'],
 ['第一天 · 对账','赚的 20 元去哪儿了？','左手拿着剩下的面粉，右手拿着顾客的欠条。试试换个收款数，这单生意会多赚吗？','明天收款'],
 ['第二天 · 结清','钱到账了，还赚一次吗？','这一单昨天已经交货，今天只是把欠条换成钱。剩下的面粉还在店里。','翻到月底'],
 ['第一个月 · 汇总','一个月，店里多了多少钱？','把整个月的生意合起来，已经包含第一单。卖了 3 万元包子，还差 2,000 元没收回。','扣掉成本'],
 ['第一个月 · 算利润','设备也在一天天用旧','本月共买了 12,000 元原料，月底还剩 2,000 元。设备按 50 个月平均分摊，本月计一次折旧。','对上三张表'],
 ['第一个月 · 核对','差的 3,400 元在哪儿？','利润是 7,400 元，做生意只多出 4,000 元现金。顾客欠多少？仓库压了多少？哪笔费用没再付钱？','申请扩店'],
 ['第二家店 · 申请贷款','差 600 元，能开分店吗？','假设银行要求首月利润至少 8,000 元，才考虑给第二家店贷款。谁最希望数字过线？','核对库存'],
 ['第二家店 · 查库存','账上这 600 元，在哪儿？','账本写着原料还剩 2,600 元。你到仓库数了一遍，只有 2,000 元。先查哪一笔？','核对原始记录'],
 ['第二家店 · 查证','多出来的利润，找到了','进货单、领料单和盘点表相互印证。少计了 600 元成本，账上就多出 600 元利润。','去玩小游戏']
];
const stops=[[0,'开店'],[4,'第一单'],[7,'收欠款'],[8,'月末对账'],[11,'扩店查账']];
let day=0, paidNow=20, choice=null,proof=null;
const yuan=n=>n.toLocaleString('zh-CN');
function shopBooks(s,r,extra=0){
 const month=s>=8;
 const cap=s>=1?100000:0,loan=s>=2?50000:0,machine=s>=3?30000:0;
 const purchases=month?12000:s>=4?20:0, consumed=month?10000-extra:s>=5?10:0;
 const sales=month?30000:s>=5?30:0, received=month?28000:s>=7?30:s>=5?r:0;
 const fees=month?12000:0,dep=month?machine/50:0;
 const stock=purchases-consumed,owed=sales-received,profit=sales-consumed-fees-dep;
 const flow=received-purchases-fees,cash=cap+loan-machine+flow,fixed=machine-dep;
 const total=cash+fixed+owed+stock,equity=cap+profit;
 if(total!==equity+loan||flow!==profit-owed-stock+dep)throw Error('三表未对平');
 return {cap,loan,machine,purchases,consumed,sales,received,fees,dep,stock,owed,profit,flow,cash,fixed,total,equity};
}
function lines(rows){return rows.map(([a,b])=>`<div class="bkLine"><span>${a}</span><b>${typeof b==='number'?yuan(b):b}</b></div>`).join('')}
function present(){
 let x=shopBooks(day,paidNow),{profit,flow,cash,total,equity,owed,stock,fixed}=x;
 let [time,title,story]=days[day];
 const prevBk=shopBooks(Math.max(0,day-1),paidNow);
 if(day===6)story=paidNow===20?'面粉剩了 10 元，顾客欠了 10 元。拖一拖实收金额，观察利润和现金。':'换个收款数，卖价和用掉的面粉都没变。现金和欠款加在一起，始终是 30 元。';
 if(day===7&&paidNow===0){title='收齐 30 元，会再赚一次吗？';story='昨天全赊账，今天顾客把 30 元付清。收入在交货时就已确认。'}
 if(day===7&&paidNow===30){title='昨天收齐了，今天还收吗？';story='昨天已经收齐 30 元，今天无需再收。没有新订单，利润也没增加。'}
 const content=[
 ['开张前的账本',[['收银箱','空'],['仓库','空'],['厨房','空']],'先把店和老板分开','从店的角度记账。老板给店里的钱，跟顾客买包子的钱，来源不一样。'],
 ['老板的出资',[['店里收到现金','＋100,000'],['老板投入的本金',100000],['卖包子的收入',0]],'本金记入所有者权益','店里有 10 万元资产，没有债务，扣完债务以后都归老板。'],
 ['借款到账',[['老板投入',100000],['银行借款','＋50,000'],['店里现金',150000]],'资产 ＝ 负债 ＋ 所有者权益','15 万里有 5 万要还。这笔钱叫负债，借款到账属于筹资活动。'],
 ['厨房的家当',[['原来有现金',150000],['买设备付现','−30,000'],['还剩现金',120000]],'12 万现金 ＋ 3 万设备','设备叫固定资产。买设备的 3 万元记在投资活动里，设备的成本分月计入费用。'],
 ['进货单',[['买之前的现金',120000],['买面粉付现','−20'],['还剩现金',119980]],'手里少了 20，架上多了 20','没用掉的面粉叫存货。等包子卖出去，再把用掉的面粉算进这单的成本。'],
 ['收银小票',[['买面粉付现','−20'],['卖包子收现','＋20'],['现金变化','0']],'只算这一单，赚了多少？',''],
 ['利润表 · 第一单',[['销售收入',30],['减去用掉的面粉','−10'],['这单毛利',20]],'实收 '+paidNow+' 元　欠款 '+owed+' 元',''],
 ['收款记录',[['昨日已收',paidNow],['今天补收','＋'+(30-paidNow)],['今天新增的利润',0]],'欠条换现金，收入只记一次','这单总共收到 30 元，买面粉花了 20 元。手上净多 10 元现金，还有 10 元面粉。'],
 ['现金流量表 · 经营活动',[['顾客实际付了','＋28,000'],['采购原料付了','−12,000'],['房租和工资付了','−12,000'],['经营现金净流入',4000]],'收银箱里有 124,000 元','15 万筹资到账，买设备花了 3 万，做生意又多了 4,000 元。'],
 ['利润表 · 本月',[['交货收入',30000],['原料成本','−10,000'],['房租和工资','−12,000'],['设备折旧','−600'],['本月利润',7400]],'30,000 ÷ 50 ＝ 600 元 / 月','设备款开店时已付，本月记了 600 元费用，月底不用再付一次。'],
 ['从利润算回经营现金流',[['本月利润',7400],['减去顾客欠款','−2,000'],['减去剩余原料','−2,000'],['加回当月折旧','＋600'],['经营现金净流入',4000]],'资产 157,400 元','现金 124,000 ＋ 应收 2,000 ＋ 原料 2,000 ＋ 设备净值 29,400。扣掉 5 万借款，归老板 107,400 元。'],
 ['假设的贷款条件',[['银行要求的月利润',8000],['实际赚到',7400],['还差',600]],'想扩店，是一种压力','压力本身不能证明造假。看原始记录，确认账里这 600 元有没有依据。'],
 ['盘点差异',[['本月购入',12000],['账面剩余',2600],['仓库实有',2000]],'哪份材料最能说明原料用了多少？',''],
 ['核对结果',[['项目','报表数　→　核实数'],['剩余原料','2,600　→　2,000'],['原料成本','9,400　→　10,000'],['本月利润','8,000　→　7,400'],['经营现金流','4,000　→　4,000']],'利润差 600，银行余额没变','先排查漏单、异地存货和盘点时间差。本例核对后确认原料已用，没记进成本。是否故意，还需另查。']
 ][day];
 $('bkTime').textContent=time;$('bkTitle').textContent=title;$('bkStory').textContent=story;
 $('bkSheet').innerHTML=`<div class="bkSlipHead"><strong>${content[0]}</strong><small>单位 · 元</small></div>${lines(content[1])}<div class="bkTake">${content[2]}</div>`+(content[3]?'<p>'+content[3]+'</p>':'');
 for(const [id,on] of [['bkClosed',day<3],['bkOpen',day>=3],['bkBag',day>=4],['bkBuns',day>=5]])$(id).style.display=on?'':'none';
 $('bkSign').textContent=day<3?'筹备':day<5?'备料':day<8?'营业':day<11?'对账':'核查';
 const peek=(day===5&&choice===null)||day===8;
 $('bkNumbers').innerHTML=[['店里现金',cash],['累计经营净现金流',flow],['累计利润',peek?'待揭晓':profit],['老板的权益',peek?'待揭晓':equity]].map(([a,b],j)=>`<div class="${typeof b==='number'&&b!==[prevBk.cash,prevBk.flow,prevBk.profit,prevBk.equity][j]?'bkChange':''}">${a}<strong>${typeof b==='number'?yuan(b):b}</strong></div>`).join('');
 $('bkFull').hidden=peek;
 $('bkTables').innerHTML=[['利润表',[['收入',x.sales],['减 · 原料成本',x.consumed],['减 · 房租工资',x.fees],['减 · 折旧',x.dep],['利润',profit]]],['现金流量表',[['经营收款',x.received],['经营付款',x.fees+x.purchases],['经营净额',flow],['投资净额',-x.machine],['筹资净额',x.loan+x.cap],['期末现金',cash]]],['资产负债表',[['现金',cash],['应收账款',owed],['存货',stock],['设备净值',fixed],['总资产',total],['负债',x.loan],['所有者权益',equity]]]].map(([a,b])=>'<div><h3>'+a+'</h3>'+lines(b)+'</div>').join('');
 if(day===6)$('paid').style.setProperty('--payPct',paidNow*100/30+'%');
 if(day===6)$('paidNote').textContent='顾客还欠 '+owed+' 元，经营现金净额 '+flow+' 元，毛利仍为 20 元。';
}
function openDay(n,scroll=true){
 day=n;part=n-days.length;labMode=false;
 if(n<6||n>=8)paidNow=20;
 if(n<=5)choice=null;if(n<=12)proof=null;
 $('bkFull').open=false;$('moreYear').hidden=day<11;$('moreYear').open=false;
 all('#pathway button').forEach((b,i)=>b.setAttribute('aria-pressed',n>=stops[i][0]&&n<(stops[i+1]?.[0]??100)));
 $('bkPlay').innerHTML='';
 if(n===5||n===12){
 const labels=n===5?['0 元','10 元','20 元']:['销售小票','领料单与盘点表','银行余额'];
 $('bkPlay').innerHTML='<div class="bkOptions">'+labels.map(a=>'<button>'+a+'</button>').join('')+'</div><p id="bkFeedback" role="status"></p>';
 all('.bkOptions button').forEach((b,i)=>b.onclick=()=>{
 all('.bkOptions button').forEach((j,z)=>j.setAttribute('aria-pressed',z===i));
 if(n===5){choice=i;$('bkFeedback').textContent=['0 元是现金的变化。面粉还有一半没用。','花了 20 元，只用掉 10 元，另外一半能接着用。','算对了！收入 30 元，减去用掉的 10 元，毛利 20 元。'][i];present()}
 else{proof=i;$('bkFeedback').textContent=['小票可以核销售额。还要找能证明用料和结存的记录。','对。领料单合计 10,000 元，实际只剩 2,000 元。再查是否有漏单或异地库存。','付款能核实采购支出，无法单独证明面粉用了多少。'][i]}
 })
 }
 if(n===6){
 $('bkPlay').innerHTML='<input id="paid" aria-label="第一单当日实收金额" type="range" min="0" max="30" value="'+paidNow+'"><div class="bkEnds"><span>全赊账</span><button id="paidReset">恢复 20 元</button><span>全付清</span></div><p id="paidNote"></p>';
 $('paid').oninput=e=>{paidNow=+e.target.value;present()};
 $('paidReset').onclick=()=>{$('paid').value=paidNow=20;present()};
 }
 present();sync();if(scroll)window.scrollTo(0,0);
}
$('pathway').innerHTML=stops.map(([n,s],i)=>'<button><span>0'+(i+1)+'</span>'+s+'</button>').join('');
all('#pathway button').forEach((b,i)=>b.onclick=()=>openDay(stops[i][0]));