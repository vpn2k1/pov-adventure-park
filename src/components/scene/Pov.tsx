import { useMemo,useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { mulberry32 } from '@/domain/scatter';
import { Model,models } from './models';
import type { RideProps } from './types';
const LINES=20,COMFORT_LINES=8,NEAR=-.5,FAR=-4;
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
  <group ref={lean}>{level.family==='raft'?<Model data={models.raft} position={[0,-.36,-.15]} scale={.75}/>:rail?<Model data={models.car} position={[0,-.3,-.55]} scale={.75}/>:<Model data={models.legs} position={[0,-.3,-.45]} scale={.75}/>}</group>
  <instancedMesh ref={lines} args={[undefined,undefined,LINES]} frustumCulled={false}>
   <boxGeometry args={[.012,.012,1]}/><meshBasicMaterial color="#FFFFFF" transparent opacity={.35} depthWrite={false} fog={false}/>
  </instancedMesh>
 </group>;
}
