import { router } from 'expo-router';import { View } from 'react-native';import { Action,Heading,styles } from '@/components/ui';
import { useT } from '@/i18n';
export default function NotFound(){const t=useT();return <View style={[styles.screen,styles.page]}><Heading>{t('notfound.title')}</Heading><Action title={t('notfound.back')} onPress={()=>router.replace('/')}/></View>}
