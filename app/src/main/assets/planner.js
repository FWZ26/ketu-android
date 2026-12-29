'use strict';
// All ranking, matching and message preparation run on the phone.
const Planner=(()=>{
 const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
 const words=s=>[...new Set(String(s||'').split(/[,，、;；|\n]+/).map(w=>w.trim()).filter(Boolean))];
 const hits=(text,terms)=>{const input=normalize(text);return terms.filter(w=>input.includes(normalize(w)))};
 const namedDay=/(?:周|星期|礼拜)([一二三四五六日天])(?![次节天])/;
 const inactive=j=>['不考虑','已失效'].includes(j.status);
 function preferences(state){
  return {limit:state.limit||30,goal:state.goal||100,walk:state.walk||800,subjects:words(state.subjects),
    grades:words(state.grades),exclude:words(state.exclude)}
 }
 function excluded(j,p){
  return p.exclude.length?hits([j.raw,j.need,j.address,j.grade,j.subject,j.time].join('|'),p.exclude):[]
 }
 function metro(j,walkLimit){
  const r=j.route;
  const legs=r?.legs?.length?r.legs:(r?.lines||'').split(/\s*→\s*/).filter(Boolean).map(name=>({name}));
  // Guangzhou also has feeder buses named 地铁接驳专线 and bus routes named after metro stops.
  const rail=/地铁|轨道交通|轻轨|地下铁|metro|subway|APM线|广佛线/i;
  const trains=legs.filter(l=>{
   if(rail.test(l.type||'')&&!/接驳/.test(l.type))return true;
   const name=(l.name||'').split(/[（(]/)[0];
   return !/公交|巴士|接驳|地铁\S*站/.test(name)&&rail.test(name)
  });
  const direct=trains.length===1&&legs.length===1&&r?.changes===0;
  const walk=Number.isFinite(r?.walk)?r.walk:null;
  const lines=trains.map(l=>(l.name||'').replace(/[（(].*$/,'').replace(/\s/g,''));
  const last=trains[trains.length-1];
  const stop=last&&last===legs[legs.length-1]?last.stop||'':'';
  return {has:!!trains.length,direct,lines,walk,stop,short:walk!=null&&walk<=walkLimit,
    label:direct?'地铁直达':trains.length?'含地铁':''}
 }
 function rank(j,p,net){
  const m=metro(j,p.walk);
  const features=[];
  const add=(label,value,max,reason)=>features.push({label,value:Math.round(Math.min(1,Math.max(0,value))*max),max,reason});
  add('通勤',j.min?1-j.min/(2*p.limit):0,55,!j.min?'通勤待查':j.min<=p.limit?'单程在目标内':'超目标 '+(j.min-p.limit)+' 分钟');
  add('综合时薪',net/p.goal,25,net?'约 ¥'+Math.round(net)+'/时':'缺少报价、时长或通勤');
  const known=Number.isFinite(j.route?.changes)&&j.route.lines!=='推荐方案';
  const transfers=known?(j.route.changes===0?4:j.route.changes===1?2:0):0;
  add('便利度',(transfers+(m.short?3:0)+(m.has?3:0))/10,10,
    [m.label||(!known?'':j.route.changes===0?'公交直达':'换乘 '+j.route.changes+' 次'),m.short?'步行短':''].filter(Boolean).join(' · ')||(known?'步行较远':'路线待查'));
  for(const [label,terms,text] of [['科目',p.subjects,j.subject],['年级',p.grades,j.grade]]){
   if(!terms.length)continue;
   let search=text;
   if(label==='年级'){
    if(/高[一二三123]/.test(text))search+='|高中';
    if(/初[一二三123]|[七八九]年级/.test(text))search+='|初中';
    if(/小[一二三四五六1-6]|[一二三四五六]年级/.test(text))search+='|小学'
   }
   const matched=hits(search,terms);
   add(label,matched.length?1:0,5,matched.length?'符合 '+matched.join('、'):'未匹配')
  }
  const sum=k=>features.reduce((s,f)=>s+f[k],0);
  return {score:Math.round(100*sum('value')/sum('max')),features,
    group:inactive(j)?3:j.status==='已接单'?2:!j.min?1:0}
 }
 function message(j){
  const what=[j.id,j.grade,j.subject].filter(Boolean).join(' ');
  const ask=[];
  if(!j.address||point(j)?.approximate||/(路|街|道|区|附近|一带|周边)$/.test(j.address))ask.push('上课地点附近的地铁站或小区');
  if(!j.time||(!namedDay.test(j.time)&&!/(周末|早|晚|午|点|[：:]\d{2})/.test(j.time)))ask.push('具体上课时间');
  if(!j.count)ask.push('每周次数');
  if(!j.duration)ask.push('每次时长');
  if(!j.lo)ask.push('课酬标准');
  return '您好，想问下'+(what?'「'+what+'」':'')+'这份家教还在招老师吗？我有意向接这单。'+
   (ask.length?'方便确认一下'+ask.join('、')+'吗？':'')+'请问怎么报名？谢谢！'
 }
 function coord(s){
  if(typeof s!=='string'||!/^\d+(?:\.\d+)?,\d+(?:\.\d+)?$/.test(s))return null;
  const [lon,lat]=s.split(',').map(Number);
  return lon>0&&lon<=180&&lat>0&&lat<=90?{lat,lon}:null
 }
 function point(j){
  const choice=j.choice?.point;
  const data=choice?{destination:choice.lon+','+choice.lat,to:choice.name,approximate:true}:j.route?.destination?j.route:j.match;
  const coords=coord(data?.destination);
  return coords?{...coords,point:data.destination,title:data.to||j.address,approximate:!!data.approximate}:null
 }
 function distance(a,b){
  const rad=Math.PI/180;
  const h=Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2;
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
 }
 function days(s){
  const found=[...String(s||'').matchAll(new RegExp(namedDay.source,'g'))];
  return [...new Set(found.map(x=>x[1]==='天'?'日':x[1]))]
 }
 function pairCandidates(jobs,limit=25,selectedPair=false){
  const list=jobs.filter(j=>!inactive(j)).map(j=>({j,pt:point(j),sub:metro(j,800),days:days(j.time)}));
  const out=[];
  const compare=(x,y)=>x.priority-y.priority||(x.km??99)-(y.km??99);
  for(let i=0;i<list.length;i++)for(let k=i+1;k<list.length;k++){
   const a=list[i],b=list[k],withPoints=a.pt&&b.pt;
   const sameText=a.j.address&&normalize(a.j.address)===normalize(b.j.address);
   if(!withPoints&&!sameText)continue;
   if(!selectedPair&&withPoints&&Math.abs(a.pt.lat-b.pt.lat)>.08)continue;
   const km=withPoints?distance(a.pt,b.pt):null;
   const common=a.sub.lines.filter(x=>x&&b.sub.lines.includes(x));
   const sameStop=a.sub.stop&&a.sub.stop===b.sub.stop?a.sub.stop:'';
   const far=km!==null&&km>(common.length||sameStop?8:3);
   if(far&&!selectedPair)continue;
   const shared=a.days.filter(x=>b.days.includes(x));
   const priority=(km??1.5)-(sameStop?1:common.length ? 0.5 : 0)-(shared.length ? 0.75 : 0);
   out.push({a:a.j,b:b.j,km,common,sameStop,shared,priority,far});
   if(out.length>limit*2){out.sort(compare);out.length=limit}
  }
  return out.sort(compare).slice(0,limit)
 }
 return {preferences,excluded,metro,rank,message,point,coord,distance,pairCandidates}
})();
if(typeof module!=='undefined')module.exports=Planner;
