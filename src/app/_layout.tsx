import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect,useState } from 'react';
import { ActivityIndicator,View } from 'react-native';
import { useFonts } from 'expo-font';
import { Baloo2_400Regular } from '@expo-google-fonts/baloo-2/400Regular';
import { Baloo2_600SemiBold } from '@expo-google-fonts/baloo-2/600SemiBold';
import { Baloo2_700Bold } from '@expo-google-fonts/baloo-2/700Bold';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/stores/progress';
import { migrateLegacy } from '@/stores/storage';
import { palette } from '@/components/ui';
import { fonts } from '@/theme';
import { useT } from '@/i18n';
import { useStoreUpdate } from '@/hooks/use-store-update';
export default function Layout(){
 const [ready,setReady]=useState(false);
 const [fontsLoaded,fontError]=useFonts({[fonts.regular]:Baloo2_400Regular,[fonts.semi]:Baloo2_600SemiBold,[fonts.bold]:Baloo2_700Bold});
 useEffect(()=>{void migrateLegacy().finally(()=>setReady(true))},[]);
 // Lỗi nạp font không được chặn app: rơi về font hệ thống.
 if(!ready||(!fontsLoaded&&!fontError))return <View style={{flex:1,backgroundColor:palette.bg,justifyContent:'center'}}><ActivityIndicator color={palette.accent}/></View>;
 return <QueryClientProvider client={queryClient}><AppStack/></QueryClientProvider>;
}
// Cần nằm trong QueryClientProvider vì useT đọc cài đặt ngôn ngữ.
function AppStack(){
 const t=useT();
 useStoreUpdate();
 return <><StatusBar style="light"/><Stack screenOptions={{headerStyle:{backgroundColor:palette.bg},headerTintColor:palette.text,headerTitleStyle:{fontFamily:fonts.bold,fontWeight:'700'},contentStyle:{backgroundColor:palette.bg}}}><Stack.Screen name="index" options={{headerShown:false}}/><Stack.Screen name="park" options={{title:t('nav.park')}}/><Stack.Screen name="settings" options={{title:t('nav.settings')}}/><Stack.Screen name="ride/[id]" options={{headerShown:false,gestureEnabled:false,animation:'none'}}/></Stack></>;
}
