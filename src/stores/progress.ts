import { QueryClient,useMutation,useQuery,useQueryClient } from '@tanstack/react-query';
import { levels } from '@/domain/levels';
import { recordResult,settingsSchema,unlocked as isUnlocked,type Records,type Settings,type Snapshot } from '@/domain/progress';
import { loadSnapshot,writeSnapshot,type State } from '@/stores/storage';
const ids=levels.map(l=>l.id),KEY=['progress'] as const;
// Offline: không retry mạng, dữ liệu luôn "tươi" vì chỉ ứng dụng này ghi MMKV.
export const queryClient=new QueryClient({defaultOptions:{queries:{staleTime:Infinity,gcTime:Infinity,networkMode:'always',retry:false},mutations:{networkMode:'always',retry:false}}});
export const unlocked=(id:string,records:Records)=>isUnlocked(ids,id,records);
export const useProgress=()=>useQuery({queryKey:KEY,queryFn:loadSnapshot,initialData:loadSnapshot}).data;
/** Ghi MMKV rồi cập nhật cache cùng tick (tránh đọc cache cũ khi hai lần ghi liên tiếp); lỗi ghi → notice. */
function usePersist<V>(next:(cur:State,v:V)=>Snapshot|null){
 const qc=useQueryClient();
 return useMutation({
  mutationFn:async(v:V)=>{const cur=qc.getQueryData<State>(KEY)??loadSnapshot(),s=next(cur,v);if(!s)return;writeSnapshot(s);qc.setQueryData<State>(KEY,{...s,notice:''})},
  onError:e=>qc.setQueryData<State>(KEY,c=>c&&{...c,notice:e.message==='NEWER_VERSION'?'Không lưu được: dữ liệu thuộc phiên bản mới hơn.':'Không lưu được dữ liệu. Hãy thử lại.'}),
 });
}
export const useSaveSettings=()=>usePersist<Settings>((c,s)=>({settings:settingsSchema.parse(s),records:c.records}));
export const useCompleteLevel=()=>usePersist<{id:string;stars:number;time:number}>((c,v)=>{const r=recordResult(ids,c.records,v.id,v.stars,v.time);return r&&{settings:c.settings,records:r}});
export const useResetProgress=()=>usePersist<void>(c=>({settings:c.settings,records:{}}));
