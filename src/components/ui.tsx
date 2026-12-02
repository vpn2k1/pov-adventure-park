import { useRef,type ReactNode } from 'react';
import { Animated,Pressable,StyleSheet,Text,View,type StyleProp,type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useT } from '@/i18n';
import { buttonGradients,colors,minTouch,radius,shadows,spacing,typography,type IconName } from '@/theme';

/** Alias giữ tương thích mã cũ; token mới nằm ở '@/theme'. */
export const palette={bg:colors.bg,panel:colors.panel,text:colors.text,muted:colors.muted,accent:colors.accent,warn:colors.warn,danger:colors.danger,green:colors.green};

export function Icon({name,size=22,color=colors.text}:{name:IconName;size?:number;color?:string}){
 return <Ionicons name={name} size={size} color={color} accessibilityElementsHidden importantForAccessibility="no"/>
}

type Variant='primary'|'secondary'|'danger';
export type ButtonProps={title:string;onPress:()=>void;variant?:Variant;secondary?:boolean;disabled?:boolean;icon?:IconName;accessibilityLabel?:string;style?:StyleProp<ViewStyle>};
export function Button({title,onPress,variant,secondary=false,disabled=false,icon,accessibilityLabel,style}:ButtonProps){
 const v:Variant=variant??(secondary?'secondary':'primary');
 const scale=useRef(new Animated.Value(1)).current;
 const to=(value:number)=>Animated.spring(scale,{toValue:value,useNativeDriver:true,speed:40,bounciness:6}).start();
 const fg=v==='secondary'?colors.text:colors.onAccent;
 return <Animated.View style={[{transform:[{scale}]},disabled&&{opacity:.45},style]}>
  <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel??title} accessibilityState={{disabled}} disabled={disabled} onPress={onPress} onPressIn={()=>to(.96)} onPressOut={()=>to(1)}>
   <LinearGradient colors={buttonGradients[v]} start={{x:0,y:0}} end={{x:1,y:1}} style={[s.button,v!=='secondary'&&shadows.button,v==='secondary'&&s.secondaryBorder]}>
    {icon&&<Icon name={icon} size={22} color={fg}/>}
    <Text style={[typography.button,{color:fg}]}>{title}</Text>
   </LinearGradient>
  </Pressable>
 </Animated.View>
}
/** Tên cũ của Button (secondary boolean). */
export const Action=Button;

export function Card({children,style}:{children:ReactNode;style?:StyleProp<ViewStyle>}){return <View style={[s.card,shadows.card,style]}>{children}</View>}
export const Panel=Card;
export function Heading({children}:{children:ReactNode}){return <Text accessibilityRole="header" style={s.heading}>{children}</Text>}
export function Body({children}:{children:ReactNode}){return <Text style={s.body}>{children}</Text>}
export function Label({children,color=colors.accent}:{children:ReactNode;color?:string}){return <Text style={[typography.label,{color,letterSpacing:1.2}]}>{children}</Text>}

export function StarRow({stars,max=3,size=20}:{stars:number;max?:number;size?:number}){
 const t=useT();
 return <View accessible accessibilityLabel={t('a11y.stars',{stars,max})} style={{flexDirection:'row',gap:2}}>
  {Array.from({length:max},(_,i)=><Ionicons key={i} name={i<stars?'star':'star-outline'} size={size} color={i<stars?colors.gold:colors.border}/>)}
 </View>
}

const decimalsOf=(step:number)=>(String(step).split('.')[1]??'').length;
/** Bộ chỉnh −/+; luôn kẹp trong [min,max] và làm tròn theo step nên không thể nhập giá trị sai. */
export function Stepper({label,value,min,max,step,onChange,format=String}:{label:string;value:number;min:number;max:number;step:number;onChange:(v:number)=>void;format?:(v:number)=>string}){
 const t=useT(),d=decimalsOf(step);
 const set=(v:number)=>onChange(Math.min(max,Math.max(min,Number((Math.round(v/step)*step).toFixed(d)))));
 const safe=Number.isFinite(value)?value:min;
 const btn=(sign:-1|1)=>{const off=sign<0?safe<=min:safe>=max;return <Pressable accessibilityRole="button" accessibilityLabel={t(sign<0?'a11y.decrease':'a11y.increase',{label})} accessibilityState={{disabled:off}} disabled={off} onPress={()=>set(safe+sign*step)} style={({pressed})=>[s.stepBtn,off&&{opacity:.4},pressed&&{backgroundColor:colors.border}]}><Icon name={sign<0?'remove':'add'} size={24}/></Pressable>};
 return <View style={s.stepper}>
  <Text style={[typography.body,{color:colors.text,flex:1}]}>{label}</Text>
  {btn(-1)}<Text accessibilityLabel={`${label}: ${format(safe)}`} style={s.stepValue}>{format(safe)}</Text>{btn(1)}
 </View>
}

const s=StyleSheet.create({
 button:{minHeight:minTouch+4,paddingVertical:12,paddingHorizontal:20,borderRadius:radius.lg,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:spacing.sm},
 secondaryBorder:{borderWidth:1,borderColor:colors.border},
 card:{padding:spacing.lg,gap:spacing.sm,backgroundColor:colors.panel,borderRadius:radius.lg},
 heading:{...typography.title,color:colors.text},
 body:{...typography.body,color:colors.muted},
 stepper:{flexDirection:'row',alignItems:'center',gap:spacing.sm,minHeight:minTouch},
 stepBtn:{width:minTouch,height:minTouch,borderRadius:radius.md,backgroundColor:colors.panelHi,alignItems:'center',justifyContent:'center'},
 stepValue:{...typography.heading,color:colors.accent,minWidth:64,textAlign:'center'},
});
export const styles=StyleSheet.create({screen:{flex:1,backgroundColor:colors.bg},// Wide windows (tablet, unfolded foldable, split-screen resize): center a phone-width column; maxWidth reacts to resize without a hook.
 page:{padding:20,gap:16,width:'100%',maxWidth:720,alignSelf:'center'},heading:s.heading,body:s.body,panel:s.card});
