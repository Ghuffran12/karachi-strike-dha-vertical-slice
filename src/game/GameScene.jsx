import React,{useEffect,useMemo,useRef} from 'react';
import {Canvas,useFrame,useThree} from '@react-three/fiber';
import {Physics,RigidBody, CuboidCollider} from '@react-three/rapier';
import * as THREE from 'three';
import {buildings,zombieStarts,lootSpots} from './worldData';
import {useGame,saveGame} from '../store/gameStore';

const keys={};
export const setGameKey=(code,pressed)=>{keys[code]=pressed;};
function useKeys(){useEffect(()=>{const down=e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();};const up=e=>keys[e.code]=false;window.addEventListener('keydown',down);window.addEventListener('keyup',up);return()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);};},[]);}
function City(){
 return <group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.12,0]} receiveShadow><planeGeometry args={[90,90]}/><meshStandardMaterial color="#20282a" roughness={1}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.09,0]}><planeGeometry args={[9,90]}/><meshStandardMaterial color="#303536"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.08,0]}><planeGeometry args={[90,8]}/><meshStandardMaterial color="#303536"/></mesh>
  {Array.from({length:13},(_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-36+i*6,-.065,0]}><planeGeometry args={[.12,90]}/><meshBasicMaterial color="#b6a66d"/></mesh>)}
  {buildings.map(([x,z,w,d,h],i)=><group key={i} position={[x,h/2-.1,z]}><mesh castShadow receiveShadow><boxGeometry args={[w,h,d]}/><meshStandardMaterial color={i%3===0?'#6a6258':i%3===1?'#77746c':'#555e60'}/></mesh><mesh position={[0,.1,d/2+.012]}><boxGeometry args={[w*.78,h*.72,.04]}/><meshStandardMaterial color="#19262d" emissive="#13232b" emissiveIntensity={.45}/></mesh>{Array.from({length:Math.max(1,Math.floor(h/1.5))},(_,j)=><mesh key={j} position={[0,-h/2+.8+j*1.35,d/2+.04]}><boxGeometry args={[w*.7,.06,.05]}/><meshStandardMaterial color="#b18c58"/></mesh>)}</group>)}
  {Array.from({length:16},(_,i)=><group key={i} position={[-22+(i%8)*6,0,-23+Math.floor(i/8)*46]}><mesh position={[0,2,0]}><cylinderGeometry args={[.07,.09,4,8]}/><meshStandardMaterial color="#303638"/></mesh><mesh position={[0,4,0]}><sphereGeometry args={[.2,8,8]}/><meshStandardMaterial color="#e1b56a" emissive="#ffb34d" emissiveIntensity={1.8}/></mesh></group>)}
 </group>;
}
function Player({playerRef}){
 const group=useRef();const {camera}=useThree();const velocity=useRef(new THREE.Vector3());
 useFrame((_,dt)=>{if(!group.current)return;const p=group.current.position;const move=new THREE.Vector3((keys.KeyD?1:0)-(keys.KeyA?1:0),0,(keys.KeyS?1:0)-(keys.KeyW?1:0));if(move.lengthSq())move.normalize();const speed=keys.ShiftLeft?7:4.2;velocity.current.lerp(move.multiplyScalar(speed),Math.min(1,dt*10));p.x+=velocity.current.x*dt;p.z+=velocity.current.z*dt;p.x=THREE.MathUtils.clamp(p.x,-23,23);p.z=THREE.MathUtils.clamp(p.z,-23,23);
  // Simple building collision keeps the player out of solid blocks.
  for(const [x,z,w,d] of buildings){if(Math.abs(p.x-x)<w/2+.55&&Math.abs(p.z-z)<d/2+.55){if(Math.abs(p.x-x)>Math.abs(p.z-z))p.x=x+Math.sign(p.x-x)*(w/2+.58);else p.z=z+Math.sign(p.z-z)*(d/2+.58);}}
  playerRef.current.copy(p);const target=new THREE.Vector3(p.x+8,7,p.z+10);camera.position.lerp(target,1-Math.exp(-dt*3.5));camera.lookAt(p.x,1,p.z);
  if(keys.Space&&p.y===0)p.y=.0;
 });
 return <group ref={group} position={[0,0,17]}><mesh castShadow position={[0,1,0]}><capsuleGeometry args={[.38,.85,4,8]}/><meshStandardMaterial color="#293c43"/></mesh><mesh castShadow position={[0,1.85,0]}><sphereGeometry args={[.25,16,16]}/><meshStandardMaterial color="#b58c6c"/></mesh><mesh position={[0,1.35,-.22]}><boxGeometry args={[.55,.12,.6]}/><meshStandardMaterial color="#182329"/></mesh><pointLight position={[0,2,0]} intensity={.25} distance={3}/></group>;
}
function Zombie({start,index,playerRef,register}){
 const ref=useRef();const hp=useRef(index===6?180: index%3===1?55:80);const state=useRef('dormant');const lastAttack=useRef(0);const dead=useRef(false);
 useEffect(()=>{register(index,{ref,hp,dead,state});},[]);
 useFrame((_,dt)=>{if(!ref.current||dead.current)return;const p=ref.current.position;const player=playerRef.current;const dist=p.distanceTo(player);if(state.current==='dormant'&&dist<9)state.current='awakening';if(state.current==='awakening'&&dist<13)state.current='pursuing';if(state.current==='pursuing'||state.current==='attacking'){if(dist>1.25){const dir=new THREE.Vector3(player.x-p.x,0,player.z-p.z).normalize();p.addScaledVector(dir,dt*(index%3===1?3.4:index===6?1.5:2.1));ref.current.rotation.y=Math.atan2(dir.x,dir.z);state.current='pursuing';}else{state.current='attacking';if(Date.now()-lastAttack.current>1250){lastAttack.current=Date.now();useGame.getState().damage(index===6?18:9);useGame.getState().notify('INFECTED ATTACK — KEEP MOVING');}}}}
 );
 const color=index===6?'#655b4f':index%3===1?'#7c8d64':'#8d7964';
 return <group ref={ref} position={[start[0],0,start[1]]}><mesh castShadow position={[0,.9,0]}><capsuleGeometry args={[.38,.8,4,8]}/><meshStandardMaterial color={color}/></mesh><mesh castShadow position={[0,1.62,0]}><sphereGeometry args={[.25,12,12]}/><meshStandardMaterial color="#9a8b78"/></mesh><mesh position={[0,1.66,.22]}><sphereGeometry args={[.055,8,8]}/><meshBasicMaterial color="#e15c45"/></mesh></group>;
}
function Loot({spot,playerRef,used,setUsed}){const ref=useRef();const [x,y,z]=spot.pos;useFrame(()=>{if(ref.current&&!used)ref.current.rotation.y+=.012;});if(used)return null;return <group ref={ref} position={[x,y,z]}><mesh castShadow><boxGeometry args={[.55,.42,.55]}/><meshStandardMaterial color={spot.kind==='radio'?'#d2a44f':spot.kind==='medkit'?'#b84949':spot.kind==='armour'?'#4e8da2':'#c18c45'} emissive="#4b3215" emissiveIntensity={.25}/></mesh><mesh position={[0,.27,0]}><sphereGeometry args={[.06,8,8]}/><meshBasicMaterial color="#fff1b8"/></mesh></group>;}
function GameLogic({playerRef,zombies,lootUsed,setLootUsed}){
 const {camera}=useThree();const lastShot=useRef(0);
 useEffect(()=>{const onKey=e=>{const s=useGame.getState();if(e.code==='KeyR')s.reload();if(e.code==='KeyH')s.heal();if(e.code==='KeyI')s.set({inventoryOpen:!s.inventoryOpen});if(e.code==='KeyE'){const p=playerRef.current;let nearest=null,dist=2.3;lootSpots.forEach(l=>{if(lootUsed[l.id])return;const d=p.distanceTo(new THREE.Vector3(...l.pos));if(d<dist){nearest=l;dist=d;}});if(nearest){useGame.getState().pickup(nearest.kind);setLootUsed(v=>({...v,[nearest.id]:true}));useGame.getState().notify(nearest.kind==='radio'?'EMERGENCY RADIO RECOVERED':`${nearest.label} COLLECTED`);saveGame();return;}if(s.objective===1){s.nextObjective();saveGame();return;}if(s.objective===2){s.nextObjective();saveGame();}}};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey);},[lootUsed]);
 useEffect(()=>{const shoot=e=>{if(e.button!==0||e.target?.closest?.('button')||!useGame.getState().started||useGame.getState().paused)return;if(Date.now()-lastShot.current<180)return;lastShot.current=Date.now();if(!useGame.getState().shoot())return;const origin=camera.position.clone();const dir=new THREE.Vector3();camera.getWorldDirection(dir);let hit=null,hitDist=24;zombies.current.forEach(z=>{if(!z||z.dead.current)return;const pos=z.ref.current?.position;if(!pos)return;const to=pos.clone().add(new THREE.Vector3(0,1,0)).sub(origin);const along=to.dot(dir);if(along<0||along>24)return;const closest=origin.clone().addScaledVector(dir,along);if(closest.distanceTo(pos.clone().add(new THREE.Vector3(0,1,0)))<.9&&along<hitDist){hit=z;hitDist=along;}});if(hit){hit.hp.current-=34;useGame.getState().notify('HIT CONFIRMED');if(hit.hp.current<=0){hit.dead.current=true;hit.ref.current.visible=false;useGame.getState().addKill();useGame.getState().notify('INFECTED ELIMINATED +100');}}};window.addEventListener('mousedown',shoot);return()=>window.removeEventListener('mousedown',shoot);},[]);
 useFrame(()=>{const p=playerRef.current;const s=useGame.getState();if(s.objective===0&&p.distanceTo(new THREE.Vector3(-1,0,-8))<2.4)s.notify('RADIO TRANSMITTER NEARBY — PRESS E');if(s.objective===1&&p.distanceTo(new THREE.Vector3(0,0,0))<2.5)s.notify('SURVIVORS WAITING — PRESS E');if(s.objective===2&&p.distanceTo(new THREE.Vector3(0,0,17))<3)s.notify('EVACUATION CHECKPOINT — PRESS E');});
 return null;
}
function SceneContent(){useKeys();const playerRef=useRef(new THREE.Vector3(0,0,17));const zombies=useRef([]);const [lootUsed,setLootUsed]=React.useState({});const register=(i,z)=>zombies.current[i]=z;
 return <><color attach="background" args={['#090f16']}/><fog attach="fog" args={['#101922',18,58]}/><ambientLight intensity={.72}/><directionalLight position={[-8,16,7]} intensity={1.25} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024}/><City/><Physics gravity={[0,-9.81,0]}><RigidBody type="fixed" colliders={false}><CuboidCollider args={[45,.1,45]} position={[0,-.25,0]}/></RigidBody></Physics><Player playerRef={playerRef}/>{zombieStarts.map((s,i)=><Zombie key={i} start={s} index={i} playerRef={playerRef} register={register}/>)}{lootSpots.map(l=><Loot key={l.id} spot={l} playerRef={playerRef} used={!!lootUsed[l.id]} setUsed={setLootUsed}/>)}<GameLogic playerRef={playerRef} zombies={zombies} lootUsed={lootUsed} setLootUsed={setLootUsed}/></>;
}
export default function GameScene(){return <Canvas shadows camera={{position:[0,7,27],fov:62}} gl={{antialias:true}}><SceneContent/></Canvas>;}
