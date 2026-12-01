import { memo } from 'react';
import { StyleSheet,Text,View } from 'react-native';
import { colors,radius,spacing,typography } from '@/theme';
function HintImpl({text,warning}:{text:string;warning:boolean}){
 return <View style={[s.hint,{backgroundColor:warning?colors.dangerBg:colors.hudBg}]}><Text style={s.text}>{text}</Text></View>
}
const s=StyleSheet.create({hint:{alignSelf:'center',paddingHorizontal:spacing.lg,paddingVertical:spacing.xs+2,borderRadius:radius.pill},text:{...typography.label,fontSize:15,color:colors.text}});
export const Hint=memo(HintImpl);
