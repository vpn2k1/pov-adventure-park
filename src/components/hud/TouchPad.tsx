import { memo } from 'react';
import { useState } from 'react';
import { Pressable,StyleSheet,View } from 'react-native';
import { useT } from '@/i18n';
import { Icon } from '@/components/ui';
import { colors,radius,spacing } from '@/theme';
function TouchPadImpl({bottom,onPressIn,onPressOut}:{bottom:number;onPressIn:(dir:-1|1)=>void;onPressOut:(dir:-1|1)=>void}){
 const t=useT();
 const [down,setDown]=useState<0|-1|1>(0); // chỉ đổi khi chạm/thả, không phải 60 Hz
 return <View style={[s.row,{bottom}]}>{([-1,1] as const).map(dir=><Pressable key={dir} accessibilityRole="button" accessibilityLabel={t(dir<0?'hud.tiltLeft':'hud.tiltRight')} onPressIn={()=>{setDown(dir);onPressIn(dir)}} onPressOut={()=>{setDown(d=>d===dir?0:d);onPressOut(dir)}} style={[s.zone,down===dir&&s.zoneOn]}><Icon name={dir<0?'arrow-back':'arrow-forward'} size={44} color={down===dir?colors.onAccent:colors.text}/></Pressable>)}</View>
}
const s=StyleSheet.create({
 row:{position:'absolute',left:spacing.lg,right:spacing.lg,flexDirection:'row',gap:spacing.lg},
 zone:{flex:1,height:80,borderRadius:radius.xl,alignItems:'center',justifyContent:'center',backgroundColor:'#0E3F5599',borderWidth:1.5,borderColor:'#86D6DE99'},
 zoneOn:{backgroundColor:'#40D8E2D9',borderColor:'#FFFFFFCC'},
});
export const TouchPad=memo(TouchPadImpl);
