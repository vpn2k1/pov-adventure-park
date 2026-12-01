import { Image,StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { heroArt } from '@/theme';
/** Nền Home: ảnh POV render từ Blender (tools/blender/art.py) + lớp tối để chữ đọc rõ; gradient nằm dưới làm nền chờ tải ảnh. */
export function HeroBg(){
 return <>
  <LinearGradient pointerEvents="none" colors={['#0F6FA8','#0B3A57','#071E2C']} locations={[0,.5,1]} style={StyleSheet.absoluteFill}/>
  <Image pointerEvents="none" source={heroArt} resizeMode="cover" style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors/>
  <LinearGradient pointerEvents="none" colors={['#071E2CA6','#071E2C8C','#071E2C66','#071E2CD9']} locations={[0,.4,.65,1]} style={StyleSheet.absoluteFill}/>
 </>
}
