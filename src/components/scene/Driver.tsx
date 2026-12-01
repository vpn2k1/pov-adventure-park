import { useMemo,useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import type { Level } from '../../../reference-engine/src/engine';
import type { Path,Pose } from '@/domain/path';
import { advance } from '@/domain/session';
import type { RideProps } from './types';
const ATTRACT_SPEED=8; // m/s, camera lướt dọc path ở chế độ nền Home
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
// Camera POV. Vector dựng sẵn bằng useMemo; path.at() vẫn cấp phát vài object nhỏ mỗi khung (path.ts không thuộc phạm vi).
function useRig(){return useMemo(()=>({up:new THREE.Vector3(),r:new THREE.Vector3(),pos:new THREE.Vector3(),target:new THREE.Vector3(),world:new THREE.Vector3(0,1,0)}),[])}
function place(f:Pose,x:number,y:number,out:THREE.Vector3){return out.set(f.p.x+f.right.x*x+f.up.x*y,f.p.y+f.right.y*x+f.up.y*y,f.p.z+f.right.z*x+f.up.z*y)}
export function Driver(props:RideProps&{path:Path}){
 const {level,path,comfort}=props,rig=useRig(),hud=useRef(0),failTime=useRef(0);
 useFrame(({camera},delta)=>{
  const s=props.session.current,dt=Math.min(.1,delta);
  if(!s.paused&&s.state.status==='riding'){
   const u=props.read(dt);if(u===null){s.paused=true;s.acc=0;props.onLost();}
   else{const e=advance(level,s,dt,u);if(e.length)props.onEvents(e);hud.current+=dt;if(hud.current>=.2||e.length){hud.current=0;props.onHud({...s.state,routes:[...s.state.routes]});}}
  }
  const a=s.state,f=path.at(a.s),next=path.at(Math.min(level.lengthM,a.s+Math.max(2,Math.min(6,a.v*.5))));
  const rail=level.family==='rail'||level.family==='fall',w=level.params.halfWidth;
  const dx=rail?a.x:clamp(a.x,-w*.72,w*.72),lean=rail?a.balance:a.x/w,height=rail?1.05:.64;
  if(a.status==='failed'&&!s.paused)failTime.current=Math.min(.48,failTime.current+dt);else if(a.status!=='failed')failTime.current=0;
  const exit=comfort||a.reason==='HIT_WALL'||a.reason==='HIT_ROCK'||a.reason==='WRONG_GATE'?0:Math.sign(lean||1)*w*2*failTime.current;
  place(f,dx+exit,height+Math.abs(dx)*.12,rig.pos);
  place(next,clamp(dx*.5,-w*.35,w*.35),height,rig.target);
  camera.position.copy(rig.pos);
  rig.up.set(f.up.x,f.up.y,f.up.z);rig.r.set(f.right.x,f.right.y,f.right.z);
  const roll=clamp(lean,-1,1)*(comfort?.045:.15);
  rig.up.multiplyScalar(Math.cos(roll)).addScaledVector(rig.r,Math.sin(roll));
  if(comfort)rig.up.lerp(rig.world,.6);
  camera.up.copy(rig.up.normalize());
  if(a.s>=level.lengthM-.2)camera.lookAt(rig.pos.x+f.forward.x,rig.pos.y+f.forward.y,rig.pos.z+f.forward.z);
  else camera.lookAt(rig.target);
 });
 return null;
}
// Chế độ attract: không session/engine; camera lướt lặp dọc path, không gọi callback nào.
export function AttractDriver({level,path}:{level:Level;path:Path}){
 const rig=useRig(),s=useRef(0);
 useFrame(({camera},delta)=>{
  const loop=Math.max(1,level.lengthM-6);s.current=(s.current+ATTRACT_SPEED*Math.min(.1,delta))%loop;
  const f=path.at(s.current),next=path.at(s.current+4);
  place(f,0,.9,rig.pos);place(next,0,.9,rig.target);
  camera.position.copy(rig.pos);camera.up.set(f.up.x,f.up.y,f.up.z).normalize();camera.lookAt(rig.target);
 });
 return null;
}
