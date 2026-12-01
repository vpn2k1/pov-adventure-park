import { z } from 'zod';
/** Thông báo lỗi là khoá i18n (err.*); khoá có tham số mã hoá dạng `err.range:lo:hi`, giải mã bằng parseMsg. */
const num=(lo:number,hi:number)=>{const m=`err.range:${lo}:${hi}`;return z.number('err.number').min(lo,m).max(hi,m)};
export const parseMsg=(msg:string):{key:string;params:{lo?:string;hi?:string}}=>{const [key,lo,hi]=msg.split(':');return {key:key??msg,params:lo===undefined?{}:{lo,hi:hi??''}}};
export const settingsSchema=z.object({controlMode:z.enum(['tilt','touch']),language:z.enum(['system','vi','en','ja','zh','ko']),sensitivity:num(.7,1.4),deadzone:num(2,8),fullTilt:num(20,35),comfort:z.boolean(),haptics:z.boolean(),invert:z.boolean(),sfxVolume:num(0,1)}).refine(v=>v.fullTilt>v.deadzone+10,{path:['fullTilt'],message:'err.fullTilt'});
export type Settings=z.infer<typeof settingsSchema>;
export const defaults:Settings={controlMode:'tilt',language:'system',sensitivity:1,deadzone:4,fullTilt:28,comfort:true,haptics:true,invert:false,sfxVolume:.7};
export const recordSchema=z.object({stars:z.number().int().min(1).max(3),bestTime:z.number().positive().finite()});
export type Records=Record<string,z.infer<typeof recordSchema>>;
export type Snapshot={settings:Settings;records:Records};
/** Khoá i18n (src/i18n/locales/en/app.ts); giữ literal ở đây để domain không phụ thuộc '@/…'. */
export type NoticeKey='notice.corrupt'|'notice.newer'|'notice.partial';
export type Loaded={snapshot:Snapshot;notice:NoticeKey|'';newer:boolean;backup:boolean};
export const VERSION=1;
/** Mở khóa tuần tự: level mở khi mọi level đứng trước đã có record. */
export const unlocked=(ids:readonly string[],id:string,records:Records)=>{const i=ids.indexOf(id);return i===0||(i>0&&ids.slice(0,i).every(k=>!!records[k]));};
const fresh=():Snapshot=>({settings:defaults,records:{}});
/** Không tin dữ liệu lưu: hỏng → mặc định + backup; version mới hơn → mặc định, chỉ đọc (newer); sai một phần → giữ phần hợp lệ. */
export function parseSnapshot(raw:string|undefined,ids:readonly string[]):Loaded{
 if(raw===undefined)return {snapshot:fresh(),notice:'',newer:false,backup:false};
 let o:unknown;try{o=JSON.parse(raw)}catch{return {snapshot:fresh(),notice:'notice.corrupt',newer:false,backup:true}}
 const v=(typeof o==='object'&&o!==null?o:{}) as {version?:unknown;state?:{settings?:unknown;records?:unknown}};
 if(typeof v.version==='number'&&v.version>VERSION)return {snapshot:fresh(),notice:'notice.newer',newer:true,backup:true};
 const st=v.state??{},s=settingsSchema.safeParse({language:defaults.language,...(st.settings as object)}),stored=st.records&&typeof st.records==='object'?st.records as Record<string,unknown>:{};
 const records:Records={};for(const id of ids){const r=recordSchema.safeParse(stored[id]);if(r.success&&unlocked(ids,id,records))records[id]=r.data;else break;}
 const bad=!s.success||Object.keys(records).length<Object.keys(stored).length||v.state===undefined;
 return {snapshot:{settings:s.success?s.data:defaults,records},notice:bad?'notice.partial':'',newer:false,backup:bad};
}
export const serialize=(s:Snapshot)=>JSON.stringify({version:VERSION,state:s});
/** Ghi kết quả một lượt thắng: bỏ qua level khóa/dữ liệu sai; sao lấy max, thời gian lấy min, độc lập. null = không đổi. */
export function recordResult(ids:readonly string[],records:Records,id:string,stars:number,time:number):Records|null{
 if(!ids.includes(id)||!unlocked(ids,id,records))return null;
 const v=recordSchema.safeParse({stars,bestTime:time});if(!v.success)return null;
 const old=records[id];return {...records,[id]:{stars:Math.max(stars,old?.stars??0),bestTime:Math.min(time,old?.bestTime??Infinity)}};
}
