import { useCallback,useEffect,useRef,useState } from 'react';
import { AppState,BackHandler,ScrollView,StyleSheet,Text,View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { useAudioPlayer } from 'expo-audio';
import { initialState,score,sample,type Level,type RideEvent,type Reason } from '../../reference-engine/src/engine';
import { nextLevel } from '@/domain/levels';
import { useT,type Key } from '@/i18n';
import { newSession } from '@/domain/session';
import { useProgress,useCompleteLevel,unlocked } from '@/stores/progress';
import { useMotionInput } from '@/hooks/use-motion-input';
import { RideScene } from '@/components/ride-scene';
import { RideBoundary } from '@/components/ride-boundary';
import { Body,Button,Card,Heading,Icon,Label } from '@/components/ui';
import { BalanceMeter,Countdown,Hint,Result,TouchPad,TopBar,Vignette } from '@/components/hud';
import { colors,spacing,typography } from '@/theme';
type Phase='prepare'|'countdown'|'ride'|'pause'|'impact'|'result';
export function RideScreen({level}:{level:Level}){
 useKeepAwake();const t=useT(),nm=(id:string)=>t(`level.${id}.name` as Key);
 const {settings,records,notice:saveNotice}=useProgress(),{mutate:complete}=useCompleteLevel();
 const [mode,setMode]=useState(settings.controlMode),[active,setActive]=useState(AppState.currentState==='active');
 const [phase,setPhase]=useState<Phase>('prepare'),[count,setCount]=useState(3),[hud,setHud]=useState(()=>initialState(level));
 const [notice,setNotice]=useState<Key|''>(''),[attempt,setAttempt]=useState(0);
 const session=useRef(newSession(level));const terminal=useRef(false);const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const motion=useMotionInput({...settings,controlMode:mode},active&&phase!=='result');
 const latest=useRef(motion);latest.current=motion;const insets=useSafeAreaInsets();
 const cue=useAudioPlayer(require('../../assets/prototype/cue.wav'));
 const impact=useAudioPlayer(require('../../assets/prototype/impact.wav'));
 const win=useAudioPlayer(require('../../assets/prototype/finish.wav'));
 const playCue=useCallback((player:typeof cue)=>{if(settings.sfxVolume>0){try{player.volume=settings.sfxVolume;void player.seekTo(0).then(()=>player.play()).catch(()=>{})}catch{}}},[settings.sfxVolume]);
 const read=useCallback((dt:number)=>latest.current.read(dt),[]);
 const pause=useCallback((message:Key='ride.paused')=>{
  if(terminal.current)return;session.current.paused=true;session.current.acc=0;latest.current.touch.current=0;latest.current.reset();setNotice(message);setPhase('pause');
 },[]);
 useEffect(()=>{const sub=AppState.addEventListener('change',s=>{setActive(s==='active');if(s!=='active')pause('ride.backgrounded');});return()=>sub.remove()},[pause]);
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(phase==='result'||phase==='prepare'){router.back();return true}pause();return true});return()=>sub.remove()},[phase,pause]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current)},[]);
 useEffect(()=>{if(phase!=='countdown')return;if(!active){pause();return}if(count===0){session.current.paused=false;setPhase('ride');return}
  const t=setTimeout(()=>setCount(c=>c-1),1000);return()=>clearTimeout(t);
 },[phase,count,active,pause]);
 const retry=()=>{if(timer.current)clearTimeout(timer.current);session.current=newSession(level);terminal.current=false;latest.current.reset();latest.current.touch.current=0;setHud(initialState(level));setAttempt(a=>a+1);setNotice('');setPhase('prepare')};
 const start=()=>{if(!active)return;if(mode==='tilt'&&(!motion.calibrated||motion.read(.02)===null)){setNotice('ride.needCalibrate');return}session.current.paused=true;setCount(3);setNotice('');setPhase('countdown')};
 const onEvents=useCallback((events:RideEvent[])=>{
  for(const e of events){
   if(e.type==='WARNING_ENTER'){if(settings.haptics)void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(()=>{});playCue(cue)}
   if(e.type==='FAIL'||e.type==='FINISH'){
    if(terminal.current)return;terminal.current=true;
    const a=session.current.state;latest.current.touch.current=0;
    if(e.type==='FINISH'){complete({id:level.id,stars:score(a).stars,time:a.elapsed});playCue(win)}
    else playCue(impact);
    if(settings.haptics)void Haptics.notificationAsync(e.type==='FINISH'?Haptics.NotificationFeedbackType.Success:Haptics.NotificationFeedbackType.Error).catch(()=>{});
    setHud({...a,routes:[...a.routes]});setPhase('impact');timer.current=setTimeout(()=>setPhase('result'),settings.comfort?220:600);
   }
  }
 },[level.id,complete,settings.haptics,settings.comfort,cue,win,impact,playCue]);
 const onLost=useCallback(()=>pause('ride.sensorLost'),[pause]);
 const leave=()=>router.replace('/park');
 const next=nextLevel(level.id),result=score(hud),p=sample(level,hud.s);
 const nextEvent=level.events[hud.eventCursor];const near=nextEvent&&nextEvent.atM-hud.s<Math.max(12,hud.v*3);
 const corrective=level.family==='rail'||level.family==='fall'?hud.balance:hud.x;
 const hint=t(hud.warning?(corrective>0?'hud.hint.recoverLeft':'hud.hint.recoverRight'):near?(nextEvent.kind==='gate'?(nextEvent.zones.length>1?'hud.hint.gateEither':nextEvent.zones[0].route==='left'?'hud.hint.gateLeft':'hud.hint.gateRight'):nextEvent.kind==='rock'?(nextEvent.minX<0?'hud.hint.rockLeft':'hud.hint.rockRight'):'hud.hint.brake'):Math.abs(p.curvature)>.01?(p.curvature>0?'hud.hint.curveRight':'hud.hint.curveLeft'):'hud.hint.steady');
 const chooseTouch=()=>{latest.current.reset();setMode('touch');setNotice('')};
 const prepare=phase==='prepare'||phase==='pause';
 const q=(v:number)=>Math.round(v*50)/50,meter=q(level.family==='rail'||level.family==='fall'?hud.balance/level.params.balanceLimit:hud.x/level.params.halfWidth),risk=q(hud.risk);
 const tiltStatus=t(motion.status==='unavailable'?'ride.tilt.unavailable':motion.status==='flat'?'ride.tilt.flat':motion.calibrated?'ride.tilt.calibrated':motion.stable?'ride.tilt.stable':'ride.tilt.hold');
 const playing=phase==='ride'||phase==='countdown';
 const onPause=useCallback(()=>pause(),[pause]),touchIn=useCallback((dir:-1|1)=>{latest.current.touch.current=dir},[]),touchOut=useCallback((dir:-1|1)=>{if(latest.current.touch.current===dir)latest.current.touch.current=0},[]);
 return <View style={s.root}>
  <RideBoundary key={attempt} onExit={leave}><RideScene level={level} session={session} read={read} comfort={settings.comfort} onHud={setHud} onEvents={onEvents} onLost={onLost}/></RideBoundary>
  {phase==='ride'&&hud.warning&&<Vignette/>}
  <TopBar top={insets.top+10} levelId={level.id} name={nm(level.id)} progress={hud.s/level.lengthM} speedKmh={Math.round(hud.v*3.6)} distanceM={Math.floor(hud.s)} lengthM={level.lengthM} onPause={playing?onPause:undefined}/>
  {playing&&<View pointerEvents="none" style={[s.hint,{bottom:insets.bottom+(mode==='touch'?116:30)}]}><Hint text={hint} warning={hud.warning}/><BalanceMeter value={meter} risk={risk} warning={hud.warning}/></View>}
  {phase==='ride'&&mode==='touch'&&<TouchPad bottom={insets.bottom+18} onPressIn={touchIn} onPressOut={touchOut}/>}
  {phase==='countdown'&&<Countdown value={count}/>}
  {prepare&&<View style={s.overlay}><ScrollView contentContainerStyle={s.overlayScroll}><Card style={{gap:spacing.md}}><Label>{level.id} · {t(phase==='pause'?'ride.labelPaused':'ride.labelReady')}</Label><Heading>{nm(level.id)}</Heading><Body>{t(`level.${level.id}.desc` as Key)}</Body>{notice!==''&&<View style={s.noticeRow}><Icon name="information-circle" size={20} color={colors.warn}/><Text style={s.notice}>{t(notice)}</Text></View>}
   {mode==='tilt'?<><View style={s.noticeRow}><Icon name={motion.calibrated?'checkmark-circle':'phone-portrait'} size={22} color={motion.calibrated?colors.green:colors.accent}/><Text style={s.status}>{tiltStatus}</Text></View><Button title={t(motion.calibrated?'ride.recalibrate':'ride.calibrate')} icon="locate" disabled={!motion.stable} onPress={()=>{if(!motion.calibrate())setNotice('ride.calibrateRetry');else setNotice('ride.calibrateOk')}}/><Button title={t('ride.useTouch')} icon="hand-left" secondary onPress={chooseTouch}/></>:<View style={s.noticeRow}><Icon name="hand-left" size={22} color={colors.accent}/><Text style={s.status}>{t('ride.touchHelp')}</Text></View>}
   <Button title={t(phase==='pause'?'ride.resume':'ride.start')} icon="play" disabled={!active||(mode==='tilt'&&!motion.calibrated)} onPress={start}/>{phase==='pause'&&<Button title={t('ride.restart')} icon="refresh" secondary onPress={retry}/>}<Button title={t('ride.toPark')} icon="home" secondary onPress={leave}/>
  </Card></ScrollView></View>}
  {phase==='impact'&&<View pointerEvents="none" style={[s.impact,{backgroundColor:hud.status==='failed'?'#6B25288C':'#14563A66'}]}><Text style={s.impactText}>{t(hud.status==='failed'?'ride.failed':'ride.finished')}</Text></View>}
  {phase==='result'&&<Result finished={hud.status==='finished'} stars={result.stars} time={hud.elapsed} peakKmh={Math.round(hud.peakSpeed*3.6)} balance={result.balanceScore} reason={t(`ride.reason.${hud.reason??'EJECT_SLIDE'}` as const)} routes={hud.routes.map(r=>t(r==='left'?'ride.route.left':'ride.route.right')).join(' → ')} saveNotice={saveNotice?t(saveNotice as Key):''} comfort={settings.comfort} nextTitle={next?t('ride.next',{name:nm(next.id)}):undefined} onRetry={retry} onNext={hud.status==='finished'&&next&&unlocked(next.id,records)?()=>router.replace({pathname:'/ride/[id]',params:{id:next.id}}):undefined} onLeave={leave}/>}
 </View>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.bg},
 hint:{position:'absolute',left:spacing.lg,right:spacing.lg,gap:spacing.sm},
 overlay:{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:colors.scrim},
 overlayScroll:{flexGrow:1,justifyContent:'center',padding:spacing.xl},
 noticeRow:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
 notice:{...typography.body,color:colors.warn,flex:1},
 status:{...typography.body,color:colors.text,flex:1},
 impact:{position:'absolute',top:0,bottom:0,left:0,right:0,alignItems:'center',justifyContent:'center'},
 impactText:{...typography.display,color:colors.text,textAlign:'center'},
});
