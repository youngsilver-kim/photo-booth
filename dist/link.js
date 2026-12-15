// The URL fragment is the room capability. No central photo store.
const key=location.hash.slice(1)
export const guest=/^[a-f0-9]{32}$/.test(key)
export const slot=guest?1:0
export let connected=false,offset=0
let peer,conn,timeout,inviteUrl,watch,best=Infinity,lastSeen=0
export function send(data){
 if(connected&&conn?.open)conn.send(data)
}
export function busy(){
 return !connected||conn.bufferSize>0||conn.dataChannel?.bufferedAmount>65000
}
export function openRoom({opened,join,receive,fail,allow}){
 if(inviteUrl)return opened(inviteUrl)
 if(peer)return
 let id=guest?key:crypto.randomUUID().replaceAll('-','')
 const current=peer=new Peer(guest?undefined:'fourcut-'+id,{secure:true,host:'0.peerjs.com',port:443})
 const close=()=>{
  if(current!==peer)return
  let lost=connected
  connected=false;clearTimeout(timeout);clearInterval(watch)
  peer=null;conn=null;inviteUrl=null;current.destroy()
  fail(lost)
 }
 timeout=setTimeout(close,21000)
 current.on('error',err=>{
  if(!connected)close()
 })
 current.on('disconnected',()=>{if(!connected)close()})
 function accept(channel){
  if(current!==peer||conn||!allow()){channel.close();return}
  conn=channel
  channel.on('error',close);channel.on('close',close)
  channel.on('data',d=>{
   if(current!==peer||!connected||!d)return
   lastSeen=Date.now()
   if(d.ping)return send({pong:d.ping,time:lastSeen})
   if(d.pong){
    let rtt=lastSeen-d.pong
    if(guest&&rtt<best){best=rtt;offset=d.time-d.pong-rtt/2}
    return
   }
   receive(d)
  })
  channel.on('open',()=>{
   if(!allow()||current!==peer){channel.close();return}
   connected=true;clearTimeout(timeout)
   lastSeen=Date.now();send({ping:lastSeen})
   watch=setInterval(()=>{if(Date.now()-lastSeen>22000)close();else send({ping:Date.now()})},1600)
   join()
  })
 }
 current.on('connection',c=>guest?c.close():accept(c))
 current.on('open',()=>{
  if(guest)accept(current.connect('fourcut-'+id,{reliable:true}))
  else{
   clearTimeout(timeout)
   inviteUrl=location.href.split('#')[0]+'#'+id
   opened(inviteUrl)
  }
 })
}
window.addEventListener('pagehide',()=>peer?.destroy())
