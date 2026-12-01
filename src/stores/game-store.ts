import { create } from 'zustand';
import { persist,createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import { levels } from '@/domain/levels';
const num=(lo:number,hi:number)=>{const m=`Nhập số từ ${lo} đến ${hi}`;return z.number('Nhập số hợp lệ').min(lo,m).max(hi,m)};
export const settingsSchema=z.object({controlMode:z.enum(['tilt','touch']),sensitivity:num(.7,1.4),deadzone:num(2,8),fullTilt:num(20,35),comfort:z.boolean(),haptics:z.boolean(),invert:z.boolean(),sfxVolume:num(0,1)}).refine(v=>v.fullTilt>v.deadzone+10,{path:['fullTilt'],message:'Góc tối đa phải lớn hơn vùng chết ít nhất 10 độ.'});
export type Settings=z.infer<typeof settingsSchema>;
export const defaults:Settings={controlMode:'tilt',sensitivity:1,deadzone:4,fullTilt:28,comfort:true,haptics:true,invert:false,sfxVolume:.7};
const recordSchema=z.object({stars:z.number().int().min(1).max(3),bestTime:z.number().positive().finite()});
type RecordValue=z.infer<typeof recordSchema>;
type Game={settings:Settings;records:Record<string,RecordValue>;ready:boolean;error:boolean;notice:string;setReady:(error?:boolean)=>void;saveSettings:(s:Settings)=>void;complete:(id:string,stars:number,time:number)=>void;resetProgress:()=>void};
const KEY='pov-park-v1',VERSION=1;let pending='';
// zustand persist luôn ghi lại snapshot sau hydrate nên không thể bỏ qua ghi; sao lưu bản gốc một lần trước khi bị ghi đè.
const backup=async(known?:string)=>{try{if(await AsyncStorage.getItem(KEY+'.bak'))return;const raw=known??await AsyncStorage.getItem(KEY);if(raw)await AsyncStorage.setItem(KEY+'.bak',raw)}catch{}};
export const unlocked=(id:string,records:Game['records'])=>{const i=levels.findIndex(l=>l.id===id);return i===0||(i>0&&levels.slice(0,i).every(l=>!!records[l.id]));};
export const useGame=create<Game>()(persist((set,get)=>({settings:defaults,records:{},ready:false,error:false,notice:'',
 setReady:(error=false)=>set({ready:true,error}),
 saveSettings:s=>set({settings:settingsSchema.parse(s)}),
 complete:(id,stars,time)=>{if(!unlocked(id,get().records))return;const v=recordSchema.safeParse({stars,bestTime:time});if(!v.success)return;set(s=>{const old=s.records[id];return {records:{...s.records,[id]:{stars:Math.max(stars,old?.stars??0),bestTime:Math.min(time,old?.bestTime??Infinity)}}}})},
 resetProgress:()=>set({records:{}})
}),{name:KEY,version:VERSION,migrate:async(p,ver)=>{if(ver>VERSION){await backup();pending='Dữ liệu lưu từ phiên bản mới hơn; đang dùng phiên tạm (bản gốc được sao lưu).';return {settings:defaults,records:{}}}return p as Pick<Game,'settings'|'records'>},storage:createJSONStorage(()=>AsyncStorage),partialize:s=>({settings:s.settings,records:s.records}),merge:(p,c)=>{
 const v=p as Partial<Game>|undefined;const settings=settingsSchema.safeParse(v?.settings);
 const records:Game['records']={},stored=v?.records&&typeof v.records==='object'?Object.keys(v.records).length:0;for(const l of levels){const r=recordSchema.safeParse(v?.records?.[l.id]);if(r.success&&unlocked(l.id,records))records[l.id]=r.data;else break;}
 const bad=v!==undefined&&(!settings.success||Object.keys(records).length<stored),notice=pending||(bad?'Một phần dữ liệu đã lưu không hợp lệ; đã dùng giá trị mặc định cho phần lỗi.':'');pending='';
 if(bad)void backup(JSON.stringify({state:p,version:VERSION}));
 return {...c,settings:settings.success?settings.data:defaults,records,notice};
},onRehydrateStorage:()=>(_s,err)=>{if(err)void backup();setTimeout(()=>useGame.getState().setReady(!useGame.persist.hasHydrated()),0)}}));
