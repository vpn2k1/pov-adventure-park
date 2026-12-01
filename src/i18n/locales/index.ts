import type { Lang } from '../core';
import enApp from './en/app';
import enRide from './en/ride';
import viApp from './vi/app';
import viRide from './vi/ride';
import jaApp from './ja/app';
import jaRide from './ja/ride';
import zhApp from './zh/app';
import zhRide from './zh/ride';
import koApp from './ko/app';
import koRide from './ko/ride';
const en={...enApp,...enRide};
export type Key=keyof typeof en;
// Record<Key,string>: thiếu khoá ở bất kỳ ngôn ngữ nào là lỗi biên dịch.
export const catalogs:Record<Lang,Record<Key,string>>={en,vi:{...viApp,...viRide},ja:{...jaApp,...jaRide},zh:{...zhApp,...zhRide},ko:{...koApp,...koRide}};
