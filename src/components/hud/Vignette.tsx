import { memo } from 'react';
import { useEffect,useRef } from 'react';
import { Animated,StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
const RED='#FF3B3077',CLEAR='#FF3B3000',W=44;
/** Viền đỏ nhấp nháy ở 4 cạnh (không phủ giữa màn hình). Chỉ mount khi đang cảnh báo. */
function VignetteImpl(){
 const o=useRef(new Animated.Value(.35)).current;
 useEffect(()=>{const loop=Animated.loop(Animated.sequence([Animated.timing(o,{toValue:1,duration:320,useNativeDriver:true}),Animated.timing(o,{toValue:.35,duration:320,useNativeDriver:true})]));loop.start();return()=>loop.stop()},[o]);
 const edge=(style:object,start:{x:number;y:number},end:{x:number;y:number})=><LinearGradient colors={[RED,CLEAR]} start={start} end={end} style={[s.edge,style]}/>;
 return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill,{opacity:o}]}>
  {edge({top:0,left:0,right:0,height:W},{x:.5,y:0},{x:.5,y:1})}{edge({bottom:0,left:0,right:0,height:W},{x:.5,y:1},{x:.5,y:0})}
  {edge({top:0,bottom:0,left:0,width:W},{x:0,y:.5},{x:1,y:.5})}{edge({top:0,bottom:0,right:0,width:W},{x:1,y:.5},{x:0,y:.5})}
 </Animated.View>
}
const s=StyleSheet.create({edge:{position:'absolute'}});
export const Vignette=memo(VignetteImpl);
