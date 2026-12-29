'use strict';
const hasAddress=Jobs.hasAddress;
const estimate=j=>j.route&&(j.route.approximate||j.route.approximateOrigin||T.coarse(j.address));
let multi=null,viewing=null,undoJobs=null;
let quick='all';
const quickOptions={
 all:()=>true,near:j=>j.min>0&&j.min<=state.limit,direct:Jobs.direct,metro:j=>Planner.metro(j,pref.walk).has,pending:j=>!j.min
};
const matchesList=j=>Jobs.matches(j,tab===2,query,filter)&&metroMatches(j);
const baseJobs=()=>state.jobs.filter(j=>matchesList(j)&&!!blocked(j).length===filter.excluded);
function excludedLabel(j,preview=false){
 const words=blocked(j);
 return words.length?'<p class="pill warn">'+(preview?'导入后隐藏':'已排除')+' · '+e(words.join('、'))+'</p>':''
}
function visibleJobs(base=baseJobs()){
 if(order==='智能推荐')return sortedSmart(base.filter(quickOptions[quick]));
 const by=[j=>j.min||Infinity,j=>j.km||Infinity,j=>-j.lo,j=>-T.net(j),()=>0,j=>Jobs.weekMinutes(j)||Infinity,j=>-Jobs.weekPay(j)][sorts.indexOf(order)];
 return base.filter(quickOptions[quick]).sort((a,b)=>by(a)-by(b))
}
function quickTabs(rows){
 const labels={all:'全部',near:state.limit+'分内',metro:'地铁',direct:'直达',pending:'待查'};
 return Object.keys(labels).map(k=>`<button data-a="quick:${k}" aria-pressed="${quick===k}">${labels[k]} <b>${rows.filter(quickOptions[k]).length}</b></button>`).join('')
}
function home(){
 const hasJobs=state.jobs.length>0;
 return `<header class="mast">
 <div class="between top title"><div class="row"><span class="mark">${ico('book')}</span><h1>${tab===2?'我的收藏':'课途'}</h1></div>
 <div class="row shortcuts">${hasJobs?btn('overview','地图','','overview')+btn('pairs','顺路','','pair')+'<button data-a="find" aria-label="搜索">'+ico('search')+'</button>':''}${btn('tab:1','导入','primary','add')}</div></div>
 ${hasJobs?`<div class="between hero origin">${btn('tab:3','<span>'+e(state.origin||'设置出发点')+'</span><b>'+e(keyReady()?(state.slot||'现在')+'出发':'设置通勤')+'</b>'+ico('right'),'start','pin')}
 <span class="hint">${ico('down')}下拉刷新</span></div>`:''}</header>
 <div class="row search" id="searchBar" ${query?'':'hidden'}>${ico('search')}<input id="query" type="search" value="${e(query)}" placeholder="地址、科目、编号或时间">${btn('hideFind','取消','link')}</div>
 <div class="tools" ${hasJobs?'':'hidden'}>
 <div id="quickTabs"></div>
 <div id="toolbar" class="between toolbar">
 <div class="row order">${ico('sort')}${select('sort',sorts,order)}</div>
 ${btn('filter','筛选'+(JSON.stringify(filter)!==JSON.stringify(emptyFilter())?' •':''),'link','filter')}
 ${btn('multi','对比 / 批量','secondary','compare')}</div>
 <div id="selection" class="between" hidden></div>
 <div id="hiddenJobs"></div><div id="progress" role="status"></div></div><div id="cards"></div>`
}
function drawList(){
 if(!$('cards'))return;
 const base=baseJobs(),shown=multi?multi.rows:visibleJobs(base);
 $('quickTabs').innerHTML=quickTabs(base);
 $('quickTabs').hidden=!!multi;
 const excluded=pref.exclude.length?state.jobs.filter(j=>matchesList(j)&&blocked(j).length).length:0;
 $('hiddenJobs').innerHTML=multi||(!excluded&&!filter.excluded)?'':btn('toggleExcluded',filter.excluded?'正在查看已排除的订单 · 返回清单':'关键词已排除 '+excluded+' 单 · 查看','link','filter');
 document.querySelector('[data-a="multi"]').disabled=busy||!shown.length;
 showProgress();
 let empty=`<div class="box empty">${ico(tab===2?'star':'list')}<h3>${tab===2?'暂无符合条件的收藏':'没有匹配的家教'}</h3><p>${tab===2?'点清单上的星标即可收藏。':'试试放宽通勤时间或清除筛选。'}</p>${btn('reset','清除筛选','link mt')}</div>`;
 if(!state.jobs.length&&tab===0)empty=`<section class="hero intro">${art}<div class="front"><p>公交 · 地铁</p><h2>找到顺路的家教</h2>${btn('tab:1','粘贴微信消息','','import')}</div></section><div class="box welcome"><h3>从第一批家教开始</h3><p>粘贴微信原文，核对每单的地址和报价，再比较通勤与收入。</p>
 ${btn('example','用示例试一下','link','book')}${btn('tab:3','设置通勤','link','pin')}</div>`;
 $('cards').innerHTML=shown.map(card).join('')||empty;
 if(multi)drawSelection()
}
function card(j){
 const color=j.min<=state.limit?'green':j.min<=state.limit*2?'amber':'red';
 const shortSubject={'数学、物理、化学':'数理化','语文、数学、英语':'语数英','物理、化学、生物':'物化生'};
 const subject=!multi&&Object.hasOwnProperty.call(shortSubject,j.subject)?shortSubject[j.subject]:j.subject;
 const title=e(j.grade||'年级待确认')+' · '+e(subject||'科目待确认');
 const action=multi?`role="checkbox" aria-checked="${multi.ids.has(j.uid)}" tabindex="0" data-a="pick:${j.uid}"`:'';
 const time=j.min?`${estimate(j)?'约':''}<b class="num">${j.min}</b>分`:hasAddress(j)?'待查':'缺地址';
 const trip=[transfers(j),j.route&&Number.isFinite(j.route.walk)?'步行 '+j.route.walk+' m':'',j.count?j.count+' 次/周':''].filter(Boolean);
 const flags=estimate(j)?'估算至 '+j.route.to:'';
 const schedule=j.time||'时间待确认';
 return `<article class="card" data-job="${j.uid}" ${action}>
 <div class="row headline"><h3>${multi?title:btn('view:'+j.uid,title,'job-title')}</h3>${rankBadge(j)}<span class="money">${price(j)}</span>
 ${multi?'<span class="tick">'+ico('check')+'</span>':`<button data-a="star:${j.uid}" aria-label="${j.star?'取消收藏':'收藏'}" class="star ${j.star?'on':''}">${ico('star')}</button>`}</div>
 <div class="row course">
 <div class="travel ${j.min?color:'unknown'}"><div>${time}</div><small>${j.km?j.km+' km':'单程'}</small></div>
 <div class="grow"><p class="location">${ico('pin')}<span>${e(j.address||'地点待补充')}</span></p>
 <p class="schedule">${ico('time')}<span>${e(schedule)}</span></p>
 <p class="ride">${e(trip.join(' · ')||'通勤待确认')}</p></div></div>
 ${excludedLabel(j)}
 ${flags?'<p class="match">'+e(flags)+(j.route.options?.length>1?' · 可换地点':'')+'</p>':''}
 ${j.error?'<p class="amber">'+(j.route?'保留上次结果 · ':'')+e(j.error)+'</p>':''}
 <div class="bottom">${multi?'<span class="pill">'+e(j.status)+'</span>':btn('stage:'+j.uid,e(j.status)+ico('chevron'),'stage')}
 <span class="grow">综合 <b>${net(j)}</b></span>${multi?'':btn('map:'+j.uid,'路线','link')+btn('view:'+j.uid,'查看','link view')}</div></article>`
}
function transfers(j){
 if(Jobs.manual(j))return '手填通勤';
 if(j.route?.changes==null||j.route.lines==='推荐方案')return '';
 const m=Planner.metro(j,pref.walk);
 if(m.direct)return '地铁直达';
 return (m.has?'地铁 · ':'')+(Jobs.direct(j)?'直达':'换乘 '+j.route.changes+' 次')
}
function weekly(j){
 const n=Jobs.weekMinutes(j);
 return !n?'待确认':n<60?n+' 分钟':Math.floor(n/60)+' 小时'+(n%60?' '+n%60+' 分':'')
}
const weekMoney=j=>Jobs.weekPay(j)?'¥'+range(Jobs.weekPay(j),Jobs.weekPay(j,j.hi)):'待确认';
function updateStage(j){
 modal('跟进状态',`<p>${e(j.grade+' · '+j.subject+'　'+j.address)}</p><div class="stages">${statuses.map((s,i)=>btn('setStage:'+i,s+(j.status===s?ico('check'):''),j.status===s?'on':'')).join('')}</div>`);
 viewing=j
}
function comparison(){
 const rows=selectedRows();
 if(rows.length<2)return toast('请至少选两单');
 const fields=[
  ['单程',j=>j.min?(estimate(j)?'约 ':'')+j.min+' 分':'待查',j=>j.min],
  ['距离',j=>j.km?j.km+' km':'待查',j=>j.km],
  ['换乘',j=>transfers(j)||'待查'],
  ['步行',j=>Number.isFinite(j.route?.walk)?j.route.walk+' m':'—'],
  ['周通勤',weekly,Jobs.weekMinutes],
  ['报价',price,j=>j.lo,true],['综合时薪',net,j=>T.net(j),true],['周收入',weekMoney,j=>Jobs.weekPay(j),true],
  ['上课地点',j=>j.address||'待补充'],['课时',j=>(j.count||'—')+' 次/周 × '+(j.duration?+j.duration.toFixed(2):'—')+' 小时'],
  ['时间',j=>j.time||'待确认'],['跟进',j=>j.status],['要求',j=>j.need||'—'],['备注',j=>j.note||'—']
 ];
 const body=fields.map(([label,show,value,max])=>{
  const scores=value?rows.map(j=>value(j)).filter(n=>n>0):[];
  const best=new Set(scores).size>1?(max?Math.max(...scores):Math.min(...scores)):null;
  return `<tr><th scope="row">${label}</th>${rows.map(j=>`<td class="${best!==null&&value(j)===best?'best':''}">${e(show(j))}${j.error&&label==='单程'?'<small>刷新失败</small>':''}</td>`).join('')}</tr>`
 }).join('');
 const headers=rows.map(j=>`<th scope="col"><b>${e(j.grade||'年级待定')}</b><span>${e(j.subject||'科目待定')}</span>${j.id?btn('jobCopy:'+j.uid,e(j.id),'link','copy'):''}</th>`).join('');
 modal('对比 '+rows.length+' 单',`<p class="compareInfo">${rows.length>2?'左右滑动查看更多。':''}绿色标出已知数据中较短的通勤或较高的收入。报价区间按下限比较。</p>
 <div id="comparison"><table><thead><tr><th>${ico('compare')}</th>${headers}</tr></thead><tbody>${body}</tbody></table></div>
 <p class="mt">周通勤按每次往返估算。综合时薪计入往返时间，未扣车费和中介费。点编号可复制到微信搜索。</p>`)
}
function routeInfo(j){
 return (j.route?`<div class="note"><b>高德地图 · ${estimate(j)?'约 ':''}${j.min} 分钟 · ${j.km} km</b><br>${e(j.route.from)} → ${e(j.route.to)}<br>${e(j.route.lines)} · 换乘 ${j.route.changes} 次<br>步行约 ${j.route.walk} 米 · ${e(j.route.when)}<br>${estimate(j)?'按高德匹配地点估算。道路或片区范围较大时，偏差可能超过 10 分钟。':'路线仅供参考'}</div>`:'')+
 (j.error?'<div class="note">'+(j.route?'保留上次结果 · ':'')+e(j.error)+'</div>':'')+destinationChoices(j)
}
function details(j){
 const manual=Jobs.manual(j);
 const items=[['上课地点',j.address||'地点待补充'],['上课时间',j.time||'时间待确认'],['课时',[(j.count?j.count+' 次/周':''),(j.duration?j.duration+' 小时/次':'')].filter(Boolean).join(' · ')],['其他要求',j.need],['我的备注',j.note]];
 modal('家教详情',`<div class="between">${j.id?btn('jobCopy:'+j.uid,e(j.id),'link','copy'):'<small>未编号</small>'}<span class="pill">${e(j.status)}</span></div>
 <div class="between wrap mt"><h2>${e(j.grade||'年级待确认')} · ${e(j.subject||'科目待确认')}</h2><b class="green">${price(j)}</b></div>
 ${manual?`<div class="note">手填通勤　${[j.min?j.min+' 分钟':'',j.km?j.km+' km':''].filter(Boolean).join(' · ')}</div>`:''}
 ${routeInfo(j)}
 <div class="row">${btn('map:'+j.uid,j.route?'打开高德路线':keyReady()&&!manual?'查询路线':'高德搜地点','link','pin')}</div>
 ${items.filter(([,v])=>v).map(([k,v])=>`<div class="result"><small>${k}</small><div>${e(v)}</div></div>`).join('')}
 <div class="note">${incomeText(j)}<br>每周往返通勤　${weekly(j)}</div>
 <details class="mt"><summary>查看或修改询问文案</summary><textarea id="inquiry" rows="4" aria-label="询问文案">${e(Planner.message(j))}</textarea><p>复制后到微信粘贴。修改仅在本次查看时保留。</p></details>
 <details><summary>查看微信原文</summary><pre>${e(j.raw)}</pre></details>
 <div class="foot inquiryBar">${btn('edit:'+j.uid,'编辑家教','secondary','pen')}${btn('contactCopy','复制询问文案','primary grow','copy')}</div>`);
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
 $('selection').innerHTML=btn('pickAll',all?'清空':'全选','link')+'<b>已选 '+n+' / '+multi.rows.length+' 份</b>'+(n>=2?btn('selectedPairs','顺路','link'):'')+btn('exitMulti','取消','link');
 const unstar=n&&selectedRows().every(j=>j.star);
 $('nav').innerHTML=btn('compare','对比','primary','compare')+btn('bulkStar',unstar?'取消收藏':'收藏','','star')+
 btn('bulkEdit','批量编辑','','pen')+btn('bulkDelete','删除','danger','trash');
 for(const b of $('nav').children)b.disabled=b.dataset.a==='compare'?n<2:!n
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
