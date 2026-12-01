import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect,useState } from 'react';
import { ActivityIndicator,View } from 'react-native';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/stores/progress';
import { migrateLegacy } from '@/stores/storage';
import { palette } from '@/components/ui';
export default function Layout(){
 const [ready,setReady]=useState(false);
 useEffect(()=>{void migrateLegacy().finally(()=>setReady(true))},[]);
 if(!ready)return <View style={{flex:1,backgroundColor:palette.bg,justifyContent:'center'}}><ActivityIndicator color={palette.accent}/></View>;
 return <QueryClientProvider client={queryClient}><StatusBar style="light"/><Stack screenOptions={{headerStyle:{backgroundColor:palette.bg},headerTintColor:palette.text,contentStyle:{backgroundColor:palette.bg}}}><Stack.Screen name="index" options={{headerShown:false}}/><Stack.Screen name="park" options={{title:'Công viên'}}/><Stack.Screen name="settings" options={{title:'Cài đặt'}}/><Stack.Screen name="ride/[id]" options={{headerShown:false,gestureEnabled:false,animation:'none'}}/></Stack></QueryClientProvider>;
}
