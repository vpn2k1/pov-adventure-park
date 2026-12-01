import { Redirect,useLocalSearchParams } from 'expo-router';
import { findLevel } from '@/domain/levels';
import { unlocked,useProgress } from '@/stores/progress';
import { RideScreen } from '@/screens/ride';
export default function RideRoute(){const {id}=useLocalSearchParams<{id:string}>();const {records}=useProgress();const l=typeof id==='string'?findLevel(id):undefined;if(!l||!unlocked(l.id,records))return <Redirect href="/park"/>;return <RideScreen key={l.id} level={l}/>;}
