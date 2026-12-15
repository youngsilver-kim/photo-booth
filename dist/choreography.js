import {clamp} from './lobby.js'

const {sin,cos,PI,abs}=Math
export const ease=v=>(1-cos(PI*clamp(v,0,1)))/2
const bounce=v=>4*clamp(v,0,1)*(1-clamp(v,0,1))
const gaps={hug:.73,kiss:.939,linkArms:.82,holdHands:1.054,highFive:1.04,lean:.84,jump:1.16,poke:.95}

// Coordinates are in metres. The neutral pose faces the booth (-Z).
export function standing(i,x){
 const side=i?1:-1
 return {x,y:0,z:0,yaw:side*(.39+i*.104),tilt:0,pitch:0,nod:0,turn:0,roll:0,
  blink:1,kiss:false,blush:0,step:0,squat:0,
  arms:[-1,1].map(s=>({s,swing:0,out:s*.228,bend:0,curl:0,leg:0,kick:0,raise:0}))}
}
// One timeline for both people: approach, contact, then a shy little shuffle.
function kissPose(p,i,d,{variant,recipient},t){
 const receiving=i===recipient
 const double=variant==='double',forehead=variant==='forehead',lips=variant==='lips'
 const end=double?1.8:1.25
 const peck=double
  ?ease((t-.22)/.39)-ease((t-.83)/.29)+ease((t-1.12)/.31)-ease((t-end)/.42)
  :ease((t-.2)/.48)-ease((t-end)/.48)
 const shy=ease((t-end-.04)/.44)-ease((t-end-2.18)/.73)
 const blush=ease((t-.55)/.43)-ease((t-end-2.42)/.94)
 const flutter=sin((t-end)*18)
 const front=receiving&&!lips&&!forehead
 // Line up the mouths in profile. For a cheek kiss the recipient stays
 // three-quarters toward the camera and the partner steps slightly forward.
 p.yaw=PI+d*(front?.19:.43+peck*.95)
 p.turn=d*(front?.1:.32-.14*peck)
 p.x+=d*(peck*(front?.086:forehead?.055:.064)-.068*(1-peck))
 p.z=(!lips&&!forehead?(receiving?-.135:.135):0)*peck
 p.pitch=-(front?.032:.018)*peck
 p.nod=(i?-.09:.09)*peck
 p.blink=1-.94*peck
 p.kiss=(!receiving||lips)&&peck>.38
 p.y+=i?0:.073*peck
 p.squat=i?.038*peck:0
 if(forehead){
  p.nod=(receiving?.18:-.125)*peck
  if(receiving){
   p.squat=(i?.156:.076)*peck
   p.y=0
  }else p.y+=(i?.079:.116)*peck
 }
 if(receiving){
  p.blush=blush
  p.yaw-=d*.34*shy
  p.turn-=d*.47*shy
  p.nod-=.17*shy
  p.roll+=shy*(.21*d+.058*sin(t*8))
  p.tilt=.047*shy*flutter
  p.blink*=1-.93*shy
  p.y+=.049*shy*abs(flutter)
 }else{
  p.roll+=.15*d*shy
  p.turn+=.25*d*shy
  p.y+=.043*bounce((t-end-.44)/.48)
 }
 for(const a of p.arms){
  a.swing=.91*peck
  a.bend=.42*peck
  if(receiving){
   a.swing+=1.64*shy
   a.bend+=1.06*shy
   a.curl=-a.s*.53*shy
   a.out-=a.s*.48*shy
   a.leg=a.s*.64*shy*flutter
   a.kick=a.s*.1*shy
  }else{
   a.leg=a.s===-d?-.96*peck:0
   a.out+=a.s*.12*shy
  }
 }
}
function partners(p,i,actors,pair,t,spread){
 const d=actors[i].x<actors[1-i].x?1:-1
 const mid=(actors[0].x+actors[1].x)/2
 const k=pair.kind,phase=sin(3.4*t)
 const squeeze=bounce((t-.18)/.65)+.6*bounce((t-1)/.55)
 p.x=mid*spread*.42-d*gaps[k]/2
 p.yaw=PI
 p.roll=-d*.04
 p.turn=d*.08
 const inside=p.arms.find(a=>a.s===-d)
 const outside=p.arms.find(a=>a.s===d)
 if(k==='hug'){
  p.yaw+=d*1.43
  p.z=i?-.227:.227
  p.turn=-d*.23
  p.nod=.09
  p.blink=.08
  p.pitch=-.045-.026*squeeze
  p.y+=.027*abs(phase)
  for(const a of p.arms){
   a.swing=1.6+(i?-.23:.23)
   a.out=a.s*.17
   a.curl=-a.s*(.67+.38*squeeze)
   a.bend=.12
  }
 }else if(k==='kiss'){
  kissPose(p,i,d,pair,t)
 }else if(k==='holdHands'){
  p.yaw+=d*.05
  p.turn=d*(.32+.13*phase)
  p.roll=d*.06
  inside.out=-d*.635
  inside.swing=.3*phase+(i?-.09:.09)
  inside.bend=.12
  outside.out=d*(.24+.08*phase)
 }else if(k==='linkArms'){
  p.yaw+=d*.10
  p.turn=d*.21
  p.roll=d*.15
  p.tilt=-.035*d
  inside.out=-d*(i?.64:.82)
  inside.swing=i?.56:.25
  inside.bend=i?1.42:1.94
  inside.curl=d*(i?.84:-.3)
  outside.swing=.22
  p.pitch=.044*phase
 }else if(k==='highFive'){
  const meet=bounce((t-.1)/.66)+bounce((t-1)/.66)
  p.yaw+=d*.64
  p.turn=d*.54
  p.roll=d*.13*meet
  inside.out=-d*(2.74-.64*meet)
  inside.swing=.36
  inside.bend=.15
  p.y+=.125*meet
  p.step=.28*meet
  outside.out=d*(.38+.41*meet)
 }else if(k==='lean'){
  p.roll=d*(i?.20:.49)
  p.turn=d*.056
  p.blink=.07
  p.tilt=d*.031
  p.nod=-.045
  if(i){
   inside.out=-d*1.86
   inside.swing=-.54
   inside.curl=-d*.76
   inside.bend=-.8
   p.z=-.08
  }else{
   inside.swing=.65
   inside.bend=1.04
   inside.curl=.6*d
  }
 }else if(k==='poke'){
  const tap=ease((t-.12)/.42)-ease((t-1.01)/.46)
  const react=ease((t-.47)/.16)-ease((t-1.49)/.52)
  const boop=bounce((t-.42)/.56)
  if(i===pair.recipient){
   p.roll=-d*.25*react
   p.nod=.095*react
   p.turn=d*(.26-.14*react)
   p.blush=.69*react
   p.y+=.039*boop
   p.squat=i?.077*tap:0
   if(react>.28)p.wink=d===1?0:1
   outside.leg=-.64*boop
   outside.out+=d*.52*boop
  }else{
   p.yaw+=d*.05
   p.turn=d*(.44+.33*tap)
   p.tilt=d*.091*tap
   p.roll=d*.11*tap
   p.y+=i?0:.062*tap
   p.z=.22*tap
   inside.out=-d*(.23+1.96*tap)
   inside.swing=-.69*tap
   inside.curl=-d*.44*tap
   inside.raise=(i?.129:.197)*tap
   p.grin=boop>.47
  }
 }else if(k==='jump'){
  const hop=bounce((t-.16)/.63)+bounce((t-1.02)/.63)
  p.squat=.115*(bounce(t/.16)+bounce((t-.79)/.23)+bounce((t-1.65)/.23))
  p.y+=.55*hop
  p.roll=d*.19*hop
  p.step=.53*hop
  for(const a of p.arms)a.out=a.s*(.3+2.18*hop)
 }
}
export function pose(i,{actors,pair},now,spread){
 const a=actors[i],p=standing(i,a.x*spread)
 const t=Math.max(0,(now-a.at)/1000),time=now*.001
 const wave=sin(time*2.8+i)
 p.y=.009*(1+wave)
 p.roll=.03*sin(time*2.1+i*2)
 if(pair){
  partners(p,i,actors,pair,Math.max(0,(now-pair.at)/1000),spread)
  if(a.motion==='land')p.y+=a.y*(1-clamp(t/.29,0,1)**2)
 }else if(a.motion==='lift'){
  const wriggle=sin(time*14)
  p.y=a.y+.037*abs(wriggle)
  p.yaw=PI+.16*sin(time*6)
  p.tilt=.13*sin(time*8)
  p.roll=-.13*sin(time*8)
  p.nod=.22
  for(const arm of p.arms){
   arm.out=arm.s*(1.39+.53*sin(time*12+arm.s))
   arm.bend=.34
   arm.leg=.83*arm.s*wriggle
   arm.kick=arm.s*(.25+.16*cos(time*14))
  }
 }else if(a.motion==='fall'){
  const duration=Math.sqrt(2*a.y/15)
  const u=t-duration
  if(u<1.62){
   const sit=ease(u/.18)-ease((u-.87)/.54)
   p.yaw=PI+.12*sin(6*u)*sit
   p.y=Math.max(0,a.y-7.5*t*t)+.088*bounce(u/.24)
   p.squat=.327*sit
   p.pitch=(.29+.23*bounce(u/.34))*sit
   p.nod=-.32*sit
   p.roll=.16*sit
   p.blink=u>0&&u<.34?.12:1
   for(const arm of p.arms){
    arm.leg=1.87*sit
    arm.kick=arm.s*.21*sit
    arm.out=arm.s*(1.37-.69*sit)
    arm.swing=.69*sit
   }
  }
 }else if(['look','wave','hop'].includes(a.motion)&&t<2){
  p.yaw=PI
  p.roll=(i?1:-1)*(.19+.06*sin(6*t))
  p.turn=-.14*p.x
  p.nod=.105+.11*sin(4*t)
  p.y+=.092*bounce(t/.41)
  if(a.motion==='wave'){
   if(t>.26&&t<1.25)p.wink=i
   const arm=p.arms[i?1:0]
   arm.out=arm.s*1.96
   arm.curl=arm.s*(.72+.62*sin(13*t))
   arm.swing=.31
  }else if(a.motion==='hop'){
   const jump=bounce(t/.61)
   p.y+=.47*jump
   p.step=.43*jump
   for(const arm of p.arms)arm.out=arm.s*(.24+2.26*jump)
  }
 }
 return p
}
