const jumpTitles=['一单包子，三张表怎么记？','回到当年，你会追查哪笔账？','用十问复核牧原','回到选股的第一问'];
function updateNext(i){$('next').textContent=jumpTitles[i]+' →';sync()}
let part=-2,tail=0,reviewMode=false,reading=false,intro=2;
function phase(){
 switch(chapter()){
 case 0:return [reading?2:$('result').hidden?0:1,['揭晓意见','读两本书','去包子铺']];
 case 1:if(labMode)return [labState[which].step,['看变化','找痕迹','揭案例',which===7?'查旧账':'下一项']];
 return [part+2,['看三张表','看年账','试 299 万','到 300 万','看三角','看压力','看协议','看原报','看更正','看处分','八项总览','看真账']];
 case 2:if(reviewMode)return [checkIndex,ten.map((_,i)=>i===10?'回到牧原':i===9?'回看动机':'下一问')];
 return [$('truth').open?3:$('manual').open?2:$('ai').open?1:0,['看首问','人工复核','揭晓公司',activeCase===4?'看十问':'下一案']];
 default:if(intro)return [2-intro,['看示例','看复算']];return [qi*3+qk+tail,['复算应收','看反证','算门槛','复算差额','看反证','看第四季','揭晓方向','看反证','看同行','看原报','看结论','回到起点']];
 }}
function sync(){
 const [k,list]=phase(),idx=chapter();
 $('back').disabled=!idx&&!k;
 $('progress').textContent=(idx===1&&labMode?(which+1)+' / 8　':idx===2&&!reviewMode?'材料 '+cases[activeCase][0]+' · ':'')+(k+1)+' / '+list.length;
 $('go').textContent=list[k]+' →'
}
function auditClear(){select('choices',-1);docs(false);$('result').hidden=true;$('result').textContent=''}
function toPart(k){
 labMode=false;part=k;
 if(k<0){if(k===-2){$('prediction').hidden=false;$('ledger').hidden=true;select('shopVote',-1);view('mini',true)}else{openShop(1);$('shopAnswer').textContent='利润仍是 20 元。收回欠款，现金多 10 元、应收少 10 元。';view('ledger',true)}return}
 if(k<=2)setBonus([100,299,300][k]);
 $('types').open=k===4;$('overview').open=k===9;
 revealMB(Math.max(0,Math.min(3,k-5)));view(['annual','targetBox','targetBox','tri','types','mb','mb','mb','mb','overview'][k],true);
}
function walk(dir){
 const idx=chapter(),[k,list]=phase(),t=k+dir,j=caseOrder.indexOf(activeCase);
 if(idx===1&&labMode&&t<0){if(which===0)toPart(9);else{choose(which-1);lab(which,3);view('example',true)}return}
 if(idx===2&&reviewMode&&t<0){reviewMode=false;view('caseTabs',true);sync();return}
 if(idx===2&&t<0&&j>0){showCase(caseOrder[j-1]);$('truth').open=true;view('truth',true);sync();return}
 if(idx===3&&t<0&&!intro){intro=1;view('sample',true);sync();return}
 if(idx===3&&intro&&t===0){intro=2;window.scrollTo(0,0);sync();return}
 if(idx===3&&intro&&t===1){intro=1;view('sample',true);sync();return}
 if(t<0){if(idx)location.hash=nav[idx-1].hash;return}
 if(t===list.length){
  if(idx===1&&!labMode){choose(0);return}
  if(idx===1&&which<7){choose(which+1);return}
  if(idx===2&&!reviewMode&&j<4){showCase(caseOrder[j+1]);view('caseTabs',true);sync();return}
  if(idx===2&&!reviewMode){reviewMode=true;check(0);view('ten',true);return}
  if(idx===3&&intro){study(0);view('study',true);return}
  if(idx===3){reading=false;auditClear()}
  location.hash=nav[(idx+1)%4].hash;return
 }
 if(!idx){
  reading=t===2;if(reading)view('reading',true);else if(t){$('choices').lastElementChild.click();select('choices',-1);$('result').querySelector('b').textContent='四份都是标准无保留意见。';view('quiz',true)}
  else {auditClear();view("audit",true)}
 }else if(idx===1){if(!labMode)toPart(t-2);else{lab(which,t);view(['bench','board','counter','example'][t],t<2)}}
 else if(idx===2&&reviewMode){check(t);view('review',true)}
 else if(idx===2){['ai','manual','truth'].forEach((id,n)=>$(id).open=t===n+1);view(['materials','ai','manual','truth'][t],true)}
 else if(t<9){study(Math.floor(t/3),t%3);view('study',true)}
 else {tail=t-8;view(['peers','links','closing'][t-9],true)}
 sync()
}
$('go').onclick=()=>walk(1);$('back').onclick=()=>walk(-1);
document.addEventListener('toggle',e=>{
 let id=e.target.id;
 if(e.target.open&&id==='types'){labMode=false;part=4}
 if(e.target.open&&id==='overview'){labMode=false;part=9}
 sync()
},true);
document.addEventListener('click',e=>{
 if(e.target.closest('#choices'))reading=false;
 if(e.target.closest('#caseTabs,#caseReset,#story,#ai,#materials'))reviewMode=false;
 if(e.target.closest('#targetBox')){labMode=false;part=+$('profit').value>=300?2:+$('profit').value===299?1:0}
 if(e.target.closest('#bench')||['apply','showSource','oneReset'].includes(e.target.id))labMode=true;
 requestAnimationFrame(sync)
},true);
document.addEventListener('keydown',e=>{
 if($('viewer').open||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||e.target.matches('textarea,select,input')||e.repeat)return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();walk(e.key==='ArrowRight'?1:-1)}
});
$('restart').onclick=()=>{
 const sec=document.querySelector('section:not([hidden])');sec.querySelectorAll('details').forEach(el=>el.open=false);
 switch(sec.id){
 case 'motive':reading=false;auditClear();break;
 case 'lab':labMode=false;part=-2;setBonus(100);motivation(0,0);revealMB(0);labState.forEach(s=>{s.step=0;s.answer=-1});lab(0,0);$('prediction').hidden=false;$('ledger').hidden=true;select('shopVote',-1);$('reset').click();break;
 case 'cases':reviewMode=false;check(0);showCase(3);break;
 case 'reports':$('company').value='';$('made').hidden=true;$('request').textContent='';compare(0);study(0);intro=2;break
 }
 $('toast').hidden=true;window.scrollTo(0,0);sync()
};
motivation(0,0);lab(0);check(0);revealMB(0);study(0);intro=2;route();