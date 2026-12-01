import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView,StyleSheet,Text,View } from 'react-native';
import { Body,Button,Card,Icon,StarRow,styles } from '@/components/ui';
import { HeroBg } from '@/components/hero-bg';
import { levels } from '@/domain/levels';
import { useT,type Key } from '@/i18n';
import { unlocked,useProgress } from '@/stores/progress';
import { colors,familyIcons,radius,spacing,typography } from '@/theme';
export default function Home(){
 const t=useT(),{records,notice}=useProgress();const next=levels.find(l=>unlocked(l.id,records)&&!records[l.id])??levels[0];
 const done=Object.keys(records).length,stars=Object.values(records).reduce((a,r)=>a+r.stars,0);
 return <View style={styles.screen}>
  {/* hero-bg */}<HeroBg/>
  <SafeAreaView style={{flex:1}}><ScrollView contentContainerStyle={[styles.page,{flexGrow:1,justifyContent:'center',gap:spacing.xl}]}>
   <View style={s.hero}>
    <View style={s.icons}>{(['slide','raft','rail','ice','fall'] as const).map(f=><View key={f} style={s.iconDot}><Icon name={familyIcons[f]} size={22} color={colors.accent}/></View>)}</View>
    <Text style={s.kicker}>ADVENTURE • 2.5D</Text><Text accessibilityRole="header" style={s.title}>{t('app.name').toUpperCase().replace(' ','\n')}</Text>
    <Body>{t('home.tagline')}</Body>
   </View>
   <Card>
    <View style={s.row}><Icon name="trophy" size={24} color={colors.gold}/><Text style={s.cardTitle}>{t('home.journey')}</Text></View>
    <View style={[s.row,{justifyContent:'space-between'}]}><Body>{t('home.progress',{done,total:levels.length})}</Body><StarRow stars={Math.min(3,Math.round(stars/Math.max(1,done)))} size={18}/></View>
    <View accessible accessibilityLabel={t('home.progressA11y',{done,total:levels.length})} style={s.bar}><View style={[s.fill,{width:(done/levels.length*100)+'%' as `${number}%`}]}/></View>
    {notice!==''&&<Body>{t(notice)}</Body>}
   </Card>
   <View style={{gap:spacing.md}}>
    <Button title={t('home.continue',{name:t(`level.${next.id}.name` as Key)})} icon="play" onPress={()=>router.push({pathname:'/ride/[id]',params:{id:next.id}})}/>
    <Button title={t('home.choose')} icon="map" secondary onPress={()=>router.push('/park')}/>
    <Button title={t('nav.settings')} icon="settings" secondary onPress={()=>router.push('/settings')}/>
   </View>
   <Text style={s.foot}>{t('home.foot')}</Text>
  </ScrollView></SafeAreaView>
 </View>
}
const s=StyleSheet.create({
 hero:{gap:spacing.sm},
 icons:{flexDirection:'row',gap:spacing.sm,marginBottom:spacing.sm},
 iconDot:{width:40,height:40,borderRadius:radius.pill,backgroundColor:'#08283BB3',alignItems:'center',justifyContent:'center'},
 kicker:{...typography.label,color:colors.accent,letterSpacing:4},
 title:{...typography.display,fontSize:52,lineHeight:56,color:colors.text},
 row:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
 cardTitle:{...typography.heading,color:colors.text},
 bar:{height:10,borderRadius:5,backgroundColor:colors.bg,overflow:'hidden'},
 fill:{height:10,borderRadius:5,backgroundColor:colors.accent},
 foot:{...typography.caption,color:colors.muted,textAlign:'center'},
});
