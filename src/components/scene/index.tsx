import { memo,useMemo } from 'react';
import { Canvas } from '@react-three/fiber/native';
import { themeFor } from '@/domain/levels';
import { createPath } from '@/domain/path';
import { AttractDriver,Driver } from './Driver';
import { Ground } from './Ground';
import { Pov } from './Pov';
import { Props } from './Props';
import { Sky } from './Sky';
import { Track } from './Track';
import type { SceneProps } from './types';
export type { SceneProps,RideProps,AttractProps } from './types';
export const RideScene=memo(function RideScene(props:SceneProps){
 const {level}=props,path=useMemo(()=>createPath(level),[level]),theme=useMemo(()=>themeFor(level),[level]);
 const session=props.attract?undefined:props.session;
 return <Canvas flat camera={{fov:66,near:.08,far:160}} gl={{antialias:false}} style={{flex:1}}>
  <fog attach="fog" args={[theme.fog,theme.fogNear,theme.fogFar]}/>
  <hemisphereLight args={[theme.skyBottom,theme.ground,1.5]}/><directionalLight position={[8,18,10]} intensity={1.6} color={theme.sun}/>
  <Sky theme={theme}/><Ground level={level} path={path} theme={theme}/><Track level={level} path={path} theme={theme} session={session}/><Props level={level} path={path} theme={theme}/>
  {props.attract?<AttractDriver level={level} path={path}/>:<><Driver {...props} path={path}/><Pov level={level} session={props.session} comfort={props.comfort}/></>}
 </Canvas>
});
