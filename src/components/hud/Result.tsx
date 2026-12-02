import { useEffect,useMemo,useRef } from 'react';
import { Animated,ScrollView,StyleSheet,Text,View,useWindowDimensions } from 'react-native';
import { useT } from '@/i18n';
import { Button,Card,Icon } from '@/components/ui';
import { colors,radius,spacing,typography,type IconName } from '@/theme';

const CONFETTI=['#FFD05A','#40D8E2','#FF8C85','#7AE5AA','#FFFFFF'];
function Confetti(){
 const {height}=useWindowDimensions();
 // Vị trí/thời lượng xác định theo chỉ số: không dùng Math.random trong render.
 const pieces=useMemo(()=>Array.from({length:16},(_,i)=>({left:`${(i*37)%100}%` as `${number}%`,delay:(i%6)*180,dur:1800+(i%5)*300,color:CONFETTI[i%CONFETTI.length],sway:(i%2?1:-1)*(10+(i%4)*6),v:new Animated.Value(0)})),[]);
 useEffect(()=>{const loops=pieces.map(p=>Animated.loop(Animated.timing(p.v,{toValue:1,duration:p.dur,delay:p.delay,useNativeDriver:true})));loops.forEach(l=>l.start());return()=>loops.forEach(l=>l.stop())},[pieces]);
 return <View pointerEvents="none" style={StyleSheet.absoluteFill}>{pieces.map((p,i)=><Animated.View key={i} style={{position:'absolute',top:-20,left:p.left,width:9,height:14,borderRadius:2,backgroundColor:p.color,opacity:p.v.interpolate({inputRange:[0,.1,.85,1],outputRange:[0,1,1,0]}),transform:[{translateY:p.v.interpolate({inputRange:[0,1],outputRange:[0,height]})},{translateX:p.v.interpolate({inputRange:[0,1],outputRange:[0,p.sway]})},{rotate:p.v.interpolate({inputRange:[0,1],outputRange:['0deg',`${360+i*20}deg`]})}]}}/>)}</View>
}
function Stars({count}:{count:number}){
 const t=useT();
 const vals=useRef([0,1,2].map(()=>new Animated.Value(0))).current;
 useEffect(()=>{Animated.stagger(250,vals.map((v,i)=>Animated.spring(v,{toValue:i<count?1:.6,useNativeDriver:true,friction:4,tension:110}))).start()},[count,vals]);
 return <View accessible accessibilityLabel={t('result.stars',{count})} style={s.stars}>{vals.map((v,i)=><Animated.View key={i} style={{opacity:v.interpolate({inputRange:[0,1],outputRange:[0,1]}),transform:[{scale:v.interpolate({inputRange:[0,1],outputRange:[0,i===1?1.25:1]})},{translateY:i===1?-8:0}]}}><Icon name={i<count?'star':'star-outline'} size={i===1?64:50} color={i<count?colors.gold:colors.border}/></Animated.View>)}</View>
}
function Stat({icon,value,label}:{icon:IconName;value:string;label:string}){
 return <View accessible accessibilityLabel={`${label}: ${value}`} style={s.stat}><Icon name={icon} size={20} color={colors.accent}/><Text style={s.statValue}>{value}</Text><Text style={s.statLabel}>{label}</Text></View>
}
export function Result({finished,stars,time,peakKmh,balance,reason,routes,saveNotice,comfort,nextTitle,onRetry,onNext,onLeave}:{finished:boolean;stars:number;time:number;peakKmh:number;balance:number;reason:string;routes:string;saveNotice:string;comfort:boolean;nextTitle?:string;onRetry:()=>void;onNext?:()=>void;onLeave:()=>void}){
 const t=useT();
 return <View style={s.overlay}>
  {finished&&!comfort&&<Confetti/>}
  <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
   <Card style={s.card}>
    <Text style={[typography.label,{letterSpacing:2,color:finished?colors.green:colors.danger}]}>{t(finished?'result.complete':'result.fail')}</Text>
    {finished?<Stars count={stars}/>:<View style={s.failRow}><Icon name="alert-circle" size={30} color={colors.danger}/><Text style={s.reason}>{reason}</Text></View>}
    <View style={s.grid}><Stat icon="time" value={`${time.toFixed(1)} s`} label={t('result.time')}/><Stat icon="speedometer" value={`${peakKmh} km/h`} label={t('result.peak')}/><Stat icon="pulse" value={`${Math.round(balance)}%`} label={t('result.balance')}/></View>
    {saveNotice!==''&&<Text style={s.note}>{saveNotice}</Text>}
    {routes!==''&&<Text style={s.note}>{t('result.routes',{routes})}</Text>}
    <Button title={t('result.retry')} icon="refresh" onPress={onRetry}/>
    {onNext&&<Button title={nextTitle??t('result.next')} icon="arrow-forward" onPress={onNext}/>}
    <Button title={t('ride.toPark')} icon="home" secondary onPress={onLeave}/>
   </Card>
  </ScrollView>
 </View>
}
const s=StyleSheet.create({
 overlay:{position:'absolute',top:0,bottom:0,left:0,right:0,backgroundColor:colors.scrim},
 scroll:{flexGrow:1,justifyContent:'center',padding:spacing.xl},
 card:{width:'100%',maxWidth:560,alignSelf:'center',gap:spacing.md,alignItems:'stretch',borderRadius:radius.xl,padding:spacing.xl},
 stars:{flexDirection:'row',alignItems:'flex-end',justifyContent:'center',gap:spacing.sm,minHeight:84},
 failRow:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
 reason:{...typography.title,color:colors.text,flex:1},
 grid:{flexDirection:'row',gap:spacing.sm},
 stat:{flex:1,alignItems:'center',gap:2,paddingVertical:spacing.md,borderRadius:radius.md,backgroundColor:colors.bg},
 statValue:{...typography.heading,fontSize:18,color:colors.text},
 statLabel:{...typography.caption,color:colors.muted},
 note:{...typography.caption,color:colors.muted},
});
