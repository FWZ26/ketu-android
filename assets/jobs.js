'use strict';
const Jobs=(()=>{
 const inactive=j=>['已失效','不考虑'].includes(j.status);
 const hasAddress=j=>Boolean(j.address.trim());
 const manual=j=>!j.route&&Boolean(j.min||j.km);
 const canRefresh=j=>hasAddress(j)&&!manual(j)&&!inactive(j);
 const eligible=jobs=>jobs.filter(canRefresh);
 const weekMinutes=j=>j.count&&j.min?Math.round(j.min*2*j.count):0;
 const weekPay=(j,rate=j.lo)=>rate*j.duration*j.count||0;
 const direct=j=>j.route?.changes===0&&j.route.lines!=='推荐方案';

 function matches(j,starred,query,f){
  return (!starred||j.star)&&(!f.max||j.min>0&&j.min<=f.max)&&(!f.lo||j.lo>=f.lo)
    &&j.grade.includes(f.grade)&&j.subject.includes(f.subject)
    &&(f.status==='全部状态'||j.status===f.status)&&(!f.pending||!j.min)
    &&(!query||[j.id,j.address,j.grade,j.subject,j.time,j.raw,j.note].join(' ').toLowerCase().includes(query.toLowerCase()))
 }
 function rates(low,high){
  if(high&&!low)throw Error('请先填写最低时薪');
  if(high&&high<low)throw Error('最高时薪不能低于最低时薪');
  return {lo:low,hi:high||low}
 }
 function patch(values){
  const result={};
  for(const k of ['grade','subject','time','address','need','note','status']){
   const s=values[k]?.trim();
   if(s)result[k]=s
  }
  if(values.favorite)result.star=values.favorite==='收藏';
  for(const k of ['lo','hi','duration','count']){
   const raw=values[k]?.trim();
   if(!raw)continue;
   const n=Number(raw);
   if(!Number.isFinite(n)||n<=0)throw Error('时薪、时长和次数需要大于 0');
   if(k==='count'&&!Number.isInteger(n))throw Error('每周次数请填写整数');
   result[k]=n
  }
  if(result.lo||result.hi)Object.assign(result,rates(result.lo,result.hi));
  if(!Object.keys(result).length)throw Error('请至少填写一项要修改的内容');
  return result
 }
 function changes(j,patch){
  const next={...patch};
  if(patch.note)next.note=[j.note,patch.note].filter(Boolean).join(' · ');
  if(patch.address&&patch.address!==j.address){
   Object.assign(next,{min:0,km:0,route:null,match:null,choice:null,error:''})
  }
  return next
 }
 return {eligible,canRefresh,hasAddress,manual,matches,rates,patch,changes,weekMinutes,weekPay,direct}
})();
if(typeof module!=='undefined')module.exports=Jobs;
