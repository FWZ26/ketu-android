'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const pages=['README.md','CHANGELOG.md','CONTRIBUTING.md',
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
 for(const page of [...names,'CHANGELOG.md','docs/guide.en.md','docs/guide.zh-CN.md']){
  const content=read(page);
  assert.ok(content.includes('/releases/download/v'+version+'/Ketu-'+version+'.apk'),page);
  if(names.includes(page)){
   for(const other of names.filter(n=>n!==page))assert.ok(content.includes(path.basename(other)),page+' -> '+other)
  }
 }
 assert.ok(read('CHANGELOG.md').includes('/releases/tag/v'+version+')'))
});
