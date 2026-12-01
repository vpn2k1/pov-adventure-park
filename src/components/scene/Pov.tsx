import { useMemo,useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { mulberry32 } from '@/domain/scatter';
import type { RideProps } from './types';
const SKIN='#F2B48C',SHORTS='#3B63C9',RED='#E5483B',YELLOW='#FFC53D',STEEL='#C9D3DB';
const LINES=20,COMFORT_LINES=8,NEAR=-.5,FAR=-4;
const mat=(color:string)=><meshLambertMaterial color={color} flatShading/>;
function Legs(){
 return <group>{[-1,1].map(s=><group key={s} position={[s*.13,0,0]} rotation={[-1.25,0,s*.05]}>
  <mesh><capsuleGeometry args={[.065,.5,4,8]}/>{mat(SKIN)}</mesh>
  <mesh position={[0,-.2,0]}><cylinderGeometry args={[.095,.09,.2,8]}/>{mat(SHORTS)}</mesh>
  <mesh position={[0,.36,.01]} scale={[1,1.25,.8]}><sphereGeometry args={[.085,8,6]}/>{mat(SKIN)}</mesh>
 </group>)}</group>;
}
function Raft(){
 return <group rotation={[-1.3,0,0]}>
  <mesh><torusGeometry args={[.62,.1,8,24]}/>{mat(YELLOW)}</mesh>
  <mesh position={[0,0,-.04]}><circleGeometry args={[.6,16]}/>{mat('#2F86D6')}</mesh>
 </group>;
}
function Car(){
 return <group>
  <mesh position={[0,-.1,-.1]}><boxGeometry args={[1.1,.3,.9]}/>{mat(RED)}</mesh>
  <mesh position={[0,.07,-.5]} rotation={[.35,0,0]}><boxGeometry args={[.9,.12,.3]}/>{mat('#B8322A')}</mesh>
  {[-1,1].map(s=><mesh key={s} position={[s*.36,.02,.12]}><cylinderGeometry args={[.025,.025,.2,6]}/>{mat(STEEL)}</mesh>)}
  <mesh position={[0,.12,.12]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.03,.03,.78,8]}/>{mat(STEEL)}</mesh>
  {[-1,1].map(s=><mesh key={s} position={[s*.2,.14,.06]} scale={[1,.8,1.2]}><sphereGeometry args={[.07,8,6]}/>{mat(SKIN)}</mesh>)}
 </group>;
}
/** Mô hình POV 3D gắn theo camera (thay sprite 80px) + vạch tốc độ. Phải mount SAU Driver để chạy sau khi camera được đặt. */
export function Pov({level,session,comfort}:Pick<RideProps,'level'|'session'|'comfort'>){
 const root=useRef<THREE.Group>(null),lean=useRef<THREE.Group>(null),lines=useRef<THREE.InstancedMesh>(null);
 const o=useMemo(()=>new THREE.Object3D(),[]);
 const st=useMemo(()=>{const r=mulberry32(7);return Array.from({length:LINES},()=>({a:r()*Math.PI*2,rad:.4+r()*.55,z:NEAR+r()*(FAR-NEAR)}))},[]);
 const rail=level.family==='rail'||level.family==='fall';
 useFrame(({camera},delta)=>{
  const g=root.current,m=lines.current;if(!g||!m)return;
  g.position.copy(camera.position);g.quaternion.copy(camera.quaternion);
  const s=session.current,a=s.state,dt=Math.min(.1,delta),run=s.paused?0:a.v;
  if(lean.current)lean.current.rotation.z=Math.max(-1,Math.min(1,rail?a.balance:a.x/level.params.halfWidth))*(comfort?.03:.1);
  const n=comfort?COMFORT_LINES:LINES,len=Math.min(1.6,run*.07);
  for(let i=0;i<LINES;i++){
   const p=st[i];p.z+=run*dt*1.4;if(p.z>NEAR)p.z+=FAR-NEAR;
   if(i>=n||len<.05){o.scale.set(0,0,0)}else{o.position.set(Math.cos(p.a)*p.rad*.9,Math.sin(p.a)*p.rad*1.4,p.z);o.scale.set(1,1,len)}
   o.updateMatrix();m.setMatrixAt(i,o.matrix);
  }
  m.instanceMatrix.needsUpdate=true;
 });
 return <group ref={root}>
  <group ref={lean} position={[0,-.2,-.9]} scale={level.family==='raft'?.2:rail?.26:.45}>{level.family==='raft'?<Raft/>:rail?<Car/>:<Legs/>}</group>
  <instancedMesh ref={lines} args={[undefined,undefined,LINES]} frustumCulled={false}>
   <boxGeometry args={[.012,.012,1]}/><meshBasicMaterial color="#FFFFFF" transparent opacity={.35} depthWrite={false} fog={false}/>
  </instancedMesh>
 </group>;
}
