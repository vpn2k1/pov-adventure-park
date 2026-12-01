import { router } from 'expo-router';
import { Controller,useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert,ScrollView,StyleSheet,Switch,Text,View } from 'react-native';
import { Body,Button,Card,Heading,Icon,Label,Stepper,styles } from '@/components/ui';
import { defaults,settingsSchema,type Settings } from '@/domain/progress';
import { useProgress,useResetProgress,useSaveSettings } from '@/stores/progress';
import { colors,spacing,typography } from '@/theme';
// Khoảng giá trị phải trùng settingsSchema (domain/progress.ts).
const steppers=[
 {name:'sensitivity',label:'Độ nhạy',min:.7,max:1.4,step:.05,format:(v:number)=>v.toFixed(2)},
 {name:'deadzone',label:'Vùng chết',min:2,max:8,step:.5,format:(v:number)=>v.toFixed(1)+'°'},
 {name:'fullTilt',label:'Góc tối đa',min:20,max:35,step:1,format:(v:number)=>v+'°'},
] as const;
export default function SettingsScreen(){const {settings:current}=useProgress(),save=useSaveSettings(),clear=useResetProgress();
 const {control,handleSubmit,reset,formState:{errors}}=useForm<Settings>({defaultValues:current,resolver:zodResolver(settingsSchema)});
 const err=(name:keyof Settings)=>errors[name]?.message?<Text style={s.error}>{errors[name]?.message}</Text>:null;
 const toggle=(name:'comfort'|'haptics'|'invert',title:string,hint:string)=><Controller key={name} control={control} name={name} render={({field})=><View style={s.toggle}><View style={{flex:1}}><Text style={s.toggleTitle}>{title}</Text><Text style={s.hint}>{hint}</Text></View><Switch accessibilityLabel={title} value={field.value} onValueChange={field.onChange} trackColor={{false:colors.border,true:colors.accent}} thumbColor={colors.text}/></View>}/>;
 return <ScrollView style={styles.screen} contentContainerStyle={styles.page}><Heading>Cài đặt</Heading>
  <Card><View style={s.title}><Icon name="game-controller" size={20} color={colors.accent}/><Label>ĐIỀU KHIỂN</Label></View>
   <Controller control={control} name="controlMode" render={({field})=><View style={{gap:spacing.sm}}><Button title="Nghiêng máy" icon="phone-portrait" secondary={field.value!=='tilt'} onPress={()=>field.onChange('tilt')}/><Button title="Chạm trái / phải" icon="hand-left" secondary={field.value!=='touch'} onPress={()=>field.onChange('touch')}/></View>}/>
   {steppers.map(({name,label,min,max,step,format})=><View key={name}><Controller control={control} name={name} render={({field})=><Stepper label={label} value={field.value} min={min} max={max} step={step} format={format} onChange={field.onChange}/>}/>{err(name)}</View>)}
  </Card>
  <Card><View style={s.title}><Icon name="volume-high" size={20} color={colors.accent}/><Label>ÂM THANH & PHẢN HỒI</Label></View>
   <Controller control={control} name="sfxVolume" render={({field})=><Stepper label="Âm lượng" value={field.value} min={0} max={1} step={.05} format={v=>Math.round(v*100)+'%'} onChange={field.onChange}/>}/>{err('sfxVolume')}
   {toggle('haptics','Rung phản hồi','Rung khi cảnh báo, về đích hoặc thất bại.')}
  </Card>
  <Card><View style={s.title}><Icon name="accessibility" size={20} color={colors.accent}/><Label>THOẢI MÁI</Label></View>
   {toggle('comfort','Giảm chuyển động camera','Giảm hiệu ứng chuyển động; luật chơi không đổi.')}
   {toggle('invert','Đảo hướng nghiêng','Đổi chiều nghiêng nếu cảm giác bị ngược.')}
  </Card>
  {save.isError&&<Text style={s.error}>Không lưu được cài đặt. Hãy thử lại.</Text>}
  <Button title="Lưu cài đặt" icon="checkmark" onPress={handleSubmit(v=>save.mutate(v,{onSuccess:()=>router.back()}))}/>
  <Button title="Hủy" icon="close" secondary onPress={()=>router.back()}/>
  <Button title="Khôi phục mặc định" icon="refresh" secondary onPress={()=>reset(defaults)}/>
  <Body>Khôi phục mặc định chỉ đặt lại biểu mẫu; nhấn "Lưu cài đặt" để áp dụng.</Body>
  <Button title="Xóa tiến trình" icon="trash" variant="danger" onPress={()=>Alert.alert('Xóa toàn bộ kỷ lục?','Không thể hoàn tác.',[{text:'Hủy',style:'cancel'},{text:'Xóa',style:'destructive',onPress:()=>clear.mutate()}])}/>
 </ScrollView>
}
const s=StyleSheet.create({
 title:{flexDirection:'row',alignItems:'center',gap:spacing.sm},
 toggle:{flexDirection:'row',alignItems:'center',gap:spacing.md,minHeight:56},
 toggleTitle:{...typography.body,color:colors.text},
 hint:{...typography.caption,color:colors.muted},
 error:{...typography.caption,color:colors.danger},
});
