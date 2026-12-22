import { create } from 'zustand';

const initial = { health:100, armour:40, ammo:12, reserve:60, medkits:2, score:0, kills:0, objective:0, paused:false, started:false, gameOver:false, won:false, message:'Find the emergency radio transmitter.', messageUntil:0, inventoryOpen:false, wave:1 };
export const useGame = create((set,get)=>({
  ...initial,
  set:(patch)=>set(patch),
  notify:(message)=>set({message,messageUntil:Date.now()+2600}),
  damage:(amount)=>{ const s=get(); if(s.gameOver||s.paused)return; const absorbed=Math.min(s.armour,amount*.65); const health=Math.max(0,s.health-(amount-absorbed)); set({armour:Math.max(0,s.armour-absorbed),health,gameOver:health<=0}); },
  heal:()=>{const s=get();if(s.medkits>0&&s.health<100)set({health:Math.min(100,s.health+45),medkits:s.medkits-1});},
  reload:()=>{const s=get();if(s.ammo===12||s.reserve<=0)return;const n=Math.min(12-s.ammo,s.reserve);set({ammo:s.ammo+n,reserve:s.reserve-n});},
  shoot:()=>{const s=get();if(s.ammo<=0){get().notify('OUT OF AMMUNITION — PRESS R TO RELOAD');return false;}set({ammo:s.ammo-1});return true;},
  addKill:()=>set(s=>({kills:s.kills+1,score:s.score+100})),
  pickup:(kind)=>{const s=get();if(kind==='ammo')set({reserve:s.reserve+18});if(kind==='medkit')set({medkits:s.medkits+1});if(kind==='armour')set({armour:Math.min(100,s.armour+35)});if(kind==='radio')set({objective:Math.max(1,s.objective),score:s.score+250});},
  nextObjective:()=>{const s=get();const n=Math.min(3,s.objective+1);set({objective:n,score:s.score+300});if(n===3){set({won:true});get().notify('EVACUATION CHECKPOINT REACHED — CHAPTER COMPLETE');}else get().notify(['','RADIO TRANSMITTER RESTORED','SURVIVORS LOCATED'][n]);},
  reset:()=>set({...initial,started:true})
}));
export function loadSave(){try{const x=JSON.parse(localStorage.getItem('ks-save')||'null');if(x)return {objective:x.objective||0,score:x.score||0,kills:x.kills||0};}catch{}return {};}
export function saveGame(){const s=useGame.getState();localStorage.setItem('ks-save',JSON.stringify({objective:s.objective,score:s.score,kills:s.kills}));}
