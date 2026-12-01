import { Component,type ReactNode } from 'react';
import { View } from 'react-native';
import { Body,Button,Heading,styles } from '@/components/ui';
export class RideBoundary extends Component<{children:ReactNode;onExit:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?<View style={[styles.screen,styles.page]}><Heading>Không khởi tạo được đồ họa</Heading><Body>Thiết bị hoặc bản build chưa hỗ trợ GL. Hãy thử dev build và kiểm tra expo-gl.</Body><Button title="Thử lại" icon="refresh" onPress={()=>this.setState({failed:false})}/><Button title="Về công viên" icon="home" secondary onPress={this.props.onExit}/></View>:this.props.children}
}
