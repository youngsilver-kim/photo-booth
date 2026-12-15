import {slot,guest,connected,send,offset} from './link.js'

export const poses=['hug','kiss','linkArms','holdHands','highFive','lean','jump','smack']
export const clock=()=>Date.now()+(guest?offset:0)
export const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
// Only the host draws a pose. Each set of four includes every variation.
export const kisses=['cheek','lips','forehead','double']
let bag=[],previous=''
function chooseKiss(at){
 if(!bag.length)bag=kisses.slice()
 const choices=bag.filter(k=>k!==previous)
 const variant=choices[Math.floor(Math.random()*choices.length)]
 bag.splice(bag.indexOf(variant),1)
 previous=variant
 const recipient=Math.random()<.5?0:1
 return {kind:'kiss',variant,recipient,at:at+(connected?240:0)}
}
const limit=1.58
const initial=x=>({x,y:0,owner:-1,motion:'idle',at:0})
let actors=[initial(-1.54),initial(1.54)],pair=null
let prediction=null,seq=0,ack=0
const coord=v=>Number.isFinite(v)&&Math.abs(v)<=limit
const validId=i=>i===0||i===1
const validActor=a=>a&&coord(a.x)&&coord(a.y)&&a.y>=0&&
 Number.isFinite(a.at)&&[-1,0,1].includes(a.owner)&&
 ['idle','look','wave','hop','lift','fall','land'].includes(a.motion)
export function snapshot(){
 if(!guest)send({lobby:{actors,pair,ack}})
}
export function disconnect(){
 prediction=null;ack=0
 for(const a of actors)if(a.owner!==-1)Object.assign(a,{owner:-1,motion:'fall',at:clock()})
}
export function view(){
 if(!prediction)return {actors,pair}
 const copy=actors.slice()
 copy[prediction.i]=prediction
 return {actors:copy,pair:null}
}
export function receiveLobby(d){
 if(!guest){
  if(d.gesture){
   apply(d.gesture,1)
   if(Number.isSafeInteger(d.gesture.seq))ack=d.gesture.seq
   snapshot()
  }
  return
 }
 const v=d.lobby
 if(!v||!Array.isArray(v.actors)||v.actors.length!==2||!v.actors.every(validActor))return
 if(v.pair&&(!poses.includes(v.pair.kind)||!Number.isFinite(v.pair.at)))return
 if(v.pair?.kind==='smack'&&!validId(v.pair.recipient))return
 if(v.pair?.kind==='kiss'&&(!kisses.includes(v.pair.variant)||!validId(v.pair.recipient)))return
 actors=v.actors;pair=v.pair
 if(prediction&&(v.ack>=prediction.seq||actors[prediction.i].owner===0))prediction=null
}
// The host arbitrates one grab per character. Send only positions in scene units,
// never pixels, so a phone and a laptop agree on the outcome of a drop.
function apply(g,who){
 const {type,i,x,y}=g,at=clock()
 if(type==='pose'){
  if(!pair||!poses.includes(g.kind))return
  if(g.kind==='kiss')pair=chooseKiss(at)
  else if(g.kind==='smack')pair={kind:'smack',recipient:1-who,at:at+(connected?240:0)}
  else pair={kind:g.kind,at}
  return
 }
 if(!validId(i))return
 const a=actors[i],b=actors[1-i]
 if(a.owner!==-1&&a.owner!==who)return
 if(type==='look'&&a.owner===-1){
  if(pair){
   const dir=a.x<b.x?-1:1,mid=clamp((a.x+b.x)/2,-.72,.72)
   a.x=mid+dir*.84
   b.x=mid-dir*.84
   b.motion='idle';b.y=0
  }
  pair=null
  const next={look:'wave',wave:'hop',hop:'wave'}
  const motion=at-a.at<2100&&next[a.motion]||'look'
  Object.assign(a,{motion,at,y:0})
  return
 }
 if(!coord(x)||!coord(y)||y<0)return
 if(type==='grab'&&a.owner===-1){
  if(actors.some(p=>p.owner===who))return
  pair=null
  Object.assign(a,{x,y,motion:'lift',owner:who,at})
 }else if(a.owner===who&&type==='move'){
  Object.assign(a,{x,y})
 }else if(a.owner===who&&type==='drop'){
  Object.assign(a,{x,y,motion:'fall',owner:-1,at})
  if(b.owner===-1&&Math.abs(b.x-x)<=1.14){
   const sign=x===b.x?(i?1:-1):Math.sign(x-b.x)
   const mid=clamp((x+b.x)/2,-.85,.85)
   Object.assign(a,{x:mid+sign*.49,motion:'land'})
   Object.assign(b,{x:mid-sign*.49,y:0,motion:'idle',at})
   pair={kind:'hug',at:at+240}
  }
 }
}
export function gesture(type,details){
 const g={type,...details,seq:++seq}
 if(!guest){
  apply(g,slot)
  snapshot()
 }else if(connected){
  // Keep the grabbed character under the finger during a long round trip.
  if(type==='grab'||type==='move'||type==='drop'){
   prediction={...g,motion:'lift',owner:slot,at:prediction?.at??clock()}
  }else prediction=null
  send({gesture:g})
 }
}

export function controls(canvas,hit,project,canPlay){
 const scene=canvas.parentElement
 let active=null
 function target(e){
  return canPlay()&&(!guest||connected)?hit(e.clientX,e.clientY):-1
 }
 function held(i){
  const owner=view().actors[i].owner
  return owner!==-1&&owner!==slot
 }
 function move(e){
  if(!active){
   if(e.pointerType==='mouse'){
    const i=target(e)
    scene.style.cursor=i<0?'':held(i)?'default':'grab'
   }
   return
  }
  const a=active
  if(e.pointerId!==a.id)return
  const dx=e.clientX-a.px,dy=e.clientY-a.py
  if(!a.dragging&&Math.hypot(dx,dy)<6)return
  const pos=project(a.i,dx,dy,a.origin)
  a.pos={i:a.i,x:clamp(pos.x,-limit,limit),y:clamp(pos.y,.23,1.55)}
  if(!a.dragging||performance.now()-a.last>38){
   gesture(a.dragging?'move':'grab',a.pos)
   a.last=performance.now()
  }
  a.dragging=true
  scene.style.cursor='grabbing'
 }
 function finish(e){
  if(!active||e?.pointerId!=null&&e.pointerId!==active.id)return
  if(e?.type==='pointerup')move(e)
  const a=active
  active=null
  if(scene.hasPointerCapture(a.id))scene.releasePointerCapture(a.id)
  scene.style.cursor=''
  if(a.dragging)gesture('drop',a.pos)
  else if(e?.type==='pointerup')gesture('look',{i:a.i})
 }
 scene.addEventListener('pointerdown',e=>{
  if(e.button!==0||active||!e.isPrimary)return
  const i=target(e)
  if(i<0)return
  e.preventDefault()
  scene.setPointerCapture(e.pointerId)
  if(held(i))return
  active={i,id:e.pointerId,px:e.clientX,py:e.clientY,origin:project(i,0,0)}
 })
 scene.addEventListener('pointermove',move)
 for(const type of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(type,finish)
 window.addEventListener('blur',()=>finish())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish()})
 return ()=>finish()
}
