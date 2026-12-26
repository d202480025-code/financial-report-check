// All quantities are fictional, in ten-thousands of yuan. The original ledger is immutable.
const scenarios=[
 ['食堂欠款','应收账款',200,120,'食堂签收记录','食堂签收单只支持原来交付的早餐。额外的欠款，找不到对应订单。','没交付的包子，不能因为打了欠条就算卖出。'],
 ['现付订单','经营收款',1060,80,'银行入账流水','店铺全部通过银行结算。银行全年只记录了 1,060 万经营收款，含明年的预付款 60 万。','账上多出的钱没有真实入账，不能拿去付工资。'],
 ['用掉的面粉','销售成本',600,100,'仓库实地盘点','年初没有库存，全年买入 700 万面粉，年末只剩 100 万。没有损耗或退货，实际用掉 600 万。','少记的面粉成本会留在账面库存里。']
];
let edits=[0,0,0], locked=false, checked=[], attempts=0, pick=-1;
const changed=()=>edits.map((v,i)=>v?i:-1).filter(i=>i>=0);
const nextAudit=()=>changed().find(i=>!checked.includes(i));
const gameLedger=()=>ledger({rev:edits[0]+edits[1],ar:edits[0],recv:edits[1],cost:-edits[2],stock:edits[2]});
function renderGame(){
 const x=gameLedger(),delta=x.profit-100,remaining=300-x.profit;
 $('reportProfit').textContent=x.profit;
 $('profitGap').textContent=remaining===0?'正好卡在奖金线':remaining>0?'距奖金线还差 '+remaining+' 万':'超过目标 '+(-remaining)+' 万';
 $('profitBar').style.width=(100*x.profit/400)+'%';
 $('profitGap').classList.toggle('hit',!remaining);
 $('editGame').dataset.total='账面利润 '+x.profit+' 万　'+$('profitGap').textContent;
 $('trueCash').textContent=x.cash+' 万';
 $('liveRows').innerHTML=[['收入',1200,x.rev],['销售成本',600,x.cost],['应收账款',200,x.ar],['面粉库存',100,x.stock],['经营净现金流',-40,x.cfo],['年末现金',260,x.cash]].map(([name,before,after])=>
  '<div><span>'+name+'</span><span>'+before+'</span><b class="'+(after!==before?'diff':'')+'">'+after+'</b></div>').join('');
 scenarios.forEach((s,i)=>{
  $('amount'+i).textContent=(s[2]+(i===2?-1:1)*edits[i])+' 万';
  $('tweak'+i).disabled=locked;
  $('tweak'+i).value=edits[i];
  const pct=edits[i]*100/s[3];
  $('tweak'+i).style.background='linear-gradient(90deg,#367c73 '+pct+'%,#e1d8c7 '+pct+'%)';
  $('tweak'+i).setAttribute('aria-valuetext',$('amount'+i).textContent);
 });
 $('editGame').hidden=locked;$('inspectGame').hidden=!locked;
 $('lock').disabled=!!remaining;
 $('targetHint').textContent=remaining===0?'报表已达标。换个身份，把多出的 200 万查回来。':'试着让纸面利润刚好变成 300 万。';
 if(locked)drawAudit();
 sync();
}
function drawAudit(){
 const i=nextAudit(), total=changed().length;
 $('score').textContent='已核实 '+checked.length+' / '+total+' 笔';
 $('proofArea').hidden=i===undefined;$('finish').hidden=i!==undefined;
 $('auditProgress').textContent=(gameLedger().profit-checked.reduce((a,j)=>a+edits[j],0))+' 万';
 if(i===undefined){
  $('recap').textContent='300 − '+changed().map(j=>edits[j]).join(' − ')+' = 100 万。你用 '+attempts+' 次查证，找出了全部 '+total+' 处差异。';
  $('findings').innerHTML=changed().map(j=>'<p><b>'+scenarios[j][1]+'　'+edits[j]+' 万</b>　'+scenarios[j][6]+'</p>').join('');
  return
 }
 const row=scenarios[i];
 $('whatCheck').textContent=row[1]+(i===2?'少了 ':'多了 ')+edits[i]+' 万，先查哪份证据？';
 $('evidence').innerHTML='';
 for(const j of [2,0,1]){
  let b=document.createElement('button');b.textContent=scenarios[j][4];b.dataset.option=j;
  b.disabled=pick===i;b.setAttribute('aria-pressed',String(j===pick));
  b.onclick=()=>{pick=j;attempts++;drawAudit()};$('evidence').append(b);
 }
 $('clue').textContent=pick<0?'只看同一本账上的数字，不能证明这笔交易发生过。':pick===i?row[5]:scenarios[pick][4]+'更适合核对'+scenarios[pick][1]+'。再找一份能直接核实“'+row[1]+'”的证据。';
 $('correct').hidden=pick!==i;
 $('correct').textContent='更正这笔，扣回 '+edits[i]+' 万 →';
}
function resetGame(){
 edits=[0,0,0];checked=[];attempts=0;locked=false;pick=-1;renderGame();
}
function playAgain(){resetGame();view('gameTop',true)}
scenarios.forEach(([label,name,base,max],i)=>{
 const section=document.createElement('div');
 section.innerHTML='<label for="tweak'+i+'">'+label+'<output id="amount'+i+'"></output></label><input id="tweak'+i+'" type="range" min="0" max="'+max+'" step="10" value="0"><small>'+name+'　'+base+' → '+(i===2?base-max:base+max)+' 万</small>';
 $('sliders').append(section);
 $('tweak'+i).oninput=e=>{edits[i]=+e.target.value;renderGame()};
});
$('lock').onclick=()=>{if(gameLedger().profit!==300)return;locked=true;renderGame();view('inspectGame',true)};
$('correct').onclick=()=>{const i=nextAudit();if(i===undefined||pick!==i)return;checked.push(i);pick=-1;renderGame();view('inspectGame',true)};
$('undoLock').onclick=()=>{checked=[];attempts=0;locked=false;pick=-1;renderGame();view('gameTop',true)};
$('againGame').onclick=playAgain;
$('clearGame').onclick=playAgain;
