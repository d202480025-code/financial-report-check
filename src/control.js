const jumpTitles=['从零开一家包子铺','小游戏 · 多出来的 200 万在哪儿？','回到选股的第一问'];
function updateNext(i){$('next').textContent=jumpTitles[i]+' →';sync()}
let part=-days.length,reading=false;
function phase(){
 switch(chapter()){
 case 0:return [reading?2:$('result').hidden?0:1,['揭晓意见','读两本书','去包子铺']];
 case 1:if(labMode)return [labState[which].step,['看变化','找痕迹','揭案例',which===7?'去玩一局':'下一项']];
 if(part<0)return [day,days.map(r=>r[3])];return [part,['试 299 万','到 300 万','看三角','看压力','看协议','看原报','看更正','看处分','八项总览','看真账']];
 default:return [0,['回到开头']];
 }}
function sync(){
 const [k,list]=phase(),idx=chapter();
 $('back').disabled=!idx&&!k;
 $('progress').textContent=(idx===1&&labMode?(which+1)+' / 8　':'')+(k+1)+' / '+list.length;
 $('go').textContent=list[k]+' →'
}
function auditClear(){select('choices',-1);docs(false);$('result').hidden=true;$('result').textContent=''}
function toPart(k){
 labMode=false;part=k;
 if(k<0){openDay(days.length-1);return}
 $('moreYear').open=true; if(k<=2)setBonus([100,299,300][k]);
 $('types').open=k===4;$('overview').open=k===9;
 revealMB(Math.max(0,Math.min(3,k-5)));view(['annual','targetBox','targetBox','tri','types','mb','mb','mb','mb','overview'][k],true);
}
function walk(dir){
 const idx=chapter(),[k,list]=phase(),t=k+dir;
 if(idx===1&&labMode&&t<0){if(which===0)toPart(9);else{choose(which-1);lab(which,3);view('example',true)}return}
 if(idx===1&&!labMode&&part<0){
  if(t<0){location.hash='motive';return}
  if(t>=days.length){location.hash='game';return}
  openDay(t);return
 }
 if(idx===1&&!labMode&&part===0&&t<0){openDay(days.length-1);return}
 if(t<0){if(idx)location.hash=nav[idx-1].hash;return}
 if(t===list.length){
  if(idx===1&&!labMode){choose(0);return}
  if(idx===1&&which<7){choose(which+1);return}
  location.hash=nav[(idx+1)%3].hash;return
 }
 if(!idx){
  reading=t===2;if(reading)view('reading',true);else if(t){$('choices').lastElementChild.click();select('choices',-1);$('result').querySelector('b').textContent='四份都是标准无保留意见。';view('quiz',true)}
  else {auditClear();view("audit",true)}
 }else if(idx===1){if(!labMode)toPart(t);else{lab(which,t);view(['bench','board','counter','example'][t],t<2)}}
 sync()
}
$('go').onclick=()=>walk(1);$('back').onclick=()=>walk(-1);
document.addEventListener('toggle',e=>{
 let id=e.target.id;
 if(id==='moreYear'&&chapter()===1){
   if(e.target.open&&part<0&&!labMode){part=0;setBonus(100);view('annual',true)}
   if(!e.target.open&&(part>=0||labMode)){labMode=false;part=day-days.length}
 }

 if($('moreYear').open&&e.target.open&&id==='types'){labMode=false;part=4}
 if($('moreYear').open&&e.target.open&&id==='overview'){labMode=false;part=9}
 sync()
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('#choices'))reading=false;
 if(e.target.closest('#targetBox')){labMode=false;part=+$('profit').value>=300?2:+$('profit').value===299?1:0}
 if(e.target.closest('#bench')||['apply','showSource','oneReset'].includes(e.target.id))labMode=true;
 requestAnimationFrame(sync)
},true);
document.addEventListener('keydown',e=>{
 if(chapter()===2||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||e.target.matches('textarea,select,input')||e.repeat)return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();walk(e.key==='ArrowRight'?1:-1)}
});
$('restart').onclick=()=>{
 const sec=document.querySelector('section:not([hidden])');sec.querySelectorAll('details').forEach(el=>el.open=false);
 switch(sec.id){
 case 'motive':reading=false;auditClear();break;
 case 'lab':labMode=false;part=-days.length;setBonus(100);motivation(0,0);revealMB(0);labState.forEach(s=>{s.step=0;s.answer=-1});lab(0,0);openDay(0);break;
 case 'game':resetGame();break;
 }
 $('toast').hidden=true;window.scrollTo(0,0);sync()
};
motivation(0,0);lab(0);revealMB(0);renderGame();openDay(0,false);if(!location.hash)location.hash='lab';route();