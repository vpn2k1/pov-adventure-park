import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
/** Slot nền Home (prop-less). Placeholder: gradient tĩnh; sẽ thay bằng cảnh attract-mode (bọc RideBoundary, fallback gradient này). */
export function HeroBg(){
 return <LinearGradient pointerEvents="none" colors={['#0F6FA8','#0B3A57','#071E2C']} locations={[0,.5,1]} style={StyleSheet.absoluteFill}/>
}
