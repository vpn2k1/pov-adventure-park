import { useMemo } from 'react';
import * as THREE from 'three';
import type { Level } from '../../../reference-engine/src/engine';
import type { WorldTheme } from '@/domain/levels';
import { offset,type Path } from '@/domain/path';
import { scatter } from '@/domain/scatter';
import { col,Instances,litMaterial,matrices,merge,part,useDisposable } from './geo';
import { groundPlace,terrainDy } from './Ground';
import { dropFor } from './Track';
const cyl=(a:number,b:number,h:number,n=5)=>new THREE.CylinderGeometry(a,b,h,n);
const cone=(r:number,h:number,n=6)=>new THREE.ConeGeometry(r,h,n);
function treeGeometry(theme:WorldTheme){
 const leaf=theme.leaf;
 if(theme.props==='pine')return merge([part(cyl(.13,.2,1.2),'#7A5638',[0,.6,0]),part(cone(1.25,2.2),'#2F7A5E',[0,2,0]),part(cone(.95,1.8),'#37896A',[0,3.1,0]),part(cone(.62,1),'#FFFFFF',[0,2.6,0]),part(cone(.5,.85),'#FFFFFF',[0,3.575,0])]);
 if(theme.props==='palm')return merge([part(cyl(.1,.17,3.6),'#A5744A',[0,1.8,0]),...Array.from({length:5},(_,k)=>part(cone(.3,2.2,4).translate(0,1.1,0),k%2?leaf:col(leaf).multiplyScalar(.85).getStyle(),[0,3.6,0],[0,k*Math.PI*2/5,-1.25],[1.6,1,.3]))]);
 return merge([part(cyl(.14,.2,1.5),'#8A5E3C',[0,.75,0]),part(new THREE.IcosahedronGeometry(1.1,0),leaf,[0,2.3,0]),part(new THREE.IcosahedronGeometry(.75,0),col(leaf).lerp(col('#FFFFFF'),.2).getStyle(),[.5,3,.2])]);
}
const bushGeometry=(theme:WorldTheme)=>merge([part(new THREE.IcosahedronGeometry(.7,0),col(theme.leaf).multiplyScalar(.85).getStyle(),[0,.35,0],[0,0,0],[1.2,.8,1.1]),part(new THREE.IcosahedronGeometry(.45,0),col(theme.leaf).getStyle(),[.6,.25,.2])]);
const rockGeometry=(theme:WorldTheme)=>{const c=theme.props==='pine'?'#8394A6':'#8E8A92';return merge([part(new THREE.DodecahedronGeometry(.7,0),c,[0,.3,0],[0,0,0],[1.2,.8,1]),part(new THREE.DodecahedronGeometry(.4,0),col(c).multiplyScalar(.85).getStyle(),[.7,.15,.3])])};
const flagGeometry=(theme:WorldTheme)=>merge([part(cyl(.05,.06,3.2),'#F4F4F4',[0,1.6,0]),part(new THREE.BoxGeometry(.9,.5,.05),theme.accent,[.45,2.95,0])]);
// ~120-200 instance rải xác định (PRNG theo chiều dài) vào 4 InstancedMesh: cây, bụi, đá, cột cờ.
export function Props({level,path,theme}:{level:Level;path:Path;theme:WorldTheme}){
 const w=level.params.halfWidth,L=level.lengthM;
 const geo=useDisposable(()=>{const g={tree:treeGeometry(theme),bush:bushGeometry(theme),rock:rockGeometry(theme),flag:flagGeometry(theme)};return {...g,dispose(){Object.values(g).forEach(x=>x.dispose())}}},[theme]);
 const mat=useDisposable(()=>litMaterial(),[]);
 const data=useMemo(()=>{
  const place=groundPlace(dropFor(level)),items=scatter(Math.min(200,Math.max(130,Math.round(L*.5))),L,Math.round(L*1000)+7,w+3,w+24);
  const groups:Record<'tree'|'bush'|'rock',typeof items>={tree:[],bush:[],rock:[]};
  items.forEach((it,i)=>groups[it.kind===0||(it.kind===1&&i%2===0)?'tree':it.kind===1||i%2===0?'bush':'rock'].push(it));
  const make=(list:typeof items,k:number)=>matrices(list.length,(i,o)=>{const it=list[i],x=it.side*it.offset,p=place(path.at(it.s),x,terrainDy(x,w));o.position.set(p.x,p.y,p.z);o.rotation.y=it.rot;o.scale.setScalar(it.scale*k)});
  const flags=theme.props==='pine'?[]:Array.from({length:Math.floor(L/40)},(_,i)=>i*40+20);
  return {tree:make(groups.tree,1),bush:make(groups.bush,1),rock:make(groups.rock,1.1),
   flag:matrices(flags.length,(i,o)=>{const x=(i%2?1:-1)*(w+2.2),p=place(path.at(flags[i]),x,terrainDy(x,w));o.position.set(p.x,p.y,p.z);o.rotation.y=i*1.3})};
 },[level,path,theme,L,w]);
 return <>
  <Instances geometry={geo.tree} material={mat} data={data.tree}/>
  <Instances geometry={geo.bush} material={mat} data={data.bush}/>
  <Instances geometry={geo.rock} material={mat} data={data.rock}/>
  <Instances geometry={geo.flag} material={mat} data={data.flag}/>
  <Events level={level} path={path}/>
 </>;
}
// Mốc sự kiện của level (đá cản, cổng chọn hướng); số lượng nhỏ nên dùng mesh riêng.
function Events({level,path}:{level:Level;path:Path}){
 const rockMat=useDisposable(()=>new THREE.MeshLambertMaterial({color:'#765849',flatShading:true}),[]);
 const v=(p:{x:number;y:number;z:number}):[number,number,number]=>[p.x,p.y,p.z];
 return <>{level.events.map(e=>{const f=path.at(e.atM);
  if(e.kind==='rock')return <mesh key={e.id} material={rockMat} position={v(offset(f,(e.minX+e.maxX)/2,.37))} scale={[(e.maxX-e.minX)/2,.55,.65]}><dodecahedronGeometry args={[1,0]}/></mesh>;
  if(e.kind==='gate')return <group key={e.id}>{e.zones.map((z,i)=><mesh key={i} position={v(offset(f,(z.minX+z.maxX)/2,.18))} rotation={[0,Math.atan2(f.right.z,-f.right.x),0]}><boxGeometry args={[z.maxX-z.minX,.14,.5]}/><meshBasicMaterial color="#55F29B"/></mesh>)}<mesh position={v(offset(f,0,2.7))}><sphereGeometry args={[.27,8,6]}/><meshBasicMaterial color="#FFCE6D"/></mesh></group>;
  return <mesh key={e.id} position={v(offset(f,0,.18))}><sphereGeometry args={[.5,8,8]}/><meshBasicMaterial color="#55F29B"/></mesh>;
 })}</>;
}
