const ten=[
 ['谁有压力，差多少才达标？','谁会从达标中受益，谁能左右入账？','受益人 → 日期 → 考核线 → 缺口 → 审批权','融资合同、承诺函、激励计划、质押和到期公告','门槛可能已撤销，审批权可能独立。先证明条款适用。','看压力时间线','#lab'],
 ['账上的钱能用吗？','账面有钱，明天真能拿来还债吗？','货币资金 − 受限部分 → 核对现金构成','银行存款、保证金、受限资产、集团资金归集','定期存款、在途款或不同子公司需要周转。核银行回函和支取权。','匿名练习 · 资金支配权',2],
 ['赚到的钱收回来了吗？','赚了钱，为什么经营现金留不下？','净利润 → 存货、应收、应付变动 → 经营净额','现金流量表补充资料、账龄、期后回款','扩张备货、给客户延长账期都会占用现金。至少比较两期。','试算收款变化','mini'],
 ['货真的交了吗？','订单、开票、发货，哪天才算卖出？','履约条件 → 签收时点 → 退货与回款','收入确认政策、合同负债、分季度收入','旺季可能集中交货。核合同与跨年验收记录。','匿名练习 · 交付',0],
 ['库存和成本对得上吗？','货卖了，该转出的成本还挂着吗？','期初 + 入库 − 耗用 → 期末实物','存货分类、成本结转依据、跌价准备','原料降价或损耗下降也会提升毛利。分开查数量和单价。','匿名练习 · 实物数量',1],
 ['今天花的钱摊到了哪几年？','当期费用为何变成了未来几年才扣的钱？','支出性质 → 资产验收 → 折旧与减值','在建工程、固定资产、折旧年限、估计变更','改造可能延长设备寿命。查工程记录、技术评估和影响测算。','回看年限变化','dep'],
 ['这笔现金从哪来，算在哪一期？','经营流入来自卖货，还是临时收款？','经营流入 − 经营流出 → 核对投资与筹资','其他经营收付款、票据、预付款和期后付款','集中结算可能只改变时点，不能把一笔流入当成经营净额。','看第四季收现','#reports'],
 ['和同行比，效率差在哪？','同样养猪，凭什么每公斤成本更低？','同产品、同单位、同期间 → 毛利率与单位成本','分产品毛利率、销量、成本构成和产能利用率','饲料自供、品种结构和出栏体重都可能不同。先对齐口径。','打开七企年报','directory'],
 ['生意跟谁做，还有谁的债要还？','对手是谁，最终谁要还钱？','控制关系 → 资金流向 → 担保和回购义务','关联方附注、承诺、或有事项、借款和抵销','独立交易可能真实公允。查定价、外部销售和担保条款。','匿名练习 · 风险归属',4],
 ['今年和去年用的是同一把尺子吗？','去年的数字怎么变了？','原报数 → 调整原因 → 本年可比列','政策及估计变更、追溯调整、差错更正、指标定义','合并范围改变可以使比较数重列。同比与回看当时要分开。','看温氏重列','wen'],
 ['回到动机，核实证据','现在还支持最初的猜测吗？','公开事实 → 待验证解释 → 独立证据 → 修正判断','谁受益、何时达标、实际差额、谁能审批、是否真的影响科目','若门槛不适用或独立证据支持正常经营，就降低疑点优先级。未找到动机也不能排除问题。','匿名练习 · 三路核算',3]
];
let checkIndex=0;
$('checkmenu').innerHTML=ten.map(([t],i)=>`<button><i>${i===10?'↺':String(i+1).padStart(2,'0')}</i>${t}</button>`).join('');
function check(i){
 checkIndex=i;select('checkmenu',i);
 const [name,q,flow,doc,no,go,link]=ten[i];$('review').innerHTML=`<i>${name}</i><h2>${q}</h2><div class="equation">${flow}</div><h3>年报和公告里查什么？</h3><p>${doc}</p><h3>什么会削弱疑点？</h3><p>${no}</p><button id="gotoExample">${go} →</button>`;
 $('gotoExample').onclick=()=>{
  if(typeof link==='number'){reviewMode=false;showCase(link);view('caseTabs',true);sync()}
  else if(link==='mini'||link==='dep'){location.hash='lab';setTimeout(()=>{if(link==='dep')choose(5);else {const el=$('prediction').parentNode;el.open=true;el.scrollIntoView({block:'start'})}},100)}
  else if(link==='directory'||link==='wen'){location.hash='reports';setTimeout(()=>{if(link==='wen')$('restated').open=true;view(link==='wen'?'restated':'links',true)},100)}
  else {if(link==='#reports'){study(2);setTimeout(()=>view('study',true),80)}if(link==='#lab'){$('types').open=true;setTimeout(()=>view('types',true),80)}location.hash=link}
 };
 sync();
}
all('#checkmenu button').forEach((b,i)=>b.onclick=()=>{reviewMode=true;check(i);view('review')});
$('backTen').onclick=()=>{reviewMode=true;check(9);setTimeout(()=>view('review',true),100)};
const chapter=()=>Math.max(0,nav.findIndex(a=>a.hash===location.hash));
function view(id,top=false){requestAnimationFrame(()=>$(id)?.scrollIntoView({block:top?'start':'nearest'}))}
