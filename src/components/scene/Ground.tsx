import { useMemo } from 'react';
import * as THREE from 'three';
import type { Level } from '../../../reference-engine/src/engine';
import type { WorldTheme } from '@/domain/levels';
import type { Path,Pose,Vec } from '@/domain/path';
import { scatter } from '@/domain/scatter';
import { col,Instances,litMaterial,matrices,merge,painter,part,surface,useDisposable } from './geo';
import { dropFor } from './Track';
// Địa hình: dải đất bám theo path, hạ dần ra xa; props và đồi dùng chung hàm độ cao này để đứng đúng mặt đất.
export function terrainDy(ax:number,w:number){
 const x=Math.abs(ax),pts=[[0,0],[w+1.5,0],[w+5,-.5],[26,-2.2],[48,-9]];
 for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];return y0+(y1-y0)*(x-x0)/(x1-x0||1)}
 return pts[pts.length-1][1];
}
export const groundPlace=(drop:number)=>(f:Pose,x:number,y:number):Vec=>{const h=Math.hypot(f.right.x,f.right.z)||1;return {x:f.p.x+f.right.x/h*x,y:f.p.y-drop+y,z:f.p.z+f.right.z/h*x}};
export function Ground({level,path,theme}:{level:Level;path:Path;theme:WorldTheme}){
 const w=level.params.halfWidth,drop=dropFor(level),mountain=theme.props==='pine';
 const g=useDisposable(()=>{
  const xs=[-48,-26,-(w+5),-(w+1.5),w+1.5,w+5,26,48];
  return surface(path,0,level.lengthM,xs.map(x=>[x,terrainDy(x,w)] as [number,number]),
   painter(col(theme.ground),col(theme.ground).lerp(col(theme.fog),.55).multiplyScalar(.85),{period:8,dark:.93,chevron:0}),{step:2,place:groundPlace(drop)});
 },[level,path,theme]);
 const hill=useDisposable(()=>{
  const list=[part(new THREE.ConeGeometry(1,1,7).translate(0,.5,0),mountain?'#8FA6BA':'#'+col(theme.ground).multiplyScalar(.7).getHexString())];
  if(mountain)list.push(part(new THREE.ConeGeometry(.4,.38,7),'#FFFFFF',[0,.81,0]));
  return merge(list);
 },[mountain,theme]);
 const hills=useMemo(()=>{const items=scatter(22,level.lengthM,Math.round(level.lengthM*7),70,120),place=groundPlace(16);
  return matrices(items.length,(i,o)=>{const it=items[i],p=place(path.at(it.s),it.side*it.offset,0);o.position.set(p.x,p.y,p.z);o.rotation.y=it.rot;o.scale.set(10+it.scale*20,12+it.scale*14,10+it.scale*20)});
 },[level,path]);
 const mat=useDisposable(()=>litMaterial({side:THREE.DoubleSide}),[]);
 return <>
  <mesh geometry={g} material={mat}/>
  <Instances geometry={hill} material={mat} data={hills}/>
 </>;
}
