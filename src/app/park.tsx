import { router } from 'expo-router';
import { Image,Pressable,ScrollView,StyleSheet,Text,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { levels,familyKeys } from '@/domain/levels';
import { useT,type Key } from '@/i18n';
import { useProgress,unlocked } from '@/stores/progress';
import { Body,Heading,Icon,StarRow,styles } from '@/components/ui';
import { colors,familyIcons,minTouch,radius,shadows,spacing,typography,worldArt,worldGradients,worldKeys,worldOf } from '@/theme';
export default function Park(){const t=useT(),{records}=useProgress(),nm=(id:string)=>t(`level.${id}.name` as Key);
 return <ScrollView style={styles.screen} contentContainerStyle={styles.page}><Heading>{t('park.title',{count:levels.length})}</Heading><Body>{t('park.hint')}</Body>
  <View style={{marginTop:spacing.sm}}>{levels.map((l,i)=>{
   const open=unlocked(l.id,records),rec=records[l.id],world=worldOf(l.id),g=worldGradients[world],last=i===levels.length-1;
   return <View key={l.id} style={s.row}>
    <View style={s.rail}>
     <LinearGradient colors={open?g:['#2B4656','#1D3441']} style={s.node}><Icon name={open?familyIcons[l.family]:'lock-closed'} size={26} color={open?colors.text:colors.muted}/></LinearGradient>
     {!last&&<View style={[s.line,{backgroundColor:rec?g[0]:colors.border}]}/>}
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={open?(rec?t('park.a11yStars',{name:nm(l.id),stars:rec.stars}):t('park.a11yDifficulty',{name:nm(l.id),level:l.difficulty})):t('park.a11yLocked',{name:nm(l.id)})} accessibilityState={{disabled:!open}} disabled={!open} onPress={()=>router.push({pathname:'/ride/[id]',params:{id:l.id}})} style={({pressed})=>[s.cardWrap,pressed&&{opacity:.85}]}>
     <LinearGradient colors={open?g:['#23394A','#1A2D3A']} start={{x:0,y:0}} end={{x:1,y:1}} style={[s.card,shadows.card,!open&&{opacity:.7}]}>
      <View style={s.banner} collapsable={false}><Image source={worldArt[world]} resizeMode="cover" style={s.bannerImg} accessibilityIgnoresInvertColors/><LinearGradient colors={['#00000099','#00000000']} style={s.bannerImg}/><View style={[s.top,s.bannerRow]}><Text style={s.meta}>{String(i+1).padStart(2,'0')} • {t(familyKeys[l.family])}</Text>{rec?<StarRow stars={rec.stars} size={18}/>:<View style={s.dots} accessibilityElementsHidden>{[1,2,3,4,5].map(d=><View key={d} style={[s.dot,d<=l.difficulty&&{backgroundColor:colors.gold}]}/>)}</View>}</View></View><View style={s.body}>
      <Text style={s.name}>{nm(l.id)}</Text>
      <Text style={s.desc}>{t(`level.${l.id}.desc` as Key)}</Text>
      <View style={s.top}><Text style={s.meta}>{rec?t('park.metaBest',{world:t(worldKeys[world]),length:l.lengthM,time:rec.bestTime.toFixed(1)}):t('park.meta',{world:t(worldKeys[world]),length:l.lengthM})}</Text>
       <View style={s.chip}><Icon name={open?'play':'lock-closed'} size={14} color={colors.onAccent}/><Text style={s.chipText}>{open?t('park.play'):t('park.locked')}</Text></View></View></View>
     </LinearGradient>
    </Pressable>
   </View>})}</View>
 </ScrollView>
}
const s=StyleSheet.create({
 row:{flexDirection:'row',gap:spacing.md},
 rail:{alignItems:'center',width:56},
 node:{width:56,height:56,borderRadius:radius.pill,alignItems:'center',justifyContent:'center',borderWidth:3,borderColor:colors.bg},
 line:{flex:1,width:6,borderRadius:3,marginVertical:-2},
 cardWrap:{flex:1,minHeight:minTouch,marginBottom:spacing.lg},
 card:{borderRadius:radius.lg,overflow:'hidden'},
 banner:{height:88,overflow:'hidden'},
 bannerImg:{position:'absolute',top:0,left:0,right:0,height:88},
 bannerRow:{padding:spacing.lg},
 body:{padding:spacing.lg,gap:spacing.xs},
 top:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:spacing.sm},
 meta:{...typography.caption,color:'#FFFFFFE6',flexShrink:1},
 name:{...typography.heading,color:colors.text},
 desc:{...typography.caption,color:'#FFFFFFE6'},
 dots:{flexDirection:'row',gap:3},
 dot:{width:9,height:9,borderRadius:5,backgroundColor:'#FFFFFF44'},
 chip:{flexDirection:'row',alignItems:'center',gap:4,backgroundColor:'#F4FBFFE6',paddingHorizontal:spacing.sm,paddingVertical:4,borderRadius:radius.pill},
 chipText:{...typography.label,fontSize:12,color:colors.onAccent},
});
