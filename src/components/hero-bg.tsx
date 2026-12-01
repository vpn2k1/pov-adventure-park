import { Component,type ReactNode } from 'react';
import { StyleSheet,View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { levels } from '@/domain/levels';
import { RideScene } from '@/components/ride-scene';
class Quiet extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?null:this.props.children}
}
/** Nền Home: cảnh level đầu chạy attract (không input). Gradient luôn nằm dưới làm fallback khi GL lỗi; chỉ dựng cảnh khi màn đang focus để không giữ 2 GL context cùng lúc với màn ride. */
export function HeroBg(){
 const focused=useIsFocused();
 return <>
  <LinearGradient pointerEvents="none" colors={['#0F6FA8','#0B3A57','#071E2C']} locations={[0,.5,1]} style={StyleSheet.absoluteFill}/>
  {focused&&<View pointerEvents="none" style={StyleSheet.absoluteFill}><Quiet><RideScene level={levels[0]} attract/></Quiet></View>}
  <LinearGradient pointerEvents="none" colors={['#071E2C66','#071E2CB3','#071E2CE6']} locations={[0,.55,1]} style={StyleSheet.absoluteFill}/>
 </>
}
