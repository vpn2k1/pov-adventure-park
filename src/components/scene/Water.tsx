import { useMemo,type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { mulberry32 } from '@/domain/scatter';
import type { Session } from '@/domain/session';
import { col,useDisposable } from './geo';
const SIZE=128;
// Value-noise 128x128 tile được (2 octave 8 và 16 ô, nội suy smoothstep có wrap), sinh bằng code - không dùng asset.
export function makeNoiseData(size=SIZE){
 const rnd=mulberry32(1337),cells=[8,16],lat=cells.map(c=>Float32Array.from({length:c*c},()=>rnd())),data=new Uint8Array(size*size*4);
 const sm=(t:number)=>t*t*(3-2*t);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let v=0,tot=0;
  cells.forEach((c,k)=>{const fx=x/size*c,fy=y/size*c,x0=Math.floor(fx),y0=Math.floor(fy),tx=sm(fx-x0),ty=sm(fy-y0),l=lat[k],xa=x0%c,xb=(x0+1)%c,ya=y0%c,yb=(y0+1)%c;
   const top=l[ya*c+xa]*(1-tx)+l[ya*c+xb]*tx,bot=l[yb*c+xa]*(1-tx)+l[yb*c+xb]*tx,w=k?.45:1;v+=(top*(1-ty)+bot*ty)*w;tot+=w});
  const b=Math.round(v/tot*255),i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=b;data[i+3]=255;
 }
 return data;
}
const makeTexture=()=>{const t=new THREE.DataTexture(makeNoiseData(),SIZE,SIZE,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t};
/** Nước: MeshLambert + onBeforeCompile, đúng 1 lần đọc texture/pixel; viền bọt theo uv.x; cuộn theo uFlow (tích luỹ từ tốc độ). */
export function WaterSurface({geometry,accent,storm,session}:{geometry:THREE.BufferGeometry;accent:string;storm:boolean;session?:MutableRefObject<Session>}){
 const tex=useDisposable(makeTexture,[]);
 const u=useMemo(()=>({uTime:{value:0},uSpeed:{value:0},uFlow:{value:0},uNoise:{value:tex},
  uDeep:{value:col(accent).multiplyScalar(.55)},uShallow:{value:col(accent).lerp(col('#FFFFFF'),.18)},uFoam:{value:col(storm?'#DDE6EA':'#FFFFFF')}}),[tex,accent,storm]);
 const mat=useDisposable(()=>{
  const m=new THREE.MeshLambertMaterial({color:'#FFFFFF',side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,u);
   sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vWUv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWUv=uv;');
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vWUv;uniform float uTime,uSpeed,uFlow;uniform sampler2D uNoise;uniform vec3 uDeep,uShallow,uFoam;')
    .replace('#include <color_fragment>',`#include <color_fragment>
    float spd=clamp(uSpeed/20.,0.,1.);
    float n=texture2D(uNoise,vec2(vWUv.x*1.6+sin(uTime*.7+vWUv.y*2.)*.02,vWUv.y*.75-uFlow)).r;
    float edge=abs(vWUv.x-.5)*2.;
    float foam=smoothstep(.72-.12*spd,.97,edge+(n-.5)*.35);
    vec3 wc=mix(uDeep,uShallow,n)+smoothstep(.62,.75,n)*.22;
    diffuseColor.rgb=mix(wc,uFoam,foam);`);
  };
  m.customProgramCacheKey=()=>'pov-water';
  return m;
 },[u]);
 useFrame((_,delta)=>{
  const dt=Math.min(.1,delta),v=session?session.current.state.v:8;
  u.uTime.value+=dt;u.uSpeed.value=v;u.uFlow.value+=dt*(.1+v*.025)*(storm?1.5:1);
 });
 return <mesh geometry={geometry} material={mat}/>;
}
