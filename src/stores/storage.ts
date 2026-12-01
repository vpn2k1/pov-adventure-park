import { createMMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { levels } from '@/domain/levels';
import { parseSnapshot,serialize,type Snapshot } from '@/domain/progress';
import type { Key } from '@/i18n/locales';
const KEY='pov-park-v1',ids=levels.map(l=>l.id);
const mmkv=createMMKV({id:'pov-park'});
export type State=Snapshot&{notice:Key|''};
let readOnly=false;
const backup=(raw:string|undefined)=>{if(raw!==undefined&&mmkv.getString(KEY+'.bak')===undefined)mmkv.set(KEY+'.bak',raw)};
/** Đồng bộ (MMKV): không cần màn hình chờ hydrate. */
export function loadSnapshot():State{
 const raw=mmkv.getString(KEY),r=parseSnapshot(raw,ids);
 readOnly=r.newer;if(r.backup)backup(raw);
 return {...r.snapshot,notice:r.notice};
}
export function writeSnapshot(s:Snapshot){if(readOnly)throw Error('NEWER_VERSION');mmkv.set(KEY,serialize(s))}
/** Một lần: chuyển dữ liệu AsyncStorage (bản zustand cũ, cùng định dạng) sang MMKV, giữ bản gốc ở khóa `.migrated`. */
export async function migrateLegacy(){
 try{
  if(mmkv.getString(KEY)!==undefined)return;
  const raw=await AsyncStorage.getItem(KEY);if(raw===null)return;
  const r=parseSnapshot(raw,ids);
  if(r.newer||r.backup)mmkv.set(KEY+'.bak',raw);
  if(!r.newer)mmkv.set(KEY,serialize(r.snapshot));
  await AsyncStorage.setItem(KEY+'.migrated',raw);await AsyncStorage.removeItem(KEY);
 }catch{/* thử lại ở lần mở sau nếu MMKV chưa có dữ liệu */}
}
