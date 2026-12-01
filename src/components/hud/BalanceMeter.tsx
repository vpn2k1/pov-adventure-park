import { memo } from 'react';
import { useEffect,useRef,useState } from 'react';
import { Animated,StyleSheet,View } from 'react-native';
import { useT } from '@/i18n';
import { Icon } from '@/components/ui';
import { colors,radius,spacing } from '@/theme';

const NEEDLE=6,SAFE=0.7; // vùng an toàn = risk < 0.7, trùng ngưỡng WARNING của engine
/** value: -1..1 = x/halfWidth (slide/raft/ice) hoặc balance/balanceLimit (rail/fall). Mũi tên nhấp nháy chỉ hướng sửa (ngược dấu value). */
function BalanceMeterImpl({value,risk,warning}:{value:number;risk:number;warning:boolean}){
 const t=useT();
 const [width,setWidth]=useState(0);
 const x=useRef(new Animated.Value(0)).current,pulse=useRef(new Animated.Value(0)).current;
 const v=Math.max(-1,Math.min(1,Number.isFinite(value)?value:0));
 useEffect(()=>{Animated.timing(x,{toValue:v*(width/2-NEEDLE/2),duration:100,useNativeDriver:true}).start()},[v,width,x]);
 useEffect(()=>{
  if(!warning){pulse.setValue(0);return}
  const loop=Animated.loop(Animated.sequence([Animated.timing(pulse,{toValue:1,duration:260,useNativeDriver:true}),Animated.timing(pulse,{toValue:0,duration:260,useNativeDriver:true})]));
  loop.start();return()=>loop.stop();
 },[warning,pulse]);
 const hot=risk>=SAFE,needle=hot?colors.danger:colors.green;
 const arrow=(dir:-1|1)=>{
  const on=warning&&(dir<0?v>0:v<0);
  return <Animated.View style={{opacity:on?pulse.interpolate({inputRange:[0,1],outputRange:[.55,1]}):.3,transform:[{scale:on?pulse.interpolate({inputRange:[0,1],outputRange:[1,1.35]}):1}]}}><Icon name={dir<0?'arrow-back':'arrow-forward'} size={30} color={on?colors.warn:colors.text}/></Animated.View>
 };
 return <View accessible accessibilityLabel={t(hot?'hud.balanceDanger':'hud.balanceOk')} style={s.row}>
  {arrow(-1)}
  <View style={s.track} onLayout={e=>setWidth(e.nativeEvent.layout.width)}>
   <View style={[s.zone,{left:0,width:`${(1-SAFE)/2*100}%`,backgroundColor:'#FF8C8566'}]}/>
   <View style={[s.zone,{left:`${(1-SAFE)/2*100}%`,width:`${SAFE*100}%`,backgroundColor:'#7AE5AA55'}]}/>
   <View style={[s.zone,{right:0,width:`${(1-SAFE)/2*100}%`,backgroundColor:'#FF8C8566'}]}/>
   <View style={s.center}/>
   <Animated.View style={[s.needle,{backgroundColor:needle,transform:[{translateX:x}]}]}/>
  </View>
  {arrow(1)}
 </View>
}
const s=StyleSheet.create({
 row:{flexDirection:'row',alignItems:'center',gap:spacing.md,paddingHorizontal:spacing.md,paddingVertical:spacing.xs,borderRadius:radius.pill,backgroundColor:colors.hudBg},
 track:{flex:1,height:20,borderRadius:10,backgroundColor:'#08283B',overflow:'hidden',justifyContent:'center'},
 zone:{position:'absolute',top:0,bottom:0},
 center:{position:'absolute',left:'50%',width:1,top:3,bottom:3,backgroundColor:'#FFFFFF55'},
 needle:{position:'absolute',left:'50%',marginLeft:-NEEDLE/2,width:NEEDLE,top:1,bottom:1,borderRadius:NEEDLE/2,borderWidth:1,borderColor:'#FFFFFFCC'},
});
export const BalanceMeter=memo(BalanceMeterImpl);
