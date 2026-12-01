import type { MutableRefObject } from 'react';
import * as THREE from 'three';
import type { Level } from '../../../reference-engine/src/engine';
import { isStorm,type WorldTheme } from '@/domain/levels';
import { offset,type Path } from '@/domain/path';
import type { Session } from '@/domain/session';
import { WaterSurface } from './Water';
import { col,Instances,litMaterial,matrices,merge,orient,paint,painter,surface,useDisposable,type Shape } from './geo';
export const dropFor=(l:Level)=>l.family==='rail'||l.family==='fall'?5:2.4; // khoảng cách từ path xuống mặt đất
const profile=(w:number,closed:boolean):Shape=>Array.from({length:closed?33:17},(_,i)=>{const a=closed?-Math.PI+i*Math.PI*2/32:-1.42+i*2.84/16;return [w*Math.sin(a)/(closed?1:Math.sin(1.42)),w*(1-Math.cos(a))*.78]});
const rect=(cx:number,y0:number,y1:number,h:number):Shape=>[[cx-h,y0],[cx-h,y1],[cx+h,y1],[cx+h,y0]];
const box=(color:string)=>paint(new THREE.BoxGeometry(1,1,1),col(color));
const dim=(hex:string,k:number)=>col(hex).multiplyScalar(k);
const mid=(u:number)=>u>.2&&u<.8?1:0;
function build(level:Level,path:Path,theme:WorldTheme){
 const w=level.params.halfWidth,L=level.lengthM,{family}=level,storm=isStorm(level),drop=dropFor(level);
 const lit:THREE.BufferGeometry[]=[],warm:THREE.BufferGeometry[]=[],ice:THREE.BufferGeometry[]=[],water:THREE.BufferGeometry[]=[];
 const lip=(a:number,b:number,color:string,ry:number)=>{for(const side of [-1,1])lit.push(surface(path,a,b,rect(side*w,ry-.06,ry+.13,.09),painter(col(color),dim(color,.7),{period:2,dark:.72,chevron:0,centre:mid}),{closed:true}))};
 const ribPoses:number[]=[];
 if(family==='rail'){
  const metal=theme.rail??'#CFD8E2';
  lit.push(surface(path,0,L,[[-w*.82,.015],[0,.015],[w*.82,.015]],painter(col('#9A97A8'),col('#77748A'),{period:4,dark:.82,chevron:.8})));
  for(const side of [-1,1])lit.push(surface(path,0,L,rect(side*w*.58,.12,.3,.07),painter(col(metal),dim(metal,.55),{period:6,dark:.9,chevron:0,centre:mid,sparkle:.5}),{closed:true}));
 } else if(family==='fall'){
  for(const side of [-1,1])lit.push(surface(path,0,L,rect(side*w,0,.25,.1),painter(col('#F2B84B'),col('#B9852D'),{period:3,dark:.78,chevron:0,centre:mid}),{closed:true}));
  lit.push(surface(path,0,L,[[-.6,.03],[0,.03],[.6,.03]],painter(col('#8EA2BA'),col('#5F7189'),{period:3,dark:.8,chevron:.9})));
 } else if(family==='ice'){
  const xs=[-1,-.92,-.7,-.45,-.22,0,.22,.45,.7,.92,1],shape:Shape=xs.map(k=>[k*w,Math.abs(k)===1?.28:Math.abs(k)>.9?.02:0]);
  ice.push(surface(path,0,L,shape,painter(col('#DDF8FF'),col('#8CCBE6'),{period:4,dark:.92,chevron:.9,sparkle:.85})));
  lip(0,L,'#A9E8FF',.28);
 } else {
  const wall=family==='raft'?(storm?'#4C6F86':'#4A86B8'):theme.accent;
  for(const seg of level.segments){
   const closed=seg.closed,shape=profile(w,closed);
   if(closed){
    warm.push(surface(path,seg.startM,seg.endM,shape,painter(col('#7A4AA8'),col('#FFB864'),{period:4,dark:.88,chevron:0}),{closed:true}));
    for(let s=seg.startM+3;s<seg.endM-1;s+=6)ribPoses.push(s);
   } else {
    lit.push(surface(path,seg.startM,seg.endM,shape,painter(dim(wall,.85),dim(wall,.4),{period:4,dark:.84,chevron:.9})));
    lip(seg.startM,seg.endM,'#FFD37B',w*(1-Math.cos(1.42))*.78);
   }
   water.push(surface(path,seg.startM,seg.endM,[[-w*.52,.11],[w*.52,.11]],painter(col('#FFFFFF'),col('#FFFFFF'))));
  }
 }
 const sleepers=family==='rail'?Array.from({length:Math.max(0,Math.ceil((L-.4-.14)/2.4))},(_,i)=>i*2.4+.14):[];
 const stations=(step:number,from=step/2)=>{const out:number[]=[];for(let s=from;s<L-1;s+=step)out.push(s);return out};
 const tall=family==='rail'||family==='fall',posts=tall?stations(12):[],frames=family==='fall'?stations(5):[];
 const sleeperMat=matrices(sleepers.length,(i,o)=>{const f=path.at(sleepers[i]),p=offset(f,0,.07);o.position.set(p.x,p.y,p.z);orient(o,f);o.scale.set(w*1.5,.1,.28)});
 const ribMat=matrices(ribPoses.length,(i,o)=>{const f=path.at(ribPoses[i]),p=offset(f,0,.78*w);o.position.set(p.x,p.y,p.z);orient(o,f);o.scale.set(w*1.03,w*.78*1.03,1)});
 const postMat=matrices(posts.length,(i,o)=>{const p=path.at(posts[i]).p;o.position.set(p.x,p.y-drop/2-.1,p.z);o.scale.set(.4,drop,.4)});
 const braceMat=matrices(posts.length,(i,o)=>{const f=path.at(posts[i]),p=offset(f,0,-.12);o.position.set(p.x,p.y,p.z);orient(o,f);o.scale.set(w*1.8,.16,.2)});
 // Tháp rơi: cột đứng hai bên + xà ngang mỗi 5 m, dọc theo khung path.
 const uprightMat=matrices(frames.length*2,(i,o)=>{const f=path.at(frames[i>>1]),side=i&1?1:-1,p=offset(f,side*(w+.4),1.5);o.position.set(p.x,p.y,p.z);orient(o,f);o.scale.set(.16,3,.16)});
 const topMat=matrices(frames.length,(i,o)=>{const f=path.at(frames[i]),p=offset(f,0,3);o.position.set(p.x,p.y,p.z);orient(o,f);o.scale.set((w+.4)*2,.16,.16)});
 const geos={lit:lit.length?merge(lit):null,warm:warm.length?merge(warm):null,ice:ice.length?merge(ice):null,water:water.length?merge(water):null,
  sleeper:box(theme.rail?'#8A5A3C':'#76503D'),rib:paint(new THREE.TorusGeometry(1,.07,5,24),col('#FFE0A8')),post:box('#7D8EA3'),brace:box('#6B7C91'),upright:box('#F2B84B')};
 return {...geos,sleeperMat,ribMat,postMat,braceMat,uprightMat,topMat,storm,dispose(){Object.values(geos).forEach(g=>g&&g.dispose())}};
}
export function Track({level,path,theme,session}:{level:Level;path:Path;theme:WorldTheme;session?:MutableRefObject<Session>}){
 const b=useDisposable(()=>build(level,path,theme),[level,path,theme]);
 const lit=useDisposable(()=>litMaterial({side:THREE.DoubleSide}),[]);
 const warm=useDisposable(()=>litMaterial({side:THREE.DoubleSide,emissive:'#4A230A'}),[]);
 const iceMat=useDisposable(()=>litMaterial({side:THREE.DoubleSide,transparent:true,opacity:.86,emissive:'#16384A'}),[]);
 const solid=useDisposable(()=>litMaterial(),[]);
 return <>
  {b.lit&&<mesh geometry={b.lit} material={lit}/>}
  {b.warm&&<mesh geometry={b.warm} material={warm}/>}
  {b.ice&&<mesh geometry={b.ice} material={iceMat}/>}
  {b.water&&<WaterSurface geometry={b.water} accent={theme.accent} storm={b.storm} session={session}/>}
  <Instances geometry={b.sleeper} material={solid} data={b.sleeperMat}/>
  <Instances geometry={b.rib} material={warm} data={b.ribMat}/>
  <Instances geometry={b.post} material={solid} data={b.postMat}/>
  <Instances geometry={b.brace} material={solid} data={b.braceMat}/>
  <Instances geometry={b.upright} material={solid} data={b.uprightMat}/>
  <Instances geometry={b.upright} material={solid} data={b.topMat}/>
 </>;
}
