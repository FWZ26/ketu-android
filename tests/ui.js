'use strict';
const fs=require('fs');
const assets='app/src/main/assets/';
fs.mkdirSync('tests/tmp',{recursive:true});
for(const f of ['parser.js','style.css','app.js','list.js','jobs.js','planner.js','features.js'])fs.copyFileSync(assets+f,'tests/tmp/'+f);
fs.writeFileSync('tests/tmp/index.html',fs.readFileSync(assets+'index.html','utf8').replace('<script src="parser','<script src="mock.js"></script><script src="parser').replace('</body>','<script src="smoke.js"></script></body>'));
fs.writeFileSync('tests/tmp/mock.js',`let data='',savedKey=false,req,exported,requests=[],feedback=0;
window.Android={load:()=>data,save:s=>{data=s;return true},signature:()=>'测试签名',configured:()=>savedKey,configure:k=>savedKey=!!k,route:(...args)=>{req=args;requests.push(args[4])},exportFile:(a,b)=>exported=b};
let copied='';Android.copy=s=>copied=s;
Android.longPressFeedback=()=>feedback++;
let consented=false,mapPayload,placeArgs,transferArgs,night=false;
Android.systemDark=()=>false;Android.bars=dark=>night=dark;
Android.mapReady=()=>consented;
Android.overview=(packet,ok)=>{consented=ok||consented;mapPayload=JSON.parse(packet)};
Android.locate=(...a)=>placeArgs=a;Android.transfer=(...a)=>transferArgs=a;
onerror=msg=>parent.postMessage('FAIL '+msg,'*');
onunhandledrejection=ev=>parent.postMessage('FAIL '+ev.reason.message,'*');`);
fs.copyFileSync('tests/smoke.js','tests/tmp/smoke.js');
for(const view of ["home","empty","edit","settings","preview","queries","detail","manage","bulk","touch","refresh","small","overlap","compare","compact","review","compareSmall","filter","status","cuts","third","smart","dark","pairs","inquiry","map","rules","metro","exclude","darkSmall","nightDetail"]){
 fs.writeFileSync('tests/tmp/'+view+'.html',`<!DOCTYPE html><html><head><title>pending</title><script>onmessage=ev=>document.title=ev.data</script></head><body style="margin:0"><iframe width="${/small/i.test(view)?320:390}" height="844" style="border:0" src="index.html#${view}"></iframe></body></html>`)
}
