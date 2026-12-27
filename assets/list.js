'use strict';
const hasAddress=Jobs.hasAddress;
const estimate=j=>j.route&&(j.route.approximate||j.route.approximateOrigin||T.coarse(j.address));
let multi=null,viewing=null,undoJobs=null;
function visibleJobs(){
 const shown=state.jobs.filter(j=>Jobs.matches(j,tab===2,query,filter));
 const by=[j=>j.min||Infinity,j=>j.km||Infinity,j=>-j.lo,j=>-T.net(j),()=>0][sorts.indexOf(order)];
 return shown.sort((a,b)=>by(a)-by(b))
}
function summaryText(){
 if(!state.jobs.length)return '找到顺路的家教';
 return state.limit+' 分钟内有 '+state.jobs.filter(j=>j.min&&j.min<=state.limit).length+' 份'
}
function home(){
 const hasJobs=state.jobs.length>0;
 return `<div class="between title"><h1>${tab===2?'我的收藏':'家教清单'}</h1>${hasJobs?'<small>点标题查看 · 长按编辑</small>':''}</div>`+
 (tab===0?`<section class="hero">${art}<div class="front"><p>${state.origin?'从 '+e(state.origin)+' 出发':'公交 · 地铁'}</p>
 <h2 id="summary">${summaryText()}</h2>
 ${!hasJobs?btn('tab:1','粘贴微信消息','','import'):keyReady()?'<p class="row hint">'+ico('down')+'下拉刷新通勤</p>':btn('tab:3','设置通勤')}</div></section>`:'')+
 `<div class="row search mt">${ico('search')}<input id="query" type="search" value="${e(query)}" placeholder="搜索地址、科目、编号或上课时间"></div>
 <div class="tools">
 <div id="toolbar" class="between toolbar"><span id="count" class="muted"></span>${select('sort',sorts,order)}${btn('filter','筛选'+(JSON.stringify(filter)!==JSON.stringify(emptyFilter())?' ·':''),'link','filter')}${btn('multi','批量','secondary','tasks')}</div>
 <div id="selection" class="between" hidden></div>
 <div id="progress" role="status"></div></div><div id="cards"></div>`
}
function drawList(){
 if(!$('cards'))return;
 const shown=multi?multi.rows:visibleJobs();
 if($('summary'))$('summary').textContent=summaryText();
 $('count').textContent=shown.length+' 份';
 document.querySelector('[data-a="multi"]').disabled=busy||!shown.length;
 showProgress();
 $('cards').innerHTML=shown.map(card).join('')||`<div class="box empty">${ico(tab===2?'star':'list')}<h3>${!state.jobs.length&&tab===0?'还没有家教记录':tab===2?'暂无符合条件的收藏':'没有匹配的家教'}</h3><p>${!state.jobs.length&&tab===0?'复制一条或多条微信消息，自动识别<br>科目、年级、时薪和上课地点。':tab===2?'点清单上的星标即可收藏。':'试试放宽通勤时间或清除筛选。'}</p>${tab===0&&!state.jobs.length?btn('example','用示例试一下','link mt'):btn('reset','清除筛选','link mt')}</div>`;
 if(multi)drawSelection()
}
function card(j){
 const color=j.min<=state.limit?'green':j.min<=state.limit*2?'amber':'red';
 const title=e(j.grade||'年级待确认')+' · '+e(j.subject||'科目待确认');
 const action=multi?`role="checkbox" aria-checked="${multi.ids.has(j.uid)}" tabindex="0" data-a="pick:${j.uid}"`:'';
 // Only the title and the explicit view button open details. Whitespace stays inert.
 return `<article class="card" data-job="${j.uid}" ${action}>
 <div class="between"><div class="row wrap">${j.min?'<span class="'+color+'">'+(estimate(j)?'约 ':'')+'<b class="num">'+j.min+'</b> 分钟</span>':'<span class="pill warn">'+(hasAddress(j)?'通勤待查':'缺少地址')+'</span>'}
 <small>${j.km?j.km+' km':''} ${j.route?j.route.changes+' 次换乘':Jobs.manual(j)?'手填':''}</small></div>
 ${multi?'<span class="tick">'+ico('check')+'</span>':`<button data-a="star:${j.uid}" aria-label="${j.star?'取消收藏':'收藏'}" class="star ${j.star?'on':''}">${ico('star')}</button>`}</div>
 <div class="between wrap"><h3>${multi?title:btn('view:'+j.uid,title,'job-title')}</h3><span class="money">${price(j)}</span></div>
 <p class="row location">${ico('pin')}${e(j.address||'地点待补充')}</p>
 ${estimate(j)?'<p class="match">估算至 '+e(j.route.to)+(j.route.options?.length>1?' · 可换地点':'')+'</p>':''}
 <p class="row schedule">${ico('time')}${e(j.time||'时间待确认')}</p>
 ${j.error?'<p class="amber">'+(j.route?'保留上次结果 · ':'')+e(j.error)+'</p>':''}
 <div class="bottom"><span class="pill">${e(j.status)}</span><span class="grow">综合 <b>${net(j)}</b></span>${multi?'':btn('map:'+j.uid,'路线','link')+btn('view:'+j.uid,'查看','link view')}</div></article>`
}
function routeInfo(j){
 return (j.route?`<div class="note"><b>高德地图 · ${estimate(j)?'约 ':''}${j.min} 分钟 · ${j.km} km</b><br>${e(j.route.from)} → ${e(j.route.to)}<br>${e(j.route.lines)} · 换乘 ${j.route.changes} 次<br>步行约 ${j.route.walk} 米 · ${e(j.route.when)}<br>${estimate(j)?'按高德匹配地点估算。道路或片区范围较大时，偏差可能超过 10 分钟。':'路线仅供参考'}</div>`:'')+
 (j.error?'<div class="note">'+(j.route?'保留上次结果 · ':'')+e(j.error)+'</div>':'')+destinationChoices(j)
}
function details(j){
 const manual=Jobs.manual(j);
 const items=[['上课地点',j.address||'地点待补充'],['上课时间',j.time||'时间待确认'],['课时',[(j.count?j.count+' 次/周':''),(j.duration?j.duration+' 小时/次':'')].filter(Boolean).join(' · ')],['其他要求',j.need],['我的备注',j.note]];
 modal('家教详情',`<div class="between"><small>${e(j.id||'未编号')}</small><span class="pill">${e(j.status)}</span></div>
 <div class="between wrap mt"><h2>${e(j.grade||'年级待确认')} · ${e(j.subject||'科目待确认')}</h2><b class="green">${price(j)}</b></div>
 ${manual?`<div class="note">手填通勤　${[j.min?j.min+' 分钟':'',j.km?j.km+' km':''].filter(Boolean).join(' · ')}</div>`:''}
 ${routeInfo(j)}
 <div class="row">${btn('map:'+j.uid,j.route?'打开高德路线':keyReady()&&!manual?'查询路线':'高德搜地点','link','pin')}</div>
 ${items.filter(([,v])=>v).map(([k,v])=>`<div class="result"><small>${k}</small><div>${e(v)}</div></div>`).join('')}
 <div class="note">${incomeText(j)}</div>
 <details class="mt"><summary>查看微信原文</summary><pre>${e(j.raw)}</pre></details>
 <div class="foot">${btn('edit:'+j.uid,'编辑家教','primary wide','pen')}</div>`);
 viewing=j
}

// Freeze the filtered rows during selection so "select all" never reaches hidden jobs.
function beginMulti(){
 if(busy||multi)return;
 const rows=visibleJobs();
 if(!rows.length)return;
 multi={rows,ids:new Set()};
 $('toolbar').hidden=true;$('selection').hidden=false;
 $('query').disabled=true;
 for(const b of document.querySelectorAll('main .top button,main .hero button'))b.disabled=true;
 $('nav').className='actions';
 drawList()
}
function leaveMulti(){
 multi=null;
 render()
}
function selectedRows(){return multi.rows.filter(j=>multi.ids.has(j.uid))}
function drawSelection(){
 const n=multi.ids.size,all=n===multi.rows.length;
 const hint=document.querySelector('.hero .hint');
 if(hint)hint.innerHTML=ico('down')+(n?'下拉刷新已选 '+n+' 份':'勾选后下拉刷新');
 $('selection').innerHTML=btn('pickAll',all?'清空':'全选','link')+'<b>已选 '+n+' / '+multi.rows.length+' 份</b>'+btn('exitMulti','取消','link');
 const unstar=n&&selectedRows().every(j=>j.star);
 $('nav').innerHTML=btn('bulkStar',unstar?'取消收藏':'收藏','','star')+
 btn('bulkEdit','批量编辑','primary','pen')+btn('bulkDelete','删除','danger','trash');
 for(const b of $('nav').children)b.disabled=!n
}
function pick(target,id){
 if(id){
  if(multi.ids.has(id))multi.ids.delete(id);else multi.ids.add(id);
  target.setAttribute('aria-checked',multi.ids.has(id))
 }else{
  multi.ids=multi.ids.size===multi.rows.length?new Set():new Set(multi.rows.map(j=>j.uid));
  for(const el of $('cards').children)el.setAttribute('aria-checked',multi.ids.has(el.dataset.job))
 }
 drawSelection()
}
function bulkEditor(){
 const n=multi.ids.size;
 modal('批量编辑 · '+n+' 份',`<p>只修改填过的项目，留空的内容保持原样。</p>
 <div class="half"><label>跟进状态${select('status',['保持原样',...statuses],'保持原样')}</label>
 <label>收藏${select('favorite',['保持原样','收藏','取消收藏'],'保持原样')}</label></div>
 <div class="half">${field('grade','年级')}${field('subject','科目')}
 ${field('lo','最低时薪（元）','','number')}${field('hi','最高时薪（可空）','','number')}</div>
 <p>只填最低时薪时，按固定时薪保存。</p>
 <div class="half">${field('duration','每次小时','','number')}${field('countWeek','每周次数','','number')}</div>
 ${field('time','上课时间')}${field('note','追加备注','','text','保留每条原有的备注')}
 <details class="mt"><summary>统一修改地点或要求</summary>${field('address','上课地点')}
 <p>地点变动会清空对应的通勤时间和距离，包括手填值。</p>${field('need','其他要求')}</details>
 <div class="foot">${btn('applyBulk','保存到 '+n+' 份家教','primary wide')}</div>`)
}
function applyBulk(){
 const values={};
 for(const field of $('sheet').querySelectorAll('input,select')){
  if(field.validity.badInput)return toast('请检查数字格式');
  if(field.tagName==='SELECT'&&!field.selectedIndex)continue;
  values[field.id==='countWeek'?'count':field.id]=field.value
 }
 const patch=Jobs.patch(values), rows=selectedRows();
 changeRows(rows,patch,'已更新 '+rows.length+' 份家教')
}
function toggleDelete(confirm){
 if(busy)return toast('请先停止路线查询再删除');
 $('sheet').querySelector('[data-a="delete"]').hidden=confirm;
 $('deleteCheck').hidden=!confirm;
 if(confirm)$('sheet').scrollTop=$('sheet').scrollHeight
}
function confirmDelete(rows){
 const n=rows.length;
 modal('删除 '+n+' 份家教？','<p>将同时移除原文、备注和通勤信息。删除后可在 8 秒内撤销。</p>'+
   '<div class="half">'+btn('close','取消','secondary wide')+btn('remove:'+rows[0].uid,'确认删除','danger wide')+'</div>')
}
function replaceJobs(next){
 const before=state.jobs;
 state.jobs=next;
 try{save()}catch(err){state.jobs=before;throw err}
 closeSheet();leaveMulti();
 return before
}
function changeRows(rows,patch,message){
 if(busy||!rows.length)return;
 const set=new Set(rows);
 const next=patch?state.jobs.map(j=>set.has(j)?{...j,...Jobs.changes(j,patch)}:j):state.jobs.filter(j=>!set.has(j));
 undoJobs=replaceJobs(next);
 clearTimeout(timer);
 $('toast').innerHTML=e(message)+btn('undo','撤销','undo');
 timer=setTimeout(clearUndo,8000)
}
function clearUndo(){
 if(!undoJobs)return;
 clearTimeout(timer);undoJobs=null;$('toast').textContent=''
}
function undo(){
 if(!undoJobs)return;
 replaceJobs(undoJobs);toast('已撤销')
}

// Swiping never triggers a long press. Touch and pointer events share a single click guard.
let press=null,pulling=null,ignoreClick=false;
function stopPress(){
 if(press)clearTimeout(press.timer);
 press=null
}
function stopPull(){
 pulling=null;$('pull').hidden=true
}
document.addEventListener('pointerdown',ev=>{
 ignoreClick=false;stopPress();
 if(!ev.isPrimary||ev.button!==0||multi||!$('mask').hidden)return;
 const card=ev.target.closest('.card');
 if(!card||ev.target.closest('button:not(.job-title)'))return;
 press={x:ev.clientX,y:ev.clientY,timer:setTimeout(()=>{
  stopPress();stopPull();ignoreClick=true;
  const j=state.jobs.find(x=>x.uid===card.dataset.job);
  if(!j||multi||!$('mask').hidden)return;
  editor(j);N?.longPressFeedback?.()
 },480)}
},{passive:true});
document.addEventListener('pointermove',ev=>{
 if(press&&Math.hypot(ev.clientX-press.x,ev.clientY-press.y)>10){ignoreClick=true;stopPress()}
},{passive:true});
for(const type of ['pointerup','pointercancel','scroll'])document.addEventListener(type,stopPress,{passive:true});
window.addEventListener('blur',()=>{stopPress();stopPull()});
document.addEventListener('contextmenu',ev=>{if(ev.target.closest('.card'))ev.preventDefault()});
document.addEventListener('click',ev=>{
 if(ignoreClick&&ev.detail){ignoreClick=false;ev.preventDefault();ev.stopImmediatePropagation()}
},true);
document.addEventListener('keydown',ev=>{
 if((ev.key===' '||ev.key==='Enter')&&ev.target.matches('article[data-a]')){
  ev.preventDefault();ev.target.click()
 }
});
document.addEventListener('touchstart',ev=>{
 stopPull();
 if(ev.touches.length!==1||scrollY>0||busy||multi&&!multi.ids.size||!$('mask').hidden||!$('cards')||!state.jobs.length||
    ev.target.closest('nav,input,select,textarea,button:not(.job-title),#toast'))return;
 const t=ev.touches[0];pulling={x:t.clientX,y:t.clientY,ready:false}
},{passive:true});
document.addEventListener('touchmove',ev=>{
 if(!pulling)return;
 const t=ev.touches[0],dy=t.clientY-pulling.y,dx=Math.abs(t.clientX-pulling.x);
 if(dy<0||dx>Math.max(12,dy)||scrollY>0)return stopPull();
 if(dy<10&&$('pull').hidden)return;
 stopPress();
 if(ev.cancelable)ev.preventDefault();
 pulling.ready=dy>=82;
 $('pull').hidden=false;
 $('pull').textContent=(pulling.ready?'松开刷新':'下拉刷新')+(multi?'已选 '+multi.ids.size+' 份':'通勤')
},{passive:false});
document.addEventListener('touchend',()=>{
 if(!pulling)return;
 const ready=pulling.ready;
 if(!$('pull').hidden)ignoreClick=true;
 stopPull();
 if(ready&&!busy&&$('mask').hidden)refresh(multi?selectedRows():visibleJobs())
},{passive:true});
document.addEventListener('touchcancel',stopPull,{passive:true});
