import { Component,type ReactNode } from 'react';
import { View } from 'react-native';
import { useT } from '@/i18n';
import { Body,Button,Heading,styles } from '@/components/ui';
// Class component không dùng được hook: phần chữ tách ra function component.
function Failed({onRetry,onExit}:{onRetry:()=>void;onExit:()=>void}){
 const t=useT();
 return <View style={[styles.screen,styles.page]}><Heading>{t('boundary.title')}</Heading><Body>{t('boundary.body')}</Body><Button title={t('boundary.retry')} icon="refresh" onPress={onRetry}/><Button title={t('ride.toPark')} icon="home" secondary onPress={onExit}/></View>
}
export class RideBoundary extends Component<{children:ReactNode;onExit:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<Failed onRetry={()=>this.setState({failed:false})} onExit={this.props.onExit}/>:this.props.children}
}
