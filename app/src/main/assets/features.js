'use strict';
let pref;
const blocked=j=>Planner.excluded(j,pref);
const scoreFor=j=>Planner.rank(j,pref,T.net(j));
const jobTitle=j=>[j.grade||'年级待确认',j.subject||'科目待确认'].join(' · ');
const metroModes=['不限','含地铁','地铁直达','地铁直达且步行短'];
const isDark=()=>document.documentElement.classList.contains('dark');
function applyTheme(){
 const auto=state.theme!=='深色'&&state.theme!=='浅色';
 const dark=auto?(N?.systemDark?.()??matchMedia('(prefers-color-scheme: dark)').matches):state.theme==='深色';
 document.documentElement.classList.toggle('dark',dark);
 N?.bars?.(dark)
}
function smartSettings(){
 return `<div class="box"><h3>推荐与排除</h3>
 <p>优先考虑单程时间，再看计入往返时间的综合时薪、换乘和步行。偏好可留空，多项用顿号分开。</p>
 <div class="half">${field('subjects','优先科目',state.subjects,'text','数学、物理')}${field('grades','优先年级',state.grades,'text','初三、高一')}
 ${field('goal','目标综合时薪（元）',pref.goal,'number')}${field('walk','短步行上限（米）',pref.walk,'number')}</div>
 <label>排除关键词<textarea rows="2" id="exclude" placeholder="例如 住家、全职、线上">${e(state.exclude)}</textarea></label>
 <p>原文或订单字段包含任一词就隐藏，跳过自动查路线。按字面匹配，可能误判否定句。可在清单查看，移除关键词后恢复。</p>
 ${btn('saveSmart','保存推荐与排除','secondary wide')}</div>`
}
function saveSmart(){
 const goal=num('goal'),walk=num('walk');
 if(!goal||!walk)return toast('请填写大于 0 的时薪和步行距离');
 const old=state;
 state={...state,subjects:val('subjects'),grades:val('grades'),goal,walk,exclude:val('exclude')};
 try{save()}catch(err){state=old;throw err}
 pref=Planner.preferences(state);filter.excluded=false;
 const count=state.jobs.filter(j=>blocked(j).length).length;
 toast('偏好已保存'+(count?'，已隐藏 '+count+' 单':''))
}
function metroMatches(j){
 if(filter.metro===metroModes[0])return true;
 const m=Planner.metro(j,pref.walk);
 return filter.metro===metroModes[1]?m.has:filter.metro===metroModes[2]?m.direct:m.direct&&m.short
}
function sortedSmart(rows){
 const ranked=rows.map(j=>({j,...scoreFor(j)}));
 return ranked.sort((a,b)=>a.group-b.group||b.score-a.score||a.j.min-b.j.min).map(x=>x.j)
}
function rankBadge(j){
 if(multi||filter.excluded||order!=='智能推荐'||!j.min)return '';
 const rank=scoreFor(j);
 if(rank.group>0)return '';
 return btn('reasons:'+j.uid,'<span>推荐 '+rank.score+'</span>','score')
}
function reasons(j){
 const info=scoreFor(j);
 modal('推荐依据 · '+info.score+' 分',`<h3>${e(jobTitle(j))}</h3><p>${e(j.address)}</p>
 ${info.features.map(f=>`<div class="result"><div class="between"><b>${f.label}</b><b class="green">${f.value} / ${f.max}</b></div><progress value="${f.value}" max="${f.max}"></progress><p>${e(f.reason)}</p></div>`).join('')}
 <p class="mt">总分按已启用项目折算到 100 分。单程越短分越高，达到 ${pref.limit*2} 分钟时通勤分为 0。综合时薪按报价下限计算，达到 ¥${pref.goal}/时拿满分。缺数据的项目暂记 0 分。</p>
 ${btn('tab:3','调整推荐偏好','secondary wide','gear')}`)
}
function copyInquiry(){
 const message=val('inquiry');
 if(!message)return toast('请先填写询问文案');
 if(N){N.copy(message);toast('已复制，可到微信粘贴');return}
 navigator.clipboard?.writeText(message).then(()=>toast('已复制，可到微信粘贴')).catch(()=>toast('请长按文案复制'))
}
function currentRows(){
 return multi?selectedRows():visibleJobs()
}
let requestToken=0;
function showPairs(){
 const rows=currentRows().filter(j=>!blocked(j).length&&!['不考虑','已失效'].includes(j.status));
 const pairs=Planner.pairCandidates(rows,25,!!multi&&multi.ids.size===2);
 const missing=rows.filter(j=>hasAddress(j)&&!Planner.point(j));
 const canLocate=N?.configured()&&!busy;
 const side=(j,k)=>`<div class="pairSide"><b>${k}</b><div><strong>${e(jobTitle(j))}</strong>　${e(price(j))}<p>${e(j.address)} · ${e(j.time||'时间待确认')}</p></div></div>`;
 modal('多单顺路',`<p>优先列出地点近、同站或同线的组合，最多 25 组。直线距离按匹配点估算，需自行核对上课时段。</p>
 ${missing.length?`<p class="mt">${missing.length} 单还没有坐标。${canLocate?'补查只匹配地址，不改动手填通勤。':busy?'请等通勤刷新完成后再试。':'请先启用高德。'}</p>${canLocate?btn('pairLocate','补查地点并重新配对','secondary wide'):''}`:''}
 ${!pairs.length?'<div class="empty"><h3>暂时没有顺路组合</h3><p>尝试放宽筛选。两单相距 3 公里内，或同地铁线、同站且在 8 公里内时会在这里显示。</p></div>':''}
 ${pairs.map((pair,i)=>{
  const {a,b,common,shared,km,sameStop}=pair;
  const tags=[sameStop?'同站 · '+sameStop:common.length?'同线 · '+common.join('、'):'',shared.length?'都有周'+shared.join('、周'):''].filter(Boolean);
  return `<section class="pair">
   <div class="between wrap"><b class="green">${km==null?'地址文字相同':km<0.01?'匹配点重合':'直线约 '+(+km.toFixed(2))+' km'}</b><small>${e(tags.join(' · '))}</small></div>
   ${pair.far?'<p class="mt">手选的两单超出顺路推荐范围，可单独查转场。</p>':''}
   ${side(a,'A')}${side(b,'B')}
   ${km==null||km<0.01?'<p class="mt">请先向中介确认两个具体位置。</p>':`<div class="half">${btn('transfer:'+i,'查转场 A → B','secondary wide')}${btn('reverse:'+i,'查转场 B → A','secondary wide')}</div><div id="trip${i}" role="status"></div>`}
   </section>`
 }).join('')}`);
 const locate=$('sheet').querySelector('[data-a="pairLocate"]');
 if(locate)locate.onclick=()=>locateMissing(missing,rows,false,true);
 // Keep the displayed order fixed even if the list is refreshed behind this sheet.
 $('sheet').querySelectorAll('.pair').forEach((section,i)=>{section.pair=pairs[i]})
}
const pendingTrips=new Map();
function transfer(target,i,reverse){
 if(!N?.configured())return toast('请先启用高德');
 const section=target.closest('.pair'),{a,b}=section.pair;
 const from=Planner.point(reverse?b:a),to=Planner.point(reverse?a:b);
 if(!from||!to)return toast('请先在地图补查地点');
 const token=++requestToken,el=$('trip'+i);
 const direction=reverse?'B → A':'A → B';
 pendingTrips.set(token,{el,section,direction});
 section.querySelectorAll('button').forEach(b=>b.disabled=true);
 el.innerHTML='<p class="mt">正在查 '+direction+' 的公交时间…</p>';
 try{N.transfer(token,state.code,from.point,to.point,state.slot)}catch{window.transferResult(token,null)}
}
window.transferResult=(token,result)=>{
 const request=pendingTrips.get(token);
 pendingTrips.delete(token);
 if(!request?.el.isConnected)return;
 const {el,section,direction}=request;
 section.querySelectorAll('button').forEach(b=>b.disabled=false);
 el.innerHTML='<div class="note"><b>'+direction+'</b>　'+(result?.min?
  `约 ${result.min} 分钟 · ${result.km} km<br>${e(result.lines)} · 步行 ${result.walk} 米<br>按 ${e(result.when)} 出发估算`:
  '未查到公交方案，请核对地点或稍后重试')+'</div>'
};
function openOverview(consent=false){
 if(!N?.configured())return toast('请先在设置中启用高德查询');
 if(!consent&&!N.mapReady()){
  return modal('开启地图总览',`<p>地图将展示当前筛选的订单位置和已匹配的出发点。高德地图 SDK 会联网加载地图，处理地图区域、IP 和设备信息等。不读取手机实时位置。可在设置停用高德。</p>
  ${btn('privacy','阅读高德 SDK 隐私政策','link')}
  ${btn('agreeOverview','我已阅读并同意，继续','primary wide')}`)
 }
 const rows=currentRows(),known=rows.filter(Planner.point),missing=rows.filter(j=>!Planner.point(j)&&hasAddress(j));
 if(!rows.length)return toast('当前筛选没有订单');
 if(known.length===rows.length)return launchMap(known,consent);
 const blank=rows.length-known.length-missing.length;
 modal('地图总览',`<h3>已定位 ${known.length} / ${rows.length} 单</h3>
 <p class="mt">${blank?'有 '+blank+' 单缺地址。':''}${missing.length?'可单独补查其余地址，手填通勤保持不变。':''}道路或片区仅作大致参考。</p>
 ${missing.length?(busy?'<p class="mt">正在刷新通勤，请稍后再补查。</p>':btn('locate','补查 '+missing.length+' 个地点','primary wide')):''}
 ${known.length?btn('knownMap','查看已定位的 '+known.length+' 单','secondary wide'):''}`);
 const locate=$('sheet').querySelector('[data-a="locate"]');
 if(locate)locate.onclick=()=>locateMissing(missing,rows,consent);
 const view=$('sheet').querySelector('[data-a="knownMap"]');
 if(view)view.onclick=()=>launchMap(known,consent)
}
function locateMissing(missing,rows,consent,forPairs=false){
 modal('补查地点','<p id="locating"></p>'+btn('close','停止补查','secondary wide'));
 const progress=$('locating');
 let i=0;
 function next(){
  if(!progress.isConnected)return;
  if(i===missing.length){
   if(forPairs){showPairs();return toast('已补查到 '+missing.filter(Planner.point).length+' / '+i+' 个地点')}
   const known=rows.filter(Planner.point);
   if(!known.length){closeSheet();return toast('没有匹配到地点，请核对地址和高德配置')}
   if(known.length<rows.length){
    modal('补查完成','<p>还有 '+(rows.length-known.length)+' 单没有坐标，可稍后修改地址。</p>'+btn('knownMap','查看已定位的 '+known.length+' 单','primary wide'));
    $('sheet').querySelector('[data-a="knownMap"]').onclick=()=>launchMap(known,consent);
    return
   }
   return launchMap(known,consent)
  }
  const job=missing[i++],token=++requestToken;
  progress.textContent='正在匹配 '+i+' / '+missing.length+'　'+job.address;
  window.placeResult=(n,place)=>{
   if(n!==token)return;
   window.placeResult=()=>{};
   if(!progress.isConnected)return;
   if(Planner.coord(place?.destination))job.match={...job.match,...place};
   next()
  };
  try{N.locate(token,state.city,state.code,job.address)}catch{window.placeResult(token,null)}
 }
 next()
}
function launchMap(jobs,consent){
 const rows=jobs.map(j=>{
  const pt=Planner.point(j);
  const approx=pt.approximate||!!estimate(j);
  const summary=[j.min?(approx?'约 ':'')+j.min+' 分钟':'通勤待查',transfers(j),approx?'地点估算':''].filter(Boolean).join(' · ');
  return {id:j.uid,point:pt.point,title:jobTitle(j),price:price(j),min:j.min||0,approx,summary,address:j.address}
 });
 const origin=state.jobs.find(j=>Planner.coord(j.route?.origin))?.route.origin||'';
 closeSheet();
 N.overview(JSON.stringify({origin,limit:state.limit,dark:isDark(),rows}),consent)
}
window.selectOnMap=id=>{
 const j=state.jobs.find(x=>x.uid===id);
 if(j){if(multi)leaveMulti();details(j)}
};
