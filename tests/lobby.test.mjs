import {test} from 'node:test'
import assert from 'node:assert/strict'

globalThis.location={hash:''}
globalThis.window={addEventListener(){}}
const {pose}=await import('../dist/choreography.js')
const fresh=()=>import('../dist/lobby.js?test='+Math.random())

test('rapid taps only animate the tapped character',async()=>{
 const {gesture,view}=await fresh()
 for(const action of ['look','wave','hop']){
  gesture('look',{i:0})
  assert.equal(view().actors[0].motion,action)
  assert.equal(view().actors[1].motion,'idle')
 }
 gesture('grab',{i:0,x:0,y:1})
 gesture('drop',{i:0,x:1.3,y:.6})
 assert.equal(view().pair.kind,'hug')
 assert.equal(view().actors[1].motion,'idle')
})

test('separate grabs can run together, conflicting grabs and bad coordinates are ignored',async()=>{
 const {gesture,receiveLobby,view,disconnect}=await fresh()
 gesture('grab',{i:1,x:1,y:1})
 const remote=(i,x)=>receiveLobby({gesture:{i,x,y:.4,type:'grab'}})
 remote(1,-1)
 assert.equal(view().actors[1].owner,0)
 remote(0,Infinity)
 assert.equal(view().actors[0].owner,-1)
 remote(0,-.5)
 assert.equal(view().actors[0].owner,1)
 disconnect()
 assert.ok(view().actors.every(a=>a.owner===-1))
})

test('fall, repeated drops, and all shared poses',async()=>{
 const {gesture,receiveLobby,view,poses}=await fresh()
 const drop=x=>{
  gesture('grab',{i:1,x:1.4,y:.7})
  gesture('drop',{i:1,x,y:.7})
 }
 drop(1.3)
 assert.equal(view().actors[1].motion,'fall')
 assert.equal(view().actors[0].motion,'idle')
 drop(1.2)
 assert.equal(view().actors[0].motion,'idle')
 drop(-1.5)
 assert.equal(poses.length,8)
 for(const kind of poses){
  receiveLobby({gesture:{type:'pose',kind}})
  assert.equal(view().pair.kind,kind)
  for(const spread of [.615,1])for(const i of [0,1]){
   const p=pose(i,view(),view().pair.at+410,spread)
   assert.ok([p.x,p.y,p.z,p.yaw].every(Number.isFinite))
  }
 }
})

test('the host picks each kiss once per round and only the recipient blushes and shuffles',async()=>{
 const {gesture,receiveLobby,view,kisses}=await fresh()
 gesture('grab',{i:0,x:-1,y:1})
 gesture('drop',{i:0,x:1,y:.35})
 let previous
 for(let round=0;round<4;round++){
  const seen=new Set()
  for(let n=0;n<4;n++){
   if(n%2)receiveLobby({gesture:{type:'pose',kind:'kiss'}})
   else gesture('pose',{kind:'kiss'})
   const {pair}=view()
   assert.notEqual(pair.variant,previous)
   previous=pair.variant
   seen.add(pair.variant)
   const end=pair.variant==='double'?1800:1250
   const now=pair.at+end+770
   const shy=pose(pair.recipient,view(),now,1)
   assert.equal(shy.blush,1)
   assert.ok(shy.arms[0].leg*shy.arms[1].leg<0)
   assert.equal(pose(1-pair.recipient,view(),now,.615).blush,0)
   assert.equal(pose(pair.recipient,view(),now+4000,1).blush,0)
  }
  assert.deepEqual(seen,new Set(kisses))
 }
})

test('Smack surprises only the partner, then the blush and stomp fade',async()=>{
 const {gesture,receiveLobby,view,poses}=await fresh()
 assert.ok(poses.includes('smack'))
 gesture('grab',{i:0,x:-1,y:1})
 gesture('drop',{i:0,x:1,y:.35})
 for(const recipient of [1,0]){
  if(recipient)gesture('pose',{kind:'smack'})
  else receiveLobby({gesture:{type:'pose',kind:'smack'}})
  const state=view()
  assert.equal(state.pair.recipient,recipient)
  const at=state.pair.at
  const reaction=(ms,i=recipient)=>pose(i,state,at+ms,1)
  assert.equal(reaction(1050).startled,true)
  assert.equal(reaction(1800).angry,true)
  assert.equal(reaction(1800).blush,1)
  assert.equal(reaction(1800,1-recipient).blush,0)
  assert.equal(reaction(4000).angry,false)
  assert.equal(reaction(4000).blush,0)
 }
})
