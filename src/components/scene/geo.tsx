import { useEffect,useLayoutEffect,useMemo,useRef } from 'react';
import * as THREE from 'three';
import { offset,type Path,type Pose,type Vec } from '@/domain/path';
// Tiện ích dựng hình dùng chung. Mọi thứ ở đây chạy lúc dựng cảnh (useMemo/effect), không chạy trong useFrame.
export type Shape=Array<[number,number]>;
export type Painter=(s:number,x:number,u:number)=>THREE.Color; // s: mét dọc path, x: lệch ngang, u: 0..1 theo cột profile
const scratch=new THREE.Color();
export const col=(hex:string)=>new THREE.Color(hex);
/** Màu = lerp(rim, base, centre^0.7) * sọc xen kẽ mỗi `period` m; `chevron` làm sọc thành chữ V hướng về phía trước. */
export function painter(base:THREE.Color,rim:THREE.Color,o:{period?:number;dark?:number;chevron?:number;sparkle?:number;centre?:(u:number)=>number}={}):Painter{
 const {period=4,dark=.84,chevron=.9,sparkle=0,centre=(u:number)=>1-Math.abs(2*u-1)}=o;
 return (s,x,u)=>{
  scratch.copy(rim).lerp(base,Math.pow(Math.max(0,centre(u)),.7));
  scratch.multiplyScalar(Math.floor((s+chevron*Math.abs(x))/period)%2===0?1:dark);
  if(sparkle){const h=Math.sin(s*12.9898+u*78.233)*43758.5453;if(h-Math.floor(h)>.9)scratch.lerp(WHITE,sparkle)}
  return scratch;
 };
}
const WHITE=new THREE.Color('#FFFFFF');
type Place=(f:Pose,x:number,y:number)=>Vec;
/** Dải lưới theo path: sinh position/uv/color; `step` mét giữa hai hàng; `place` mặc định theo khung path (offset). */
export function surface(path:Path,start:number,end:number,shape:Shape,paint:Painter,o:{closed?:boolean;step?:number;place?:Place}={}){
 const {closed=false,step=path.ds*2,place=offset}=o;
 const n=Math.max(1,Math.ceil((end-start)/step)),stride=shape.length,verts:number[]=[],uv:number[]=[],colors:number[]=[],indices:number[]=[];
 for(let i=0;i<=n;i++){const s=start+(end-start)*i/n,f=path.at(s);for(let j=0;j<stride;j++){
  const u=j/(stride-1),p=place(f,shape[j][0],shape[j][1]),c=paint(s,shape[j][0],u);
  verts.push(p.x,p.y,p.z);uv.push(u,s/3);colors.push(c.r,c.g,c.b);}}
 for(let i=0;i<n;i++)for(let j=0;j<(closed?stride:stride-1);j++){const a=i*stride+j,b=i*stride+(j+1)%stride,c=a+stride,d=b+stride;indices.push(a,b,c,b,d,c);}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
export function paint(g:THREE.BufferGeometry,color:THREE.Color){
 const n=g.getAttribute('position').count,a=new Float32Array(n*3);for(let i=0;i<n;i++)color.toArray(a,i*3);
 g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;
}
/** Gộp nhiều geometry cùng bộ attribute (position/normal/uv/color) thành một -> 1 draw call; huỷ geometry đầu vào. */
export function merge(list:THREE.BufferGeometry[]){
 const out=new THREE.BufferGeometry();
 for(const name of ['position','normal','uv','color']){
  const size=list[0].getAttribute(name)?.itemSize;if(!size)continue;
  const arr=new Float32Array(list.reduce((a,g)=>a+g.getAttribute(name).count*size,0));let o=0;
  for(const g of list){const src=g.getAttribute(name).array as ArrayLike<number>;arr.set(src,o);o+=src.length}
  out.setAttribute(name,new THREE.BufferAttribute(arr,size));
 }
 const idx:number[]=[];let base=0;
 for(const g of list){const count=g.getAttribute('position').count;if(g.index)for(let i=0;i<g.index.count;i++)idx.push(g.index.getX(i)+base);else for(let i=0;i<count;i++)idx.push(i+base);base+=count;g.dispose()}
 out.setIndex(idx);out.computeBoundingSphere();return out;
}
/** Hình nguyên thuỷ + vị trí/xoay/scale + màu đỉnh, để ghép thành 1 prop. */
export function part(g:THREE.BufferGeometry,color:string,pos:[number,number,number]=[0,0,0],rot:[number,number,number]=[0,0,0],scale:[number,number,number]=[1,1,1]){
 const m=new THREE.Matrix4().compose(new THREE.Vector3(...pos),new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),new THREE.Vector3(...scale));
 g.applyMatrix4(m);return paint(g,col(color));
}
/** Ma trận instance từ callback; chạy lúc dựng. */
export function matrices(n:number,fn:(i:number,o:THREE.Object3D)=>void){
 const o=new THREE.Object3D(),a=new Float32Array(n*16);
 for(let i=0;i<n;i++){o.position.set(0,0,0);o.quaternion.identity();o.scale.set(1,1,1);fn(i,o);o.updateMatrix();o.matrix.toArray(a,i*16)}
 return a;
}
const basis=new THREE.Matrix4(),bx=new THREE.Vector3(),by=new THREE.Vector3(),bz=new THREE.Vector3();
/** Xoay object theo khung path (x=right, y=up, z=-forward). */
export function orient(o:THREE.Object3D,f:Pose){
 o.quaternion.setFromRotationMatrix(basis.makeBasis(bx.set(f.right.x,f.right.y,f.right.z),by.set(f.up.x,f.up.y,f.up.z),bz.set(-f.forward.x,-f.forward.y,-f.forward.z)));
}
/** Tạo object three có vòng đời theo deps và tự dispose khi đổi/unmount (R3F không dispose thứ truyền qua props/args). */
export function useDisposable<T extends {dispose():void}>(make:()=>T,deps:unknown[]):T{
 const v=useMemo(make,deps);useEffect(()=>()=>v.dispose(),[v]);return v;
}
/** InstancedMesh từ mảng ma trận đã dựng. data rỗng -> không render. */
export function Instances({geometry,material,data,renderOrder}:{geometry:THREE.BufferGeometry;material:THREE.Material;data:Float32Array;renderOrder?:number}){
 const ref=useRef<THREE.InstancedMesh>(null),count=data.length/16;
 useLayoutEffect(()=>{const m=ref.current;if(!m||!count)return;m.instanceMatrix.array.set(data);m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere()},[data,count]);
 if(!count)return null;
 return <instancedMesh key={count} ref={ref} args={[geometry,material,count]} renderOrder={renderOrder}/>;
}
export const litMaterial=(o:THREE.MeshLambertMaterialParameters={})=>new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,...o});
