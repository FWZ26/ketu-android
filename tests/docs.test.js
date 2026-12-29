'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const pages=['README.md','CHANGELOG.md','CONTRIBUTING.md','docs/index.html',
 ...fs.readdirSync(path.join(root,'docs')).filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)];

test('所有文档中的本地链接和截图都存在',()=>{
 for(const file of pages){
  const content=read(file);
  for(const link of content.matchAll(/\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g)){
   const url=link[1]||link[2];
   if(/^https?:|^#/.test(url))continue;
   const target=path.resolve(root,path.dirname(file),decodeURIComponent(url.split('#')[0]));
   assert.ok(target.startsWith(root+path.sep)&&fs.existsSync(target),file+' -> '+url)
  }
 }
});
test('各语言首页、下载链接和最新更新日志对应当前版本',()=>{
 const version=read('app/src/main/AndroidManifest.xml').match(/android:versionName="([^"]+)"/)[1];
 const names=['README.md','docs/README.zh-TW.md','docs/README.en.md','docs/README.ja.md'];
 for(const page of [...names,'CHANGELOG.md','docs/guide.en.md','docs/guide.zh-CN.md','docs/index.html']){
  const content=read(page);
  assert.ok(content.includes('/releases/download/v'+version+'/Ketu-'+version+'.apk'),page);
  if(names.includes(page)){
   assert.ok(content.includes('https://xyyfwz.github.io/ketu-android/'),page);
   assert.ok(content.includes('download-qr.png'),page);
   for(const other of names.filter(n=>n!==page))assert.ok(content.includes(path.basename(other)),page+' -> '+other)
  }
 }
 assert.ok(read('CHANGELOG.md').includes('/releases/tag/v'+version+')'))
});
test('各版本优化记录可从首页和手机下载页直接找到',()=>{
 const history=read('CHANGELOG.md'), home=read('README.md'), mobile=read('docs/index.html');
 const versions=[...history.matchAll(/^## \[(\d+\.\d+)\]\(/gm)].map(m=>m[1]);
 assert.ok(versions.includes('1.0')&&versions.includes('1.4'));
 assert.ok(mobile.includes('href="#updates"')&&mobile.includes('id="updates"'));
 const section=mobile.split('id="updates"')[1].split('</section>')[0];
 assert.ok(section.includes('/blob/main/CHANGELOG.md'));
 for(const version of versions){
  const anchor='v'+version.replace('.','');
  assert.ok(history.includes('<a name="'+anchor+'"></a>'),version);
  assert.ok(home.includes('(CHANGELOG.md#'+anchor+')'),version);
  assert.ok(section.includes('<summary>'+version+' '),version);
 }
 assert.ok(home.includes('(CHANGELOG.md#distribution)')&&history.includes('name="distribution"'))
});
test('首页演示文本能拆成两单，并复现通勤时薪示例',()=>{
 const Tutor=require('../app/src/main/assets/parser');
 const example=read('README.md').match(/\x60{3}text\r?\n([\s\S]+?)\r?\n\x60{3}/);
 assert.ok(example);
 const jobs=Tutor.split(example[1]).map(Tutor.parse);
 assert.deepEqual(jobs.map(j=>[j.subject,j.lo,j.count,j.duration]),[['数学',130,2,2],['英语',150,2,2]]);
 const pay=jobs.map((j,i)=>Tutor.net({...j,min:i?45:20}));
 assert.deepEqual(pay.map(n=>n.toFixed(2)),['97.50','85.71']);
 assert.equal((pay[0]-pay[1]).toFixed(2),'11.79')
});
