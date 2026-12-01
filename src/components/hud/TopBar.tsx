import { memo } from 'react';
import { Pressable,StyleSheet,Text,View } from 'react-native';
import { useT } from '@/i18n';
import { Icon } from '@/components/ui';
import { colors,minTouch,radius,spacing,typography } from '@/theme';

function TopBarImpl({top,levelId,name,progress,speedKmh,distanceM,lengthM,onPause}:{top:number;levelId:string;name:string;progress:number;speedKmh:number;distanceM:number;lengthM:number;onPause?:()=>void}){
 const t=useT();
 const pct=`${Math.round(Math.min(1,Math.max(0,progress))*100)}%` as `${number}%`;
 return <View pointerEvents="box-none" style={[s.wrap,{top}]}>
  <View style={s.row}>
   <View style={s.pill}><Text style={s.pillId}>{levelId}</Text><Text numberOfLines={1} style={s.pillName}>{name}</Text></View>
   {onPause&&<Pressable accessibilityRole="button" accessibilityLabel={t('hud.pause')} onPress={onPause} style={({pressed})=>[s.pause,pressed&&{backgroundColor:colors.border}]}><Icon name="pause" size={26}/></Pressable>}
  </View>
  <View pointerEvents="none" style={s.stats}>
   <View style={s.speed}><Text style={s.speedNum}>{speedKmh}</Text><Text style={s.speedUnit}>km/h</Text></View>
   <View style={s.progress}>
    <Text style={s.dist}>{distanceM}/{lengthM} m</Text>
    <View accessible accessibilityLabel={t('hud.progress',{pct})} style={s.barRow}><View style={s.bar}><View style={[s.fill,{width:pct}]}/></View><Icon name="flag" size={18} color={colors.gold}/></View>
   </View>
  </View>
 </View>
}
const s=StyleSheet.create({
 wrap:{position:'absolute',left:spacing.lg,right:spacing.lg,gap:spacing.xs},
 row:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:spacing.sm},
 pill:{flexShrink:1,flexDirection:'row',alignItems:'center',gap:spacing.sm,paddingHorizontal:spacing.md,paddingVertical:spacing.sm,borderRadius:radius.pill,backgroundColor:colors.hudBg},
 pillId:{...typography.label,color:colors.accent},
 pillName:{...typography.label,color:colors.text,flexShrink:1},
 pause:{width:minTouch,height:minTouch,borderRadius:radius.pill,backgroundColor:colors.hudBg,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:colors.border},
 stats:{flexDirection:'row',alignItems:'flex-end',justifyContent:'space-between',gap:spacing.lg,paddingHorizontal:spacing.md,paddingVertical:spacing.sm,borderRadius:radius.lg,backgroundColor:colors.hudBg},
 speed:{flexDirection:'row',alignItems:'flex-end',gap:spacing.xs},
 speedNum:{fontFamily:typography.huge.fontFamily,fontWeight:typography.huge.fontWeight,fontSize:40,lineHeight:44,color:colors.text,minWidth:56},
 speedUnit:{...typography.caption,color:colors.muted,paddingBottom:6},
 progress:{flex:1,gap:2},
 dist:{...typography.caption,color:colors.muted,textAlign:'right'},
 barRow:{flexDirection:'row',alignItems:'center',gap:spacing.xs},
 bar:{flex:1,height:8,borderRadius:4,backgroundColor:'#4A6875',overflow:'hidden'},
 fill:{height:8,borderRadius:4,backgroundColor:colors.accent},
});
export const TopBar=memo(TopBarImpl);
