// Rải props xác định (seeded PRNG): cùng seed -> cùng bố cục. Thuần TS, không phụ thuộc React/Three.
export function mulberry32(seed:number){
 let a=seed>>>0;
 return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};
}
export type ScatterItem={s:number;side:-1|1;offset:number;scale:number;rot:number;kind:number};
export const scatterKinds=3;
// s phân tầng đều theo chiều dài (jitter trong ô) để không dồn cục; offset trong [minOffset,maxOffset] mét; rot radian; kind nguyên 0..2.
export function scatter(count:number,lengthM:number,seed:number,minOffset:number,maxOffset:number):ScatterItem[]{
 const rnd=mulberry32(seed),n=Math.max(0,Math.floor(count)),out:ScatterItem[]=[];
 for(let i=0;i<n;i++){
  const s=(i+rnd())/n*lengthM,side:-1|1=rnd()<.5?-1:1,offset=minOffset+rnd()*(maxOffset-minOffset);
  out.push({s,side,offset,scale:.8+rnd()*.7,rot:rnd()*Math.PI*2,kind:Math.min(scatterKinds-1,Math.floor(rnd()*scatterKinds))});
 }
 return out;
}
