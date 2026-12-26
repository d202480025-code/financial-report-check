'use strict';
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
const old=@@old;
const ext=(u,label)=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const nav=all('nav a');
function route(){
 document.body.classList.toggle('playing',location.hash==='#game');
 let i=Math.max(0,nav.findIndex(a=>a.hash===location.hash));
 nav.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');$(a.hash.slice(1)).hidden=i!==j});
 $('prev').hidden=i===0;
 if(i){$('prev').href=nav[i-1].hash;$('prev').textContent='← '+nav[i-1].lastChild.textContent}
 let n=nav[(i+1)%3];$('next').href=n.hash;$('next').textContent=i===2?'回到起点 ↑':n.lastChild.textContent+' →';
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
function vote(box,options,onPick){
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
