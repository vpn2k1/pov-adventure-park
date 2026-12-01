import { useMemo,useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { mulberry32 } from '@/domain/scatter';
import type { WorldTheme } from '@/domain/levels';
import { col,Instances,matrices,merge,paint,useDisposable } from './geo';
const R=120;
// Vòm trời: gradient đỉnh vòm -> đường chân trời; cả nhóm bám theo camera (không parallax) và không bị sương mù.
export function Sky({theme}:{theme:WorldTheme}){
 const group=useRef<THREE.Group>(null);
 const dome=useDisposable(()=>{
  const g=new THREE.SphereGeometry(R,16,10),pos=g.getAttribute('position'),top=col(theme.skyTop),bottom=col(theme.skyBottom),c=new THREE.Color(),a=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){const t=Math.max(0,pos.getY(i)/R);c.copy(bottom).lerp(top,Math.pow(t,.65)).toArray(a,i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;
 },[theme]);
 const domeMat=useDisposable(()=>new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}),[]);
 const sunGeo=useDisposable(()=>new THREE.CircleGeometry(1,20),[]);
 const sunMat=useDisposable(()=>new THREE.MeshBasicMaterial({color:theme.sun,fog:false,depthWrite:false,side:THREE.DoubleSide}),[theme]);
 const haloMat=useDisposable(()=>new THREE.MeshBasicMaterial({color:theme.sun,fog:false,depthWrite:false,transparent:true,opacity:.28,side:THREE.DoubleSide}),[theme]);
 const cloudGeo=useDisposable(()=>merge([[0,0,5],[-4.5,-1,3.6],[4.8,-.8,3.8],[1.6,2,3.2]].map(([x,y,r])=>paint(new THREE.CircleGeometry(r,10).translate(x,y,0),new THREE.Color('#FFFFFF')))),[]);
 const cloudMat=useDisposable(()=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false,depthWrite:false,transparent:true,opacity:.85,side:THREE.DoubleSide}),[]);
 const clouds=useMemo(()=>{const rnd=mulberry32(99);return matrices(9,(_,o)=>{const az=rnd()*Math.PI*2,el=.12+rnd()*.5;o.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el)).multiplyScalar(98);o.lookAt(0,0,0);o.scale.setScalar(.8+rnd()*1.1)})},[]);
 const sunDir=useMemo(()=>new THREE.Vector3(.35,.45,-.8).normalize().multiplyScalar(R*.9),[]);
 useFrame(({camera})=>{group.current?.position.copy(camera.position)});
 return <group ref={group}>
  <mesh geometry={dome} material={domeMat} renderOrder={-10} frustumCulled={false}/>
  <mesh geometry={sunGeo} material={haloMat} position={sunDir} scale={22} renderOrder={-9} onUpdate={m=>m.lookAt(0,0,0)}/>
  <mesh geometry={sunGeo} material={sunMat} position={sunDir} scale={10} renderOrder={-8} onUpdate={m=>m.lookAt(0,0,0)}/>
  <Instances geometry={cloudGeo} material={cloudMat} data={clouds} renderOrder={-7}/>
 </group>;
}
