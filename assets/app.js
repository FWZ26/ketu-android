'use strict';
const $=id=>document.getElementById(id), N=window.Android, T=Tutor;
const e=s=>String(s??'').replace(/[&"'<>]/g,x=>({'&':'&amp;','"':'&quot;',"'":'&#39;','<':'&lt;','>':'&gt;'}[x]));
const icons={
 overview:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',pair:'M6 8V4m-3 3 3-3 3 3M6 8v4a6 6 0 0 0 6 6h5M18 14a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm0 0v5',
 compare:'M3 5h7v14H3zM14 5h7v14h-7z',sort:'M4 6h16M4 12h11M4 18h6',
 copy:'M8 8h12v13H8zM15 4V3H3v13h1',chevron:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 cut:'M3 12h18M12 2v6m-3-3 3 3 3-3m-3 17v-6m-3 3 3-3 3 3',
 down:'M12 3v16m-6-6 6 6 6-6',
 tasks:'m3 6 2 2 4-4M12 7h9M3 16l2 2 4-4m3 3h9',
 pen:'M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
 check:'M5 12l4 4L19 6',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
 add:'M12 5v14M5 12h14',import:'M12 3v12m-5-5 5 5 5-5M4 14v6h16v-6',
 star:'m12 2 3.1 6.5 7 1-5.1 5 .9 7-5.9-3.4-5.9 3.4.9-7-5.1-5 7-1Z',
 gear:'M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0m6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 time:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0m10-6v6l4 2',
 search:'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0m12 5 6 6',
 close:'M6 6l12 12M6 18 18 6',filter:'M3 5h18l-7 8v6l-4 2v-8Z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14'
};
const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
const art='<svg class="art" viewBox="0 0 175 144"><path fill="#216b5d" d="M0 144 30 64l51 22 50-35 44 16v77z"/><path fill="#35816d" d="m6 144 27-70 49 23-9 47zm78 0 10-47 43-31 38 14v64z"/><path d="M0 134q30-42 60-17t57-24" stroke="#d1f6ae" stroke-width="3" stroke-dasharray="4 7"/><circle cx="30" cy="115" r="6" fill="#fdd790"/><path d="M116 96c-6-8-29-29-29-48a29 29 0 0 1 58 0c0 19-22 40-29 48" fill="#d1f6ae"/><path fill="#105850" d="M102 39q7-3 13 1v20q-6-4-13-1zm28 0q-7-3-13 1v20q6-4 13-1z"/></svg>';
const btn=(act,label,cls='',i='')=>`<button type="button" class="${cls}" data-a="${act}">${i?ico(i):''}${label}</button>`;
const field=(id,title,v='',type='text',hint='')=>`<label>${title}<input type="${type}" id="${id}" value="${e(v)}" placeholder="${e(hint)}" ${type==='number'?'min="0" step="any" inputmode="decimal"':''}></label>`;
const select=(id,items,v)=>`<select id="${id}">${items.map(x=>'<option '+(x===v?'selected':'')+'>'+e(x)+'</option>').join('')}</select>`;
const check=(id,label,v)=>`<label class="check"><input type="checkbox" id="${id}" ${v?'checked':''}>${label}</label>`;
const val=id=>$(id).value.trim(),num=id=>Math.max(0,Number(val(id))||0);
const statuses=['待筛选','已联系','已接单','不考虑','已失效'],sorts=['通勤最短','距离最近','时薪最高','综合时薪最高','最新导入','周通勤最短','周收入最高','智能推荐'];
const emptyFilter=()=>({max:0,lo:0,grade:'',subject:'',status:'全部状态',pending:false,metro:metroModes[0],excluded:false});
let state=JSON.parse((N?N.load():localStorage.getItem('ketu'))||'null')||{jobs:[],city:'广州',code:'020',origin:'',limit:30,slot:''};
let tab=0,query='',filter=emptyFilter(),order='智能推荐',draft=[],editing=null,raw='',timer,restoreData,queue=[],busy=false,seq=0,session=0;
const uid=()=>Date.now().toString(36)+'_'+(++seq);
// Keep third-party route details in memory. Only user-entered commute values belong in backups.
function localJob(j){return {...j,route:null,match:undefined,choice:undefined,error:'',min:j.route?0:j.min,km:j.route?0:j.km}}
const save=()=>{const data=JSON.stringify({...state,jobs:state.jobs.map(localJob)});if(N){if(!N.save(data))throw Error('保存失败，请检查手机剩余空间')}else localStorage.setItem('ketu',data)};
const range=(a,b)=>!a?'待确认':Math.round(a)+(b&&Math.round(b)!==Math.round(a)?'–'+Math.round(b):'');
const price=j=>j.lo?'¥'+range(j.lo,j.hi)+'/时':'薪资待确认';
const net=j=>T.net(j)?'¥'+range(T.net(j),T.net(j,j.hi))+'/时':'待计算';
const keyReady=()=>N&&N.configured()&&state.origin;
function toast(msg){clearUndo();$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3300)}
function modal(title,body){
 clearUndo();stopPress();stopPull();
 viewing=null;editing=null;
 $('mask').hidden=false;document.body.style.overflow='hidden';
 $('sheet').innerHTML='<div class="head"><div class="between"><h2>'+e(title)+'</h2>'+btn('close','关闭','link','close')+'</div>'+
 '<div id="discard" class="between" hidden><b>放弃未保存的修改？</b>'+btn('keep','继续编辑','link')+btn('discard','放弃','danger')+'</div></div>'+body;
 $('sheet').scrollTop=0
}
function closeSheet(){$('mask').hidden=true;$('sheet').innerHTML='';document.body.style.overflow='';editing=null;viewing=null}
function requestClose(){
 if($('deleteCheck')&&!$('deleteCheck').hidden){toggleDelete(false);return}
 if((editing||$('pieces')||$('sheet').querySelector('[data-a="applyBulk"]'))&&
   [...$('sheet').querySelectorAll('input,select,textarea')].some(x=>x.tagName==='SELECT'?!x.selectedOptions[0].defaultSelected:x.value!==x.defaultValue)){
  $('discard').hidden=false;return
 }
 closeSheet()
}
window.back=()=>{if(!$('mask').hidden)requestClose();else if(multi)leaveMulti();else if(tab===1&&draft.length){draft=[];render()}else if(tab!==0)go(0);else return false;return true};
function go(t){if($('raw'))raw=$('raw').value;clearUndo();closeSheet();tab=t;render();scrollTo(0,0)}
function render(){
 $('nav').className='';
 $('nav').innerHTML=['清单','导入','收藏','设置'].map((label,i)=>btn('tab:'+i,label,i===tab?'on':'',['list','import','star','gear'][i])).join('');
 const list=tab===0||tab===2;
 $('main').className=list?'listing':'';
 $('main').innerHTML=list?home():`<div class="row pageTitle"><span class="mark">${ico('book')}</span><h1>${tab===1?(draft.length?'核对订单':'导入微信消息'):'偏好与数据'}</h1></div>`+(tab===1?paste():settings());
 if(list)drawList()
}
const sample='DEMO000001\n地址：示例区春风大道\n年级：高一\n科目：数理化\n次数：一周两次，周三和周五晚上，每次两小时\n薪资：100-120/h\n要求：课后整理错题';
let onlyReview=false;
function reviewFlags(j){
 return [j.dup,...blocked(j),...T.missing(j)].filter(Boolean)
}
function importSummary(){
 const checked=draft.filter(j=>j.take).length;
 const b=document.querySelector('[data-a="commit"]');
 if(b){b.textContent='导入已选 '+checked+' 单';b.disabled=!checked}
}
function paste(){
 if(!draft.length)return `<div class="box entry"><h3>粘贴微信原文</h3><p>可以一次粘贴多单，下一步可检查分单位置。</p>
 <textarea class="mt" id="raw" rows="10" placeholder="长按粘贴家教信息…">${e(raw)}</textarea><div class="between">${btn('example','填入示例','link')}${btn('clear','清空','link')}</div>
 ${btn('parse','识别并预览','primary wide')}</div><p class="mt">仅处理你粘贴的内容。建议去掉电话、姓名和具体门牌。</p>`;
 const flagged=draft.filter(j=>reviewFlags(j).length).length,selected=draft.filter(j=>j.take).length;
 if(!flagged)onlyReview=false;
 return `<div class="reviewBar"><div class="between"><b>共 ${draft.length} 单</b>
 ${flagged?btn('review',onlyReview?'查看全部':'待核对 '+flagged,'reviewToggle '+(onlyReview?'primary':'warn')):'<span class="green">主要字段齐全</span>'}
 ${btn('cuts','调整分单','link','cut')}</div>
 <p>重复或相似订单默认不选。缺项可点编辑补充。</p></div>`+
 draft.map((j,i)=>{
  const missing=T.missing(j);
  if(onlyReview&&!reviewFlags(j).length)return '';
  return `<div class="box preview"><div class="between">
  ${check('take'+i,'第 '+(i+1)+' 单　'+e(j.id),j.take)}
  ${btn('draft:'+i,'编辑','link','pen')}</div>
  <div class="between wrap"><h3>${e(j.grade||'年级待确认')} · ${e(j.subject||'科目待确认')}</h3><b>${price(j)}</b></div>
  <p>${e(j.address||'地址缺失')}</p><p>${e(j.time||'时间待确认')}</p>
  <p>${j.count||'—'} 次/周　${j.duration?+j.duration.toFixed(2):'—'} 小时/次　${j.pay?'原价 '+e(j.pay):''}</p>
  ${j.dup?'<span class="pill bad">'+j.dup+'</span> ':''}${missing.length?'<span class="pill warn">请核对'+missing.join('、')+'</span>':''}
  ${excludedLabel(j,true)}
  <details><summary>核对本单原文</summary><pre>${e(j.raw)}</pre></details></div>`
 }).join('')+
 `<div class="confirmImport"><p>${keyReady()?'导入后自动刷新一次通勤，优先查新订单。':'可在设置启用高德，或手填通勤。'}</p>
 <div class="row">${btn('redo','返回原文','link')}<button data-a="commit" class="primary grow" ${selected?'':'disabled'}>导入已选 ${selected} 单</button></div></div>`
}
function adjustCuts(){
 const source=draft.map(j=>j.raw).join('\n---\n');
 modal('调整分单',`<p>在两单之间单独放一行 <b>---</b>。删掉分隔行就能合并。只按分隔行分单，改过的订单会重新识别。</p>
 <textarea id="pieces" class="mt" rows="12">${e(source)}</textarea>
 <div class="between">${btn('insertCut','光标处分单','secondary','cut')}<b id="pieceCount">${draft.length} 单</b></div>
 <div class="foot">${btn('splitManual','按分隔行预览','primary wide')}</div>`)
}
function pieceCount(){
 $('pieceCount').textContent=T.manualSplit($('pieces').value).length+' 单'
}
function insertCut(){
 const el=$('pieces'),pos=el.selectionStart;
 if(!el.value.slice(0,pos).trim()||!el.value.slice(pos).trim())return toast('先点两条订单之间的位置');
 el.setRangeText('\n---\n',pos,pos,'end');el.focus();pieceCount()
}
function applyCuts(){
 const blocks=T.manualSplit($('pieces').value);
 if(!blocks.length)return toast('请保留至少一条订单');
 const old=draft.slice(),seen=state.jobs.slice();
 draft=blocks.map(block=>{
  const index=old.findIndex(x=>x.raw===block);
  const j=index>=0?old.splice(index,1)[0]:T.parse(block);
  const dup=T.duplicate(j,seen);
  if(index<0||j.dup!==dup)j.take=!dup&&T.missing(j).length<6;
  j.dup=dup;seen.push(j);return j
 });
 raw=$('pieces').value;onlyReview=false;closeSheet();render();scrollTo(0,0)
}
function markDup(){const seen=[...state.jobs];for(const j of draft){j.dup=T.duplicate(j,seen);j.take=!j.dup&&T.missing(j).length<6;seen.push(j)}}
function settings(){
 return `<div class="box between appearance"><h3>外观</h3>${select('theme',['跟随系统','浅色','深色'],state.theme||'跟随系统')}</div>
 ${smartSettings()}
 <div class="box"><h3>通勤偏好</h3><div class="half">${field('city','城市',state.city)}${field('code','电话区号（保留 0）',state.code,'tel')}</div>
 ${field('origin','固定出发点',state.origin,'text','例如学校、小区或地铁站')}
 <div class="half">${field('limit','理想单程上限（分钟）',state.limit,'number')}${field('slot','统一出发时间（可空）',state.slot,'time')}</div>
 <p class="mt">按今天所选时刻估算，留空按查询时刻。下拉或导入时会刷新通勤，本次运行内复用已匹配的地点。手填数据保留至更换起点或城市。</p>${btn('prefs','保存偏好','primary wide')}</div>
 <div class="box"><div class="between"><h3>高德自动查路线</h3><span class="pill">${N&&N.configured()?'已配置':'未配置'}</span></div>
 <p class="mt">需申请高德 Android 平台 SDK Key。请先确认个人用途许可和调用额度。暂时跳过也能使用其他功能。</p>
 ${btn('guide','查看注册步骤和签名信息','link')}
 ${field('key','Android Key','','password','仅保存在这部手机')}
 <p class="mt">启用后，高德搜索 SDK 将通过网络处理起终点、搜索词、IP、应用及设备信息等，用于地点匹配和公交算路。不会发送微信全文。可随时停用。</p>
 ${btn('privacy','阅读高德 SDK 隐私政策','link')}
 ${check('consent','我已阅读并同意高德 SDK 隐私政策，启用查询',false)}
 ${btn('activate','启用高德查询','secondary wide')}${N&&N.configured()?btn('disable','停用并移除 Key','danger wide'):''}</div>
 <div class="box"><h3>本地数据 · ${state.jobs.length} 份</h3><p>卸载会清除记录。备份含原文和地址，请妥善保存。导出不含密钥和高德路线。</p>
 <div class="half">${btn('backup','备份数据','secondary wide')}${btn('restore','恢复备份','secondary wide')}</div>${btn('excel','导出 Excel 表格','secondary wide')}</div>
 <p class="mt">课途 1.4 · 综合时薪按单程耗时 × 2 估算往返，不扣车费和中介费。高德地图结果仅供参考。</p>`
}
function destinationChoices(j){
 const matched=j.match||j.route||j.choice;
 if(!matched?.options?.length)return '';
 return `<details class="choices"><summary>换个地点重算（${matched.options.length} 个候选）</summary>
 <p>选择后会保存修改并重新算路，本次运行中刷新会沿用所选地点。</p>
 ${matched.options.map((p,i)=>btn('choose:'+i,e(p.name),'link')).join('')}</details>`
}
function editor(j,preview=false){
 modal(preview?'核对家教信息':'编辑家教',`
 <div class="between"><b>${e(j.id||'未编号')}</b><span class="pill">${price(j)}</span></div>
 ${routeInfo(j)}
 ${field('address','上课地点',j.address)}
 <div class="half">${field('min','单程分钟',j.min||'','number')}${field('km','路线公里',j.km||'','number')}</div>
 ${!preview?'<div class="half">'+btn('external',j.route?'打开高德路线':'高德搜地点','secondary wide')+(keyReady()?btn('calculate','保存并算路线','secondary wide'):btn('save','保存手填结果','secondary wide'))+'</div>':''}
 <div class="sep"></div>
 <div class="half">${field('grade','年级',j.grade)}${field('subject','科目',j.subject)}</div>
 <p class="mt">原报价　${e(j.pay||'未识别')}</p>
 <div class="half">${field('lo','最低时薪（元）',j.lo||'','number')}${field('hi','最高时薪（可空）',j.hi===j.lo?'':j.hi||'','number')}${field('duration','每次小时',j.duration||'','number')}${field('countWeek','每周次数',j.count||'','number')}</div>
 <div id="income" class="note"></div>
 ${field('time','上课时间',j.time)}${field('need','其他要求',j.need)}${field('note','我的备注',j.note)}${field('jobId','家教编号',j.id)}
 <label>跟进状态${select('status',statuses,j.status)}</label>
 <details class="mt"><summary>查看微信原文</summary><pre>${e(j.raw)}</pre></details>
 ${preview?'':btn('delete','删除这条记录','danger wide')+
 '<div id="deleteCheck" class="note" hidden>确定删除这份家教和相关备注？<div class="half">'+btn('keepJob','取消','secondary wide')+btn('remove:'+j.uid,'确认删除','danger wide')+'</div></div>'}
 <div class="foot">${btn('save','保存修改','primary wide')}</div>`);
 editing=j;income()
}
function incomeText(j){
 const money=n=>j.lo&&n?'¥'+range(j.lo*n,j.hi*n):'待计算';
 return '单次 '+money(j.duration)+'　每周 '+money(j.duration*j.count)+'<br>四周 '+money(j.duration*j.count*4)+'　综合时薪 '+net(j)
}
function income(){
 $('income').innerHTML=incomeText({duration:num('duration'),count:num('countWeek'),lo:num('lo'),hi:num('hi')||num('lo'),min:num('min')})
}
function update(){
 const j=editing;
 const a=val('address'),mi=num('min'),km=num('km'),changed=a!==j.address;
 const rates=Jobs.rates(num('lo'),num('hi'));
 // A route can finish while the sheet is open. Only replace values edited by the user.
 const timeEdited=mi!==Number($('min').defaultValue),distanceEdited=km!==Number($('km').defaultValue);
 const before={...j};
 if(changed)j.choice=null;
 if(changed||timeEdited||distanceEdited){
  j.route=null;j.match=null;j.error='';
  j.min=changed&&!timeEdited?0:mi;j.km=changed&&!distanceEdited?0:km
 }
 Object.assign(j,{address:a,subject:val('subject'),grade:val('grade'),...rates,count:num('countWeek'),duration:num('duration'),time:val('time'),need:val('need'),note:val('note'),id:val('jobId'),status:val('status')});
 if(tab===1){j.dup=T.duplicate(j,state.jobs.concat(draft.filter(k=>k!==j)));if(j.dup)j.take=false}
 else try{save()}catch(err){Object.assign(j,before);throw err}
 closeSheet();if(tab===1)render();else drawList();return j
}
let total=0,completed=0;
function showProgress(){
 if(!$('progress'))return;
 $('progress').innerHTML=busy?`<div class="between"><small>正在查通勤　${completed} / ${total}</small>
 <progress class="grow" value="${completed}" max="${total}"></progress>${btn('cancel','停止','link')}</div>`:''
}
function refresh(rows){
 const jobs=Jobs.eligible(rows).filter(j=>!blocked(j).length);
 if(!jobs.length)return toast('没有可刷新的路线，已跳过手填、缺地址、已排除和不再考虑的记录');
 if(!keyReady())return toast('请先在设置中保存出发点并启用高德');
 if(multi)leaveMulti();
 start(jobs,true)
}
function entries(jobs,automatic){
 return jobs.map(j=>({j,address:j.address,automatic}))
}
let inFlight=null;
function refreshAfterImport(){
 if(!keyReady())return;
 const jobs=Jobs.eligible(state.jobs).filter(j=>!blocked(j).length);
 if(!jobs.length)return;
 if(!busy)return start(jobs,true);
 // Merge with the current run. Each address still in the queue is routed only once per job.
 const pending=new Set(queue.filter(x=>x.address===x.j.address).map(x=>x.j));
 if(inFlight&&inFlight.address===inFlight.j.address)pending.add(inFlight.j);
 const extra=entries(jobs.filter(j=>!pending.has(j)),true);
 queue.unshift(...extra);total+=extra.length;showProgress()
}
function start(jobs,automatic=false){
 if(!keyReady())return toast('请先在设置中保存出发点并启用高德');
 if(busy)return toast('已有路线正在查询');
 queue=entries(jobs.filter(hasAddress),automatic);
 if(!queue.length)return toast('请先填写上课地点，路名也可以');
 clearUndo();busy=true;session++;total=queue.length;completed=0;
 let done=0,failed=0;
 const id=session;
 const valid=entry=>state.jobs.includes(entry.j)&&entry.address===entry.j.address&&(!entry.automatic||(Jobs.canRefresh(entry.j)&&!blocked(entry.j).length));
 function next(){
  if(id!==session)return;
  while(queue.length&&!valid(queue[0])){queue.shift();completed++}
  if(!queue.length){
   busy=false;drawList();
   toast('已更新 '+done+' 份'+(failed?'，'+failed+' 份未查到':'')+(done+failed<total?'，跳过 '+(total-done-failed)+' 份':''));
   return
  }
  const entry=queue.shift(),j=entry.j;
  inFlight=entry;
  const before=[j.min,j.km].join();
  window.routeResult=(token,r)=>{
   if(token!==id||id!==session||entry!==inFlight)return;
   inFlight=null;completed++;
   if(valid(entry)&&before===[j.min,j.km].join()){
    if(j.choice)r.options=j.choice.options;
    if(r.error){
     failed++;j.error=r.error;
     if(r.options||r.destination)j.match=r;
     if(r.auth)queue=[]
    }else{
     done++;j.min=r.min;j.km=r.km;j.route=r;j.match=null;j.error=''
    }
    if(viewing===j&&$('inquiry')&&!$('inquiry').parentElement.open&&$('inquiry').value===$('inquiry').defaultValue)details(j);
    // Keep the order stable under the user's finger until the refresh finishes.
    const tile=$('cards')?.querySelector('[data-job="'+j.uid+'"]');
    if(tile&&queue.length&&!press)tile.outerHTML=card(j)
   }
   if(queue.length){showProgress();setTimeout(next,400)}else next()
  };
  try{N.route(id,state.city,state.code,state.origin,entry.address,state.slot,j.choice?JSON.stringify(j.choice.point):'')}
  catch{window.routeResult(id,{error:'暂时无法查询，请重试'})}
 }
 drawList();next()
}
function cancel(){session++;busy=false;inFlight=null;queue=[];drawList()}
function map(j){
 if(j.route)N.directions(j.route.origin,j.route.destination);
 else if(!hasAddress(j))editor(j);
 else if(keyReady()&&!Jobs.manual(j))start([j]);
 else if(N)N.search(state.city,j.address);
 else editor(j)
}
function output(excel){
 const jobs=state.jobs.map(localJob);
 if(excel){
  const rows=[['编号','年级','科目','地址','时薪下限','时薪上限','小时/次','次数/周','上课时间','手填通勤分钟','手填路线公里','跟进状态','收藏','要求','备注','原报价'],...jobs.map(j=>[j.id,j.grade,j.subject,j.address,j.lo||'',j.hi||'',j.duration||'',j.count||'',j.time,j.min||'',j.km||'',j.status,j.star?'是':'否',j.need,j.note,j.pay])];
  N.exportFile(true,JSON.stringify(rows))
 }else N.exportFile(false,JSON.stringify({version:1,jobs}))
}
window.restoreText=text=>{
 try{
  const data=JSON.parse(text);
  if(data.version!==1||!Array.isArray(data.jobs)||data.jobs.some(j=>!j||typeof j.raw!=='string'))throw Error();
  restoreData=data.jobs.map(obj=>{
   const j=T.parse(obj.raw);
   for(const [key,v] of Object.entries(j))if(v!==null&&typeof obj[key]===typeof v&&(typeof v!=='number'||Number.isFinite(obj[key])&&obj[key]>=0))j[key]=obj[key];
   if(!statuses.includes(j.status))j.status='待筛选';j.uid=uid();return j
  });
  modal('恢复本地记录',`<p>备份含 ${restoreData.length} 份记录。将合并到当前清单，跳过相同编号或相同原文，不覆盖现有记录。</p>${btn('merge','合并记录','primary wide')}`)
 }catch{toast('无法读取，请选择课途导出的 JSON 备份')}
};
window.notify=toast;
function guide(){
 const sign=N?N.signature():'安装后显示';
 modal('高德注册与配置',`<p>1. 用浏览器进入高德开放平台，注册开发者并按平台提示完成个人认证。先确认用途许可。</p>
 ${btn('amap','打开高德开放平台','secondary wide')}
 <p class="mt">2. 在控制台的「应用管理 → 我的应用」创建应用，添加 Key，选择「Android 平台 SDK」。</p>
 <h3 class="mt">应用包名</h3><code>cn.ketu.tutor</code> ${btn('pkg','复制','link')}
 <h3 class="mt">本安装包的发布版 SHA1</h3><code>${e(sign)}</code> ${btn('finger','复制','link')}
 <p class="mt">3. 使用本页面的包名和发布版签名。若调试栏必填且仅测试同一签名包，也填本包指纹。将生成的 Android Key 粘贴到设置页，阅读隐私政策后启用。</p>
 <p class="mt">4. 保存固定出发点，回清单下拉刷新通勤。只在手机上填 Key，无需发给别人。</p>`)
}
document.addEventListener('input',ev=>{
 if(ev.target.id==='pieces')pieceCount();
 if(ev.target.id==='query'){query=ev.target.value;drawList()}
 if(editing&&$('income'))income()
});
document.addEventListener('change',ev=>{
 const id=ev.target.id;
 if(id==='theme'){
  const old=state.theme;
  try{state.theme=val(id);save();applyTheme()}catch(err){state.theme=old;applyTheme();toast(err.message)}
 }
 if(id==='sort'){order=val(id);drawList()}
 if(/^take\d+$/.test(id)){draft[+id.slice(4)].take=ev.target.checked;importSummary()}
});
function reset(){quick='all';query='';filter=emptyFilter();order='智能推荐'}
document.addEventListener('click',ev=>{
 if(ev.target===$('mask'))return requestClose();
 const target=ev.target.closest('[data-a]');if(!target)return;
 if(!$('mask').hidden&&!target.closest('#sheet'))return;
 const [act,arg]=target.dataset.a.split(':'), j=arg&&state.jobs.find(x=>x.uid===arg);
 try{switch(act){
 case 'tab':go(+arg);break;
 case 'close':requestClose();break;
 case 'keep':$('discard').hidden=true;break;
 case 'discard':closeSheet();break;
 case 'example':raw=sample;draft=[];if($('raw'))$('raw').value=sample;else go(1);break;
 case 'clear':raw='';$('raw').value='';break;
 case 'parse':raw=val('raw');if(!raw)return toast('请先粘贴家教信息');draft=T.split(raw).map(T.parse);if(!draft.length)return toast('没有识别出记录');onlyReview=false;markDup();render();scrollTo(0,0);break;
 case 'cuts':adjustCuts();break;
 case 'insertCut':insertCut();break;
 case 'splitManual':applyCuts();break;
 case 'review':onlyReview=!onlyReview;render();scrollTo(0,0);break;
 case 'redo':draft=[];render();break;
 case 'draft':editor(draft[+arg],true);break;
 case 'commit':{
  const chosen=draft.filter(j=>j.take);if(!chosen.length)return toast('请先勾选要保存的记录');
  const records=chosen.map(({dup,take,...x})=>({...x,uid:uid()}));
  const previous=state.jobs;
  state.jobs=records.concat(previous);
  try{save()}catch(err){state.jobs=previous;throw err}
  draft=[];raw='';reset();go(0);toast('已保存 '+records.length+' 份家教');refreshAfterImport();break
 }
 case 'view':details(j);break;
 case 'saveSmart':saveSmart();break;
 case 'reasons':reasons(j);break;
 case 'contactCopy':copyInquiry();break;
 case 'pairs':case 'selectedPairs':showPairs();break;
 case 'transfer':case 'reverse':transfer(target,arg,act==='reverse');break;
 case 'overview':openOverview();break;
 case 'agreeOverview':openOverview(true);break;
 case 'toggleExcluded':filter.excluded=!filter.excluded;quick='all';render();scrollTo(0,0);break;
 case 'find':$('searchBar').hidden=false;$('query').focus();break;
 case 'hideFind':$('searchBar').hidden=true;$('query').value='';query='';drawList();break;
 case 'quick':quick=arg;drawList();scrollTo(0,0);break;
 case 'jobCopy':if(N)N.copy(j.id);break;
 case 'compare':comparison();break;
 case 'stage':if(busy)return toast('请等待刷新完成或先停止');updateStage(j);break;
 case 'setStage':changeRows([viewing],{status:statuses[+arg]},'已标记为'+statuses[+arg]);break;
 case 'edit':editor(j);break;
 case 'save':if(update())toast('已保存');break;
 case 'star':clearUndo();j.star=!j.star;try{save()}catch(err){j.star=!j.star;throw err}drawList();break;
 case 'multi':clearUndo();beginMulti();break;
 case 'exitMulti':leaveMulti();break;
 case 'pick':case 'pickAll':pick(target,arg);break;
 case 'bulkEdit':bulkEditor();break;
 case 'applyBulk':applyBulk();break;
 case 'bulkStar':{
  const rows=selectedRows(),star=!rows.every(x=>x.star);
  changeRows(rows,{star},(star?'已收藏 ':'已取消收藏 ')+rows.length+' 份家教');break
 }
 case 'bulkDelete':confirmDelete(selectedRows());break;
 case 'delete':toggleDelete(true);break;
 case 'keepJob':toggleDelete(false);break;
 case 'remove':{
  const rows=multi?selectedRows():[j];changeRows(rows,null,'已删除 '+rows.length+' 份家教');break
 }
 case 'undo':undo();break;
 case 'filter':modal('筛选家教',`<div class="half">${field('max','最多单程分钟',filter.max||'','number')}${field('floor','最低时薪',filter.lo||'','number')}${field('fg','年级包含',filter.grade)}${field('fs','科目包含',filter.subject)}</div><label>跟进状态${select('st',['全部状态',...statuses],filter.status)}</label><label>地铁便利度（短步行 ≤ ${pref.walk} 米）${select('metro',metroModes,filter.metro)}</label><br>${check('pending','只看通勤待查',filter.pending)}<div class="half">${btn('reset','清除筛选','secondary wide')}${btn('apply','查看结果','primary wide')}</div>`);break;
 case 'apply':filter={...filter,metro:val('metro'),max:num('max'),lo:num('floor'),grade:val('fg'),subject:val('fs'),status:val('st'),pending:$('pending').checked};quick='all';closeSheet();render();break;
 case 'reset':reset();closeSheet();render();break;
 case 'prefs':case 'confirmPrefs':{
  const city=val('city'),code=val('code'),origin=val('origin'),slot=val('slot');
  if(!city||!/^0\d{2,3}$/.test(code))return toast('请输入城市和电话区号，如广州 020');
  const newCity=city!==state.city||code!==state.code,moved=newCity||origin!==state.origin;
  if(act==='prefs'&&moved&&state.jobs.some(x=>!x.route&&(x.min||x.km))){
   modal('更换通勤起点？','<p>原来的手填通勤时间和距离将被清空，其他信息保留。</p>'+btn('confirmPrefs','确认更换并清空通勤','danger wide'));break
  }
  closeSheet();
  cancel();
  if(moved||slot!==state.slot)state.jobs.forEach(x=>{if(newCity)x.choice=null;x.match=null;x.error='';if(moved||x.route)Object.assign(x,{route:null,min:0,km:0})});
  Object.assign(state,{city,code,origin,slot,limit:num('limit')||30});save();pref=Planner.preferences(state);toast('偏好已保存');break
 }
 case 'map':if(viewing&&!j.route)closeSheet();map(j);break;
 case 'choose':{
  if(busy)return toast('请等批量查询结束，或先停止查询');
  if(editing&&val('address')!==editing.address.trim())return toast('地址已修改，请点击「保存并算路线」');
  const row=editing||viewing,options=(row.match||row.route||row.choice).options;
  if(editing)update();else closeSheet();
  row.choice={point:options[+arg],options};start([row]);break
 }
 case 'external':if(editing.route&&val('address')===editing.address)map(editing);else if(val('address'))N.search(state.city,val('address'));else toast('先填写上课地点');break;
 case 'calculate':if(busy)return toast('请先停止当前查询');start([update()]);break;
 case 'cancel':cancel();toast('已停止后续查询');break;
 case 'guide':guide();break;
 case 'amap':N.info(false);break;
 case 'privacy':N.info(true);break;
 case 'pkg':case 'finger':N.copy(act==='pkg'?'cn.ketu.tutor':N.signature());toast('已复制');break;
 case 'activate':if(!N)return toast('请在安卓应用内设置');if(!/^[a-z0-9]{32}$/i.test(val('key')))return toast('请核对 32 位 Android Key');if(!$('consent').checked)return toast('请先阅读并同意隐私政策');cancel();N.configure(val('key'));render();toast('已保存，请查询一条路线验证');break;
 case 'disable':cancel();N.configure('');for(const x of state.jobs){x.choice=null;x.match=null;x.error='';if(x.route)Object.assign(x,{route:null,min:0,km:0})}render();toast('已停用');break;
 case 'backup':case 'excel':output(act==='excel');break;
 case 'restore':N.restore();break;
 case 'merge':{
  let n=0;for(const x of restoreData)if(T.duplicate(x,state.jobs)!=='重复'){state.jobs.push(x);n++}
  save();restoreData=null;go(0);toast('已恢复 '+n+' 份');break
 }
 }}catch(err){toast(err.message||'操作失败，请重试')}
});
pref=Planner.preferences(state);
applyTheme();
render();
