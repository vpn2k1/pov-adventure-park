// Lõi i18n thuần TS (không React/Expo) để test bằng Node.
export const LANGS=[{code:'vi',label:'Tiếng Việt'},{code:'en',label:'English'},{code:'ja',label:'日本語'},{code:'zh',label:'中文'},{code:'ko',label:'한국어'}] as const;
export type Lang=(typeof LANGS)[number]['code'];
export type Pref=Lang|'system';
export const FALLBACK:Lang='en';
export const isLang=(v:unknown):v is Lang=>LANGS.some(l=>l.code===v);
/** Ưu tiên lựa chọn của người dùng; 'system' → ngôn ngữ máy (vi-VN → vi); không hỗ trợ → tiếng Anh. zh-* (cả phồn thể) dùng bản giản thể: shortcut, thêm zh-Hant khi có bản dịch. */
export function resolveLang(pref:string|undefined,deviceLocale?:string):Lang{
 if(pref&&pref!=='system'&&isLang(pref))return pref;
 const base=(deviceLocale??'').toLowerCase().split(/[-_]/)[0];
 return isLang(base)?base:FALLBACK;
}
export type Params=Record<string,string|number>;
/** Thay {name} bằng giá trị; thiếu tham số thì giữ nguyên placeholder. */
export const format=(text:string,params?:Params)=>params?text.replace(/\{(\w+)\}/g,(m,k:string)=>k in params?String(params[k]):m):text;
