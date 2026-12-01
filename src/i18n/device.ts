/** Locale của máy (vd 'vi-VN') qua Intl của Hermes; không có thì undefined → tiếng Anh. */
export function deviceLocale():string|undefined{
 try{return Intl.DateTimeFormat().resolvedOptions().locale}catch{return undefined}
}
