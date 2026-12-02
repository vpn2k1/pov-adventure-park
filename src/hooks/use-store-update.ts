import { useEffect } from 'react';
import { Platform } from 'react-native';
import SpInAppUpdates, { IAUUpdateKind } from 'sp-react-native-in-app-updates';
import { useT } from '@/i18n';
// Gợi ý cập nhật có thể bỏ qua. Lỗi mạng hoặc app chưa lên store thì im lặng bỏ qua.
export function useStoreUpdate(){
 const t=useT();
 useEffect(()=>{
  if(__DEV__)return;
  const updates=new SpInAppUpdates(false);
  updates.checkNeedsUpdate().then(r=>{
   if(!r.shouldUpdate)return;
   void updates.startUpdate(Platform.OS==='android'?{updateType:IAUUpdateKind.FLEXIBLE}:{title:t('update.title'),message:t('update.message'),buttonUpgradeText:t('update.confirm'),buttonCancelText:t('update.later')});
  }).catch(()=>{});
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
}
