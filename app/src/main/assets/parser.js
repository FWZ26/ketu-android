'use strict';
const Tutor = (() => {
 const labels = {
   address:'上课地址|上课地点|授课地址|授课地点|辅导地址|辅导地点|家教地址|家庭住址|详细地址|居住地址|所在区域|上门地址|地址|地点|位置|区域',
   grade:'学生年级|学员年级|学生情况|学员情况|学生信息|年级科目|科目年级|年级及科目|年级|学生|学员',
   subject:'辅导科目|授课科目|补习科目|辅导内容|辅导课程|补习内容|科目|课程|学科',
   time:'上课时间|上课次数|每周次数|每次时长|上课频率|授课时间|辅导时间|上课时长|课时安排|频次|频率|次数|时间安排|时间|时长|课时',
   pay:'薪资待遇|课时费用|课时费|薪酬|薪资|工资|薪水|报酬|时薪|待遇|费用|价格|课酬|课费|酬金',
   need:'教员要求|老师要求|家教要求|教师要求|教员条件|要求|备注|其他',
   id:'家教编号|订单编号|家教单号|编号|单号|ID',
   ignore:'信息费|中介费|联系方式|联系人|电话|手机号|微信号|介绍费'
 };
 const keys=new Map(Object.entries(labels).flatMap(([key,names])=>names.split('|').map(x=>[x,key])));
 const names=[...keys.keys()].sort((a,b)=>b.length-a.length).join('|');
 const bracket=new RegExp('[【\\[]\\s*('+names+')\\s*:?\\s*[】\\]]\\s*:?','gi');
 const loose=new RegExp('(^|[\\n;,|\\t])\\s*('+names+')(?:[ \\t]+|[=﹕]+)(?!\\s*:)','gi');
 const tag=new RegExp('('+names+')[ \\t]*:','gi');
 const normalize=s=>s.normalize('NFKC').replace(/\r/g,'').replace(/[\u200b\ufeff]/g,'')
   .replace(bracket,'$1:').replace(/(?:📍|📌)(?!\s*(?:地址|地点|位置|上课地址|上课地点))(?=\s*[\u4e00-\u9fff])/gu,'地址:')
   .replace(/[\u2600-\u27bf\uFE0F\u{1F300}-\u{1FAFF}]/gu,' ')
   .replace(/(^|\n)\s*(?:[•●◆★※·]|[-*] |[0-9]+[.)、]\s*(?=\D+?:))\s*/g,'$1')
   .replace(loose,'$1$2:').trim();
 // Detect boundaries on the unmodified message. Never read a missing field from
 // the next block. Keep offsets so the preview can show and correct the exact cut.
 const idLine=/^(?:(?:家教|订单|单子)?(?:编号|单号|ID)\s*:?\s*|#)?[【\[]?([a-z][a-z0-9_-]{0,9}\d{3,}[a-z0-9_-]*|\d{5,10})[】\]]?\s*$/i;
 const codeStart=/^(?:[【\[]|#)?([a-z]{1,8}[-_]?\d{3,}[a-z0-9_-]*)\s*(?:[】\]]|\s+|$)/i;
 const separator=/^[-—=_*•·━─~]{3,}$/;
 const boundaryTag=new RegExp('(?:[【\\[]\\s*('+names+')\\s*[:：]?\\s*[】\\]]\\s*[:：]?|('+names+')[ \\t]*[:：])','gi');
 const startTag=new RegExp('^('+names+')\\s*:','i');
 const orderHeading=/^[【\[]?第?[一二三四五六七八九十\d]+(?:单|份)[】\]]?(?:$|[\s:、])/;
 const inlineCode=new RegExp('(?:^|[\\s;；|])([a-z]{1,8}[-_]?\\d{4,})(?=\\s*[【\\[]?(?:'+names+')\\s*[:：】\\]])','gi');
 const mainKeys=['id','address','grade','subject','pay'];
 function units(text){
   const parts=[];let offset=0;
   for(const line of text.split('\n')){
     const s=normalize(line);
     const next=offset+line.length+1;
     if(!s||separator.test(s)){
       parts.push({at:offset,end:next,key:s?'line':'gap'});offset=next;continue
     }
     const tags=Array.from(line.matchAll(boundaryTag),m=>({at:offset+m.index,key:keys.get((m[1]||m[2]).toUpperCase()),name:m[1]||m[2]}));
     const first=s.match(startTag)?.[1];
     if((idLine.test(s)||codeStart.test(s))&&(!first||keys.get(first.toUpperCase())!=='id')){
       tags.unshift({at:offset,key:'id'})
     }else if(first&&(!tags.length||tags[0].key!==keys.get(first.toUpperCase()))){
       tags.unshift({at:offset,key:keys.get(first.toUpperCase()),name:first})
     }
     for(const m of line.matchAll(inlineCode)){
       const pos=m.index+m[0].length-m[1].length;
       if(!line.slice(0,pos).trim()||/(?:编号|单号|ID)\s*[:：】\]]?\s*$/i.test(line.slice(0,pos)))continue;
       tags.push({at:offset+pos,key:'id'})
     }
     tags.sort((a,b)=>a.at-b.at);
     if(!tags.length)tags.push({at:offset,key:'text'});
     tags[0].at=offset;
     tags[0].heading=orderHeading.test(line.trim());
     parts.push(...tags);offset=next
   }
   return parts
 }
 function manualSplit(text){
   return text.replace(/\r/g,'').split(/^[ \t]*---+[ \t]*$/m).map(block=>block.trim()).filter(Boolean)
 }
 function split(text){
   const raw=text.replace(/\r\n?/g,'\n'),parts=units(raw),groups=[];
   const seen=new Set();
   let start=0,first='',gap=-1,addrName='',gradeName='';
   function cut(end,begin=end){
     const block=raw.slice(start,end).trim();
     if(block)groups.push(block);
     start=begin;first='';gap=-1;addrName='';gradeName='';seen.clear()
   }
   for(const [i,p] of parts.entries()){
     const k=p.key;
     if(k==='line'){cut(p.at,p.end);continue}
     if(k==='gap'){if(gap<0)gap=p.end;continue}
     if(p.heading&&seen.size&&(seen.has('pay')||seen.has('need')||seen.has(k)))cut(p.at);
     if(k==='text')continue;
     const rest=[p];
     for(let n=i+1;n<Math.min(parts.length,i+9);n++){
       if(['id','line','gap'].includes(parts[n].key))break;
       if(mainKeys.includes(parts[n].key))rest.push(parts[n])
     }
     const complete=seen.has('pay')||seen.has('need');
     const repeated=seen.has(k)&&mainKeys.includes(k);
     const sameStudent=k==='grade'&&p.name!==gradeName&&[gradeName,p.name].some(n=>/情况|信息|学生|学员/.test(n||''))&&!complete;
     const samePlace=k==='address'&&p.name!==addrName&&[addrName,p.name].some(n=>/区域/.test(n||''))&&!complete;
     const nextBlock=repeated&&!sameStudent&&!samePlace&&(
       k==='id'||k==='address'||k==='pay'||k===first||complete||gap>=0||
       rest.slice(1).some(x=>seen.has(x.key)&&x.key!==k)
     );
     // If the previous job has ended, an unseen field just before the next
     // repeated label can already belong to the next job (e.g. a missing subject).
     const afterEnd=complete&&!seen.has(k)&&['address','grade','subject'].filter(x=>seen.has(x)).length>=2
       &&rest[1]&&rest[1].key!=='pay'&&seen.has(rest[1].key);
     const newSection=complete&&mainKeys.includes(k)&&k!=='pay'&&
       (gap>=0&&rest.some(x=>seen.has(x.key))||afterEnd);
     if((k==='id'&&(seen.has('id')||seen.has('address')||complete))||nextBlock||newSection){
       cut(gap>=0?gap:p.at)
     }
     if(!first&&mainKeys.includes(k))first=k;
     if(k==='address')addrName=p.name;
     if(k==='grade')gradeName=p.name;
     seen.add(k);gap=-1
   }
   cut(raw.length);
   return groups
 }
 const num=s=>s==='半'?0.5:('零一二三四五六七八九十'.indexOf(s.replace('两','二'))>=0?'零一二三四五六七八九十'.indexOf(s.replace('两','二')):Number(s));
 function hours(s){
   // An interval of possible lesson lengths isn't a fixed duration.
   if(/[\d一二两三四]\s*[-~至到–—]\s*[\d一二两三四.]+\s*(?:个?小时|h\b)/i.test(s))return 0;
   const m=s.match(/(\d+(?:\.\d+)?|[一二两三四五六半])\s*(个半|半|个)?\s*(?:小时|钟头|h(?![a-z]))(半)?/i);
   if(m)return num(m[1])+((m[2]||'').includes('半')||m[3]?0.5:0);
   const minutes=s.match(/(\d{2,3})\s*分钟/);
   if(minutes)return +minutes[1]/60;
   const spans=Array.from(s.matchAll(/(\d{1,2}):([0-5]\d)\s*[-~至到–—]\s*(\d{1,2}):([0-5]\d)/g),m=>(+m[3]-m[1])*60+(+m[4]-m[2]));
   return spans.length&&spans[0]>0&&spans[0]<=480&&spans.every(n=>n===spans[0])?spans[0]/60:0
 }
 function parsePay(p,duration){
   const clean=p.normalize('NFKC').replace(/[,，](?=\d{3}\b)/g,'').replace(/\s+/g,'');
   const m=clean.match(/(?:^|[^\d.])(\d{2,4}(?:\.\d+)?)元?(?:[-—~至到–－]\s*(\d{2,4}(?:\.\d+)?))?/);
   if(!m||/月薪|每月|每周|\/月|\/周|每天|\/天|面议/.test(clean))return [0,0];
   const perHour=/时薪|每(?:个)?小时|\/(?:h|小时|时)|(?:一|1)个?小时|小时\/|\/1h\b|元h\b/i.test(clean);
   const perLesson=/次|一节|\/节|每节|一堂|每课|\/课/.test(clean)||hours(clean)>1;
   const div=perHour?1:perLesson?(hours(clean)||duration):0;
   if(!div)return [0,0];
   return [m[1],m[2]||m[1]].map(n=>Math.round(+n/div*100)/100).sort((a,b)=>a-b)
 }
 const gradeRe=/(?:准|新)?(?:小学[一二三四五六1-6](?:年级)?|初中[一二三123](?:年级)?|高中[一二三123](?:年级)?|高[一二三123]|初[一二三123]|[小初]?[一二三四五六七八九1-9]年级|小[一二三四五六1-6]|小学|初中|高中|幼儿园|高考|中考)/;
 function subjects(text){
   const expanded=text.replace(/语数英/g,'语文数学英语').replace(/数理化/g,'数学物理化学').replace(/物化生/g,'物理化学生物')
     .replace(/数物化/g,'数学物理化学').replace(/数英/g,'数学英语').replace(/理化/g,'物理化学').replace(/语数/g,'语文数学')
     .replace(/数物/g,'数学物理').replace(/物化/g,'物理化学');
   return [...new Set(expanded.match(/数学|语文|英语|物理|化学|生物|历史|政治|地理|科学|全科|奥数|编程|钢琴|美术|陪读|作业辅导|日语|法语|书法|拼音/g)||[])].join('、')
 }
 function parse(raw){
   const s=normalize(raw),fields={},tags=Array.from(s.matchAll(tag));
   const intro=s.slice(0,tags[0]?.index??s.length).trim();
   tags.forEach((m,i)=>{
     const k=keys.get(m[1].toUpperCase());
     let v=s.slice(m.index+m[0].length,tags[i+1]?.index??s.length).replace(/^[\s,;|、]+|[\s,;|。]+$/g,'');
     if(!v||k==='ignore')return;
     if(k==='address'||k==='id'||k==='pay')v=v.split('\n')[0].trim();
     if(m[1]==='时薪')v='时薪'+v;
     if(m[1]==='每次时长')v='每次'+v;
     fields[k]=[fields[k],v].filter(Boolean).join(' ')
   });
   const id=fields.id?.split(/[\s,;|】\]]/)[0]||intro.split('\n').map(l=>l.trim().match(idLine)?.[1]).find(Boolean)||intro.match(codeStart)?.[1]||'';
   const description=[fields.grade,fields.subject,intro].filter(Boolean).join(' ');
   const grade=description.match(gradeRe)?.[0]||fields.grade?.split('\n')[0]||'';
   const subject=subjects(fields.subject||description)||fields.subject?.split('\n')[0]||'';
   const time=fields.time||intro.split('\n').find(l=>/(?:每|一)周|星期|周[一二三四五六日天末]|每次/.test(l))||'';
   const pay=fields.pay||intro.split('\n').find(l=>/\d\s*元?\s*\/\s*[h时次节]/i.test(l))||'';
   const duration=hours(time)||(/每小时|(?:一|1)个?小时|\/\s*(?:h|小时|时)/i.test(pay)?0:hours(pay));
   const count=time.match(/(?:每|一)?(?:周|星期|礼拜)\s*([1-7一二两三四五六七])\s*[次节天]/)||time.match(/([1-7一二两三四五六七])次\s*\/周/);
   const [lo,hi]=parsePay(pay,duration);
   const address=(fields.address||'').replace(/[;,.|、\s]+$/,'');
   return {raw,id,address,grade,subject,time,pay,duration,count:count?num(count[1]):0,lo,hi,need:fields.need||'',note:'',status:'待筛选',star:false,min:0,km:0,route:null};
 }
 function missing(j){
   return [['address','地址'],['grade','年级'],['subject','科目'],['lo','时薪'],['duration','课时'],['count','周次数']].filter(([k])=>!j[k]).map(([,name])=>name)
 }
 function coarse(addr){
   return !addr||addr.trim().length<3||/(?:省|市|区|街道|街|路|道|镇|县|附近|片区|一带|周边|待定)$/.test(addr.trim())&&!/(小区|社区|校区|园区|新区[东西南北]区|[一二三四五六]区)$/.test(addr.trim())
 }
 function duplicate(a,list){
   const norm=s=>(s||'').normalize('NFKC').replace(/\s/g,'').toLowerCase();
   if(list.some(b=>(a.id&&norm(a.id)===norm(b.id))||(a.raw&&norm(a.raw)===norm(b.raw))))return '重复';
   if(a.address&&a.grade&&a.subject&&list.some(b=>['address','grade','subject'].every(k=>norm(a[k])===norm(b[k]))))return '相似';
   return ''
 }
 function net(j,rate=j.lo){return j.duration&&j.min&&rate?rate*j.duration/(j.duration+j.min/30):0}
 return {split,manualSplit,parse,parsePay,duplicate,coarse,net,missing}
})();
if(typeof module!=='undefined')module.exports=Tutor;
