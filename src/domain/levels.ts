import { validateLevel, type Level } from '../../reference-engine/src/engine';
import catalog from '../../levels/catalog.json';
import l01 from '../../levels/L01.json';
import l02 from '../../levels/L02.json';
import l03 from '../../levels/L03.json';
import l04 from '../../levels/L04.json';
import l05 from '../../levels/L05.json';
import l06 from '../../levels/L06.json';
import l07 from '../../levels/L07.json';
import l08 from '../../levels/L08.json';
import l09 from '../../levels/L09.json';
import l10 from '../../levels/L10.json';
import l11 from '../../levels/L11.json';
import l12 from '../../levels/L12.json';
export const levels=[l01,l02,l03,l04,l05,l06,l07,l08,l09,l10,l11,l12] as Level[];
levels.forEach(validateLevel);
export const findLevel=(id:string)=>levels.find(l=>l.id===id);
export const nextLevel=(id:string)=>levels[levels.findIndex(l=>l.id===id)+1];
export const descriptions:Record<string,string>={
 L01:'Nghiêng vào hướng cua để giữ người trong lòng máng.',L02:'Giữ thăng bằng trong đường ống; tránh va thành.',
 L03:'Giữ xe cân bằng theo đường ray.',L04:'Điều hướng bè, né các tảng đá.',L05:'Băng trơn, hãy sửa hướng sớm.',
 L06:'Chọn một trong hai cổng trái/phải.',L07:'Cua gắt và ngưỡng cân bằng hẹp hơn.',L08:'Dòng xiết thay đổi và đá chắn.',
 L09:'Đi qua cổng tuyết theo thứ tự.',L10:'Giữ tư thế ổn định khi hãm.',L11:'Cân bằng qua các khúc ray khó.',
 L12:'Kết hợp đường ống và cổng chọn hướng.'
};
export const familyNames={slide:'Trượt nước',rail:'Tàu lượn',raft:'Vượt thác',ice:'Trượt băng',fall:'Rơi tự do'};
// Theme hiển thị theo world của catalog (không dùng trong game loop, không theo id level).
export type World='water'|'theme'|'mountain';
export type WorldTheme={skyTop:string;skyBottom:string;fog:string;fogNear:number;fogFar:number;sun:string;ground:string;accent:string;leaf:string;rail?:string;props:'pine'|'palm'|'round'};
export const worldThemes:Record<World,WorldTheme>={
 water:{skyTop:'#2E8FE0',skyBottom:'#BDEFFF',fog:'#BDEFFF',fogNear:35,fogFar:140,sun:'#FFF3B8',ground:'#7CCB6B',accent:'#22C7E6',leaf:'#2FA064',props:'palm'},
 theme:{skyTop:'#6C63E8',skyBottom:'#FFC9A3',fog:'#FFD2B2',fogNear:35,fogFar:140,sun:'#FFE9A8',ground:'#93D56A',accent:'#FF6FA8',leaf:'#46B85A',rail:'#F2B84B',props:'round'},
 mountain:{skyTop:'#4F7FC8',skyBottom:'#E4F2FA',fog:'#DDEBF4',fogNear:30,fogFar:130,sun:'#FFFFFF',ground:'#E6F2F7',accent:'#8FE3FF',leaf:'#2F7F6A',props:'pine'},
};
// Biến thể bão: chọn theo dữ liệu level (raft độ khó cao; flow của L04/L08 giống nhau nên không dùng để phân biệt), ghi đè lên theme của world.
export const stormOverride:Partial<WorldTheme>={skyTop:'#46586B',skyBottom:'#8A9FB0',fog:'#8A9FB0',fogNear:18,fogFar:105,sun:'#C9D4DC',accent:'#3F8FA6',ground:'#5E8F68'};
export const stormDifficulty=4;
const worldOf=new Map((catalog.levels as {id:string;world:string}[]).map(l=>[l.id,l.world]));
export const isStorm=(l:Level)=>l.family==='raft'&&l.difficulty>=stormDifficulty;
export function themeFor(l:Level):WorldTheme{
 const w=worldOf.get(l.id);const base=worldThemes[(w==='theme'||w==='mountain'?w:'water')];
 return isStorm(l)?{...base,...stormOverride}:base;
}
