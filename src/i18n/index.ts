import { useMemo } from 'react';
import { useProgress } from '@/stores/progress';
import { format,resolveLang,type Lang,type Params } from './core';
import { deviceLocale } from './device';
import { catalogs,type Key } from './locales';
export type { Key,Lang };
export { LANGS } from './core';
/** Ngôn ngữ đang dùng: lựa chọn trong Cài đặt, 'system' → ngôn ngữ máy, không hỗ trợ → en. */
export function useLang():Lang{
 const {settings}=useProgress();
 return useMemo(()=>resolveLang(settings.language,deviceLocale()),[settings.language]);
}
export type T=(key:Key,params?:Params)=>string;
/** Hook dịch: `const t=useT(); t('home.continue',{name})`. Thiếu khoá → tiếng Anh → chính khoá. */
export function useT():T{
 const lang=useLang();
 return useMemo(()=>(key,params)=>format(catalogs[lang][key]??catalogs.en[key]??key,params),[lang]);
}
