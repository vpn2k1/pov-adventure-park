const {test}=require('node:test');const assert=require('node:assert/strict');
const {resolveLang,format,LANGS,FALLBACK}=require('../dist/core/src/i18n/core.js');
const load=(l,c)=>require(`../dist/core/src/i18n/locales/${l}/${c}.js`).default;
const langs=LANGS.map(l=>l.code);
test('supports vi, en, ja, zh, ko',()=>{assert.deepEqual([...langs].sort(),['en','ja','ko','vi','zh']);assert.equal(FALLBACK,'en')});
test('system → device language (region and script suffixes ignored)',()=>{
 for(const [loc,want] of [['vi-VN','vi'],['ja-JP','ja'],['zh-CN','zh'],['zh-Hans-CN','zh'],['zh_TW','zh'],['ko-KR','ko'],['en-US','en'],['EN-gb','en'],['ja','ja']])assert.equal(resolveLang('system',loc),want,loc)});
test('unsupported or missing device language falls back to English',()=>{
 for(const loc of ['fr-FR','de','th-TH','',undefined,'xx-YY','--'])assert.equal(resolveLang('system',loc),'en',String(loc));assert.equal(resolveLang(undefined,undefined),'en')});
test('explicit choice wins over the device language; invalid choice behaves like system',()=>{
 assert.equal(resolveLang('ko','vi-VN'),'ko');assert.equal(resolveLang('en','ja-JP'),'en');assert.equal(resolveLang('fr','ja-JP'),'ja');assert.equal(resolveLang('toString','vi-VN'),'vi')});
test('format fills {params}, keeps unknown placeholders, tolerates no params',()=>{
 assert.equal(format('{a} / {b}',{a:3,b:'x'}),'3 / x');assert.equal(format('{a} {missing}',{a:1}),'1 {missing}');assert.equal(format('plain'),'plain');assert.equal(format('{a}{a}',{a:'z'}),'zz')});
test('every language has the same keys as English, non-empty, with the same {placeholders}',()=>{
 for(const chunk of ['app','ride']){
  const en=load('en',chunk),keys=Object.keys(en).sort(),ph=s=>[...String(s).matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join(',');
  for(const l of langs){const d=load(l,chunk);
   assert.deepEqual(Object.keys(d).sort(),keys,`${l}/${chunk} key set`);
   for(const k of keys){assert.ok(typeof d[k]==='string'&&d[k].trim()!=='',`${l}/${chunk}/${k} empty`);assert.equal(ph(d[k]),ph(en[k]),`${l}/${chunk}/${k} placeholders`)}}}});
test('non-English catalogs are really translated (not copied from English) for CJK languages',()=>{
 for(const chunk of ['app','ride']){const en=load('en',chunk);
  for(const l of ['ja','zh','ko']){const d=load(l,chunk),same=Object.keys(en).filter(k=>d[k]===en[k]&&/[A-Za-z]{4,}/.test(en[k]));
   assert.ok(same.length<=Object.keys(en).length*.1,`${l}/${chunk} too many untranslated: ${same.slice(0,5)}`)}}});
test('every level has a name and description in every language; English name matches the level JSON',()=>{
 const fs=require('node:fs'),path=require('node:path');
 for(let i=1;i<=12;i++){const id='L'+String(i).padStart(2,'0'),j=JSON.parse(fs.readFileSync(path.join(__dirname,'../levels',id+'.json'),'utf8'));
  for(const l of langs){const d=load(l,'app');for(const k of ['name','desc'])assert.ok(String(d[`level.${id}.${k}`]??'').trim(),`${l} ${id} ${k}`)}
  assert.equal(load('en','app')[`level.${id}.name`],j.name,id)}});
test('app.json: package id, and OS-level app name per language matches the in-app name',()=>{
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),app=JSON.parse(fs.readFileSync(path.join(root,'app.json'),'utf8')).expo;
 assert.equal(app.android.package,'vpn.digital.pov');assert.equal(app.ios.bundleIdentifier,'vpn.digital.pov');
 for(const l of langs){
  assert.ok(app.locales[l],`app.json locales.${l}`);const f=JSON.parse(fs.readFileSync(path.join(root,app.locales[l]),'utf8')),name=load(l,'app')['app.name'];
  assert.equal(f.android.app_name,name,`${l} android`);assert.equal(f.CFBundleDisplayName,name,`${l} ios`);assert.ok(f.NSMotionUsageDescription,`${l} motion text`)}
 assert.equal(app.name,load('en','app')['app.name'])});
