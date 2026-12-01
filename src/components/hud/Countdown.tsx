import { useEffect,useRef } from 'react';
import { Animated,StyleSheet,View } from 'react-native';
import { useT } from '@/i18n';
import { colors,typography } from '@/theme';
export function Countdown({value}:{value:number}){
 const t=useT();
 const k=useRef(new Animated.Value(0)).current;
 useEffect(()=>{k.setValue(0);Animated.spring(k,{toValue:1,useNativeDriver:true,friction:5,tension:90}).start()},[value,k]);
 return <View pointerEvents="none" style={s.wrap}><Animated.Text accessibilityLiveRegion="polite" style={[s.text,{opacity:k,transform:[{scale:k.interpolate({inputRange:[0,1],outputRange:[1.9,1]})}]}]}>{value||t('hud.go')}</Animated.Text></View>
}
const s=StyleSheet.create({wrap:{position:'absolute',top:0,bottom:0,left:0,right:0,alignItems:'center',justifyContent:'center'},text:{...typography.huge,color:colors.text,textShadowColor:'#000A',textShadowRadius:12,textShadowOffset:{width:0,height:3}}});
