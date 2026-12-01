import type { MutableRefObject } from 'react';
import type { Level,State,RideEvent } from '../../../reference-engine/src/engine';
import type { Session } from '@/domain/session';
export type RideProps={level:Level;session:MutableRefObject<Session>;read:(dt:number)=>number|null;comfort:boolean;onHud:(state:State)=>void;onEvents:(events:RideEvent[])=>void;onLost:()=>void;attract?:false};
/** Nền Home: không session/engine/callback; camera tự lướt dọc path. */
export type AttractProps={level:Level;attract:true};
export type SceneProps=RideProps|AttractProps;
