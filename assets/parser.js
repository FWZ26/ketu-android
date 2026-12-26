'use strict';
const Tutor = (() => {
 const normalize = s=>s.normalize('NFKC').replace(/\r/g,'').replace(/【\s*([^】]+)\s*】\s*:?/g,'$1:').trim();
 const idLine = /^(?:(?:家教|订单|单子)?(?:编号|单号|ID)\s*:?\s*|#)?([a-z]{0,8}[-_]?\d{5,}[a-z0-9_-]*)\s*$/i;
 const labels = {
   address:'上课地址|上课地点|授课地址|授课地点|家教地址|家庭住址|详细地址|地址|地点|位置|区域',
   grade:'学生年级|学员年级|学生情况|年级|学生|学员',
   subject:'辅导科目|授课科目|补习科目|科目|课程|学科',
   time:'上课时间|上课次数|每周次数|频次|频率|次数|时间安排|时间|时长|课时',
   pay:'薪资待遇|课时费用|课时费|薪酬|工资|薪资|报酬|时薪|待遇|费用|价格|课酬',
   need:'教员要求|老师要求|教师要求|家教要求|要求|备注|其他',
   id:'家教编号|订单编号|编号|单号|ID'
 };
 const tag = new RegExp('('+Object.values(labels).join('|')+')\\s*[:：]','gi');
 function split(text){
   const groups=[];let lines=[],hasId=false,hasAddr=false,hasPay=false;
   function flush(){const raw=lines.join('\n').trim();if(raw)groups.push(raw);lines=[];hasId=hasAddr=hasPay=false}
   for(const line of text.replace(/\r/g,'').split('\n')){
     const s=normalize(line);
     if(/^[-—=_*•·]{3,}$/.test(s)){flush();continue}
     const id=idLine.test(s)||/^(?:家教编号|订单编号|编号|单号|ID)\s*:/i.test(s);
     const addr=new RegExp('^(?:'+labels.address+')\\s*:').test(s);
     if((id&&(hasId||hasAddr||hasPay)) || (addr&&hasAddr&&hasPay))flush();
     lines.push(line);hasId ||= id;hasAddr ||= addr;hasPay ||= new RegExp('(?:'+labels.pay+')\\s*:').test(s);
   }
   flush(); return groups.filter(g=>groups.length===1||g.length>12||/地址|地点|科目|薪资|年级/.test(g));
 }
 const num=s=>s==='半'?0.5:Number('零一二三四五六七八九十'.indexOf(s.replace('两','二'))>=0?'零一二三四五六七八九十'.indexOf(s.replace('两','二')):s);
 function hours(s){
   const m=s.match(/(\d+(?:\.\d+)?|[一二两三四五六半])\s*(个半|半|个)?\s*(?:小时|钟头|h(?![a-z]))(半)?/i);
   if(m)return num(m[1])+((m[2]||'').includes('半')||m[3]?0.5:0);
   const minutes=s.match(/(\d{2,3})\s*分钟/);return minutes?+minutes[1]/60:0
 }
 function parsePay(p,duration){
   const m=p.replace(/[,，](?=\d{3}\b)/g,'').match(/(?:^|[^\d.])(\d{2,4}(?:\.\d+)?)\s*(?:[-—~至到–]\s*(\d{2,4}(?:\.\d+)?))?/);
   if(!m||/月薪|每月|每周|\/月|\/周|每天|\/天|面议/.test(p))return [0,0];
   const perHour=/时薪|每小时|每个小时|\/\s*(?:h|小时|时)|(?:一|1)个?小时|小时\s*\/|\/\s*1h\b/i.test(p);
   const perLesson=/次|一节|\/节|每节|一堂/.test(p)||hours(p)>1;
   const div=perHour?1:perLesson?(hours(p)||duration):0;
   if(!div)return [0,0];
   return [m[1],m[2]||m[1]].map(n=>Math.round(+n/div*100)/100).sort((a,b)=>a-b)
 }
 function parse(raw){
   const s=normalize(raw), fields={}, tags=Array.from(s.matchAll(tag));
   tags.forEach((m,i)=>{
     const k=Object.keys(labels).find(k=>labels[k].split('|').includes(m[1].toUpperCase()));
     const v=s.slice(m.index+m[0].length,tags[i+1]?.index??s.length).trim();
     if(k)fields[k]=[fields[k],v].filter(Boolean).join(' ');
   });
   const id=fields.id?.split(/\s/)[0]||s.split('\n').map(l=>l.trim().match(idLine)).find(Boolean)?.[1]||'';
   const grade=(fields.grade||s).match(/(?:准|新)?(?:高[一二三123]|初[一二三123]|[小初]?[一二三四五六七八九1-9]年级|小[一二三四五六1-6]|小学|初中|高中|幼儿园|高考|中考)/)?.[0]||fields.grade||'';
   const subj=(fields.subject||[fields.grade,s.split('\n')[0]].join(' ')).replace(/语数英/g,'语文数学英语').replace(/数理化/g,'数学物理化学').replace(/物化生/g,'物理化学生物').replace(/数物化/g,'数学物理化学').replace(/数英/g,'数学英语').replace(/理化/g,'物理化学').replace(/语数/g,'语文数学');
   const subject=[...new Set(subj.match(/数学|语文|英语|物理|化学|生物|历史|政治|地理|科学|全科|奥数|编程|钢琴|美术|陪读|作业辅导/g)||[])].join('、')||fields.subject||'';
   const time=fields.time||'', pay=fields.pay||s.split('\n').find(l=>/\d\s*(?:元)?\s*\/\s*[h时次]/i.test(l))||'';
   const duration=hours(time)||(/每小时|(?:一|1)个?小时|\/\s*(?:h|小时)/i.test(pay)?0:hours(pay));
   const count=time.match(/(?:每|一)?(?:周|星期|礼拜)\s*(\d+|[一二两三四五六七])\s*[次节天]/)||time.match(/(\d+|[一二两三四五六七])次\s*\/周/);
   const [lo,hi]=parsePay((/时薪\s*:/.test(s)?'时薪':'')+pay,duration);
   return {raw,id,address:(fields.address||'').split('\n')[0],grade,subject,time,pay,duration,count:count?num(count[1]):0,lo,hi,need:fields.need||'',note:'',status:'待筛选',star:false,min:0,km:0,route:null};
 }
 function coarse(addr){
   return !addr||addr.trim().length<3||/(?:省|市|区|街道|街|路|道|镇|县|附近|片区|一带|周边|待定)$/.test(addr.trim())&&!/(小区|社区|校区|园区|新区[东西南北]区|[一二三四五六]区)$/.test(addr.trim())
 }
 function duplicate(a,list){
   const norm=s=>normalize(s||'').replace(/\s/g,'').toLowerCase();
   if(list.some(b=>(a.id&&norm(a.id)===norm(b.id))||(a.raw&&norm(a.raw)===norm(b.raw))))return '重复';
   if(a.address&&a.grade&&a.subject&&list.some(b=>['address','grade','subject'].every(k=>norm(a[k])===norm(b[k]))))return '相似';
   return ''
 }
 function net(j,rate=j.lo){return j.duration&&j.min&&rate?rate*j.duration/(j.duration+j.min/30):0}
 return {split,parse,parsePay,duplicate,coarse,net}
})();
if(typeof module!=='undefined')module.exports=Tutor;
