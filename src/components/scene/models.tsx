import * as THREE from 'three';
import legs from '../../../assets/models/legs.json';
import raft from '../../../assets/models/raft.json';
import car from '../../../assets/models/car.json';
import palm from '../../../assets/models/palm.json';
import pine from '../../../assets/models/pine.json';
import pineSnow from '../../../assets/models/pine_snow.json';
import roundTree from '../../../assets/models/round_tree.json';
import rock from '../../../assets/models/rock.json';
import { litMaterial,useDisposable } from './geo';
/** Mesh dựng bằng Blender (tools/blender): p = mm, n = pháp tuyến*127, c = màu tuyến tính 0-255 đã nướng AO. */
export type MeshData={p:number[];n:number[];c:number[]};
export const models={legs,raft,car,palm,pine,pineSnow,roundTree,rock} satisfies Record<string,MeshData>;
export function meshGeometry(m:MeshData){
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(m.p,v=>v/1000),3));
 g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(m.n,v=>v/127),3));
 g.setAttribute('color',new THREE.BufferAttribute(Float32Array.from(m.c,v=>v/255),3));
 g.computeBoundingSphere();return g;
}
export function Model({data,...rest}:{data:MeshData}&Omit<React.ComponentProps<'group'>,'children'>){
 const g=useDisposable(()=>meshGeometry(data),[data]),m=useDisposable(()=>litMaterial(),[]);
 return <group {...rest}><mesh geometry={g} material={m}/></group>;
}
