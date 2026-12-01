import { router } from 'expo-router';
import { Controller,useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert,ScrollView,StyleSheet,Switch,Text,View } from 'react-native';
import { Body,Button,Card,Heading,Icon,Label,Stepper,styles } from '@/components/ui';
import { defaults,parseMsg,settingsSchema,type Settings } from '@/domain/progress';
import { LANGS,useT,type Key } from '@/i18n';
import { useProgress,useResetProgress,useSaveSettings } from '@/stores/progress';
import { colors,spacing,typography } from '@/theme';
// Khoảng giá trị phải trùng settingsSchema (domain/progress.ts).
const steppers=[
 {name:'sensitivity',label:'settings.sensitivity',min:.7,max:1.4,step:.05,format:(v:number)=>v.toFixed(2)},
 {name:'deadzone',label:'settings.deadzone',min:2,max:8,step:.5,format:(v:number)=>v.toFixed(1)+'°'},
 {name:'fullTilt',label:'settings.fullTilt',min:20,max:35,step:1,format:(v:number)=>v+'°'},
] as const;
export default function SettingsScreen(){const t=useT(),{settings:current}=useProgress(),save=useSaveSettings(),clear=useResetProgress();
 const {control,handleSubmit,reset,formState:{errors}}=useForm<Settings>({defaultValues:current,resolver:zodResolver(settingsSchema)});
 const err=(name:keyof Settings)=>{const m=errors[name]?.message;if(!m)return null;const {key,params}=parseMsg(m);return <Text style={s.error}>{t(key as Key,params)}</Text>};
 const toggle=(name:'comfort'|'haptics'|'invert',title:string,hint:string)=><Controller key={name} control={control} name={name} render={({field})=><View style={s.toggle}><View style={{flex:1}}><Text style={s.toggleTitle}>{title}</Text><Text style={s.hint}>{hint}</Text></View><Switch accessibilityLabel={title} value={field.value} onValueChange={field.onChange} trackColor={{false:colors.border,true:colors.accent}} thumbColor={colors.text}/></View>}/>;
 return <ScrollView style={styles.screen} contentContainerStyle={styles.page}><Heading>{t('nav.settings')}</Heading>
  <Card><View style={s.title}><Icon name="language" size={20} color={colors.accent}/><Label>{t('settings.sectionLang')}</Label></View>
   <Controller control={control} name="language" render={({field})=><View style={{gap:spacing.sm}}>{([{code:'system',label:t('settings.langSystem')},...LANGS] as const).map(o=><Button key={o.code} title={o.label} icon={field.value===o.code?'checkmark':undefined} secondary={field.value!==o.code} onPress={()=>field.onChange(o.code)}/>)}</View>}/>
  </Card>
  <Card><View style={s.title}><Icon name="game-controller" size={20} color={colors.accent}/><Label>{t('settings.sectionControl')}</Label></View>
   <Controller control={control} name="controlMode" render={({field})=><View style={{gap:spacing.sm}}><Button title={t('settings.tilt')} icon="phone-portrait" secondary={field.value!=='tilt'} onPress={()=>field.onChange('tilt')}/><Button title={t('settings.touch')} icon="hand-left" secondary={field.value!=='touch'} onPress={()=>field.onChange('touch')}/></View>}/>
   {steppers.map(({name,label,min,max,step,format})=><View key={name}><Controller control={control} name={name} render={({field})=><Stepper label={t(label)} value={field.value} min={min} max={max} step={step} format={format} onChange={field.onChange}/>}/>{err(name)}</View>)}
  </Card>
  <Card><View style={s.title}><Icon name="volume-high" size={20} color={colors.accent}/><Label>{t('settings.sectionSound')}</Label></View>
   <Controller control={control} name="sfxVolume" render={({field})=><Stepper label={t('settings.volume')} value={field.value} min={0} max={1} step={.05} format={v=>Math.round(v*100)+'%'} onChange={field.onChange}/>}/>{err('sfxVolume')}
   {toggle('haptics',t('settings.haptics'),t('settings.hapticsHint'))}
  </Card>
  <Card><View style={s.title}><Icon name="accessibility" size={20} color={colors.accent}/><Label>{t('settings.sectionComfort')}</Label></View>
   {toggle('comfort',t('settings.comfort'),t('settings.comfortHint'))}
   {toggle('invert',t('settings.invert'),t('settings.invertHint'))}
  </Card>
  {save.isError&&<Text style={s.error}>{t('settings.saveError')}</Text>}
  <Button title={t('settings.save')} icon="checkmark" onPress={handleSubmit(v=>save.mutate(v,{onSuccess:()=>router.back()}))}/>
  <Button title={t('common.cancel')} icon="close" secondary onPress={()=>router.back()}/>
  <Button title={t('settings.restore')} icon="refresh" secondary onPress={()=>reset(defaults)}/>
  <Body>{t('settings.restoreHint',{save:t('settings.save')})}</Body>
  <Button title={t('settings.reset')} icon="trash" variant="danger" onPress={()=>Alert.alert(t('settings.resetTitle'),t('settings.resetBody'),[{text:t('common.cancel'),style:'cancel'},{text:t('common.delete'),style:'destructive',onPress:()=>clear.mutate()}])}/>
 </ScrollView>
}
const s=StyleSheet.create({
 title:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
 toggle:{flexDirection:'row',alignItems:'center',gap:spacing.md,minHeight:56},
 toggleTitle:{...typography.body,color:colors.text},
 hint:{...typography.caption,color:colors.muted},
 error:{...typography.caption,color:colors.danger},
});
