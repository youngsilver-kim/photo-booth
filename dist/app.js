import {paypalURL} from './support.js'
import {language,lang,languages,t} from './i18n.js'
import {poses,gesture,snapshot,receiveLobby,disconnect} from './lobby.js'
import {room} from './room.js'
import {canvas,camera,avatar,composite,bg,frames,printImage} from './photo.js'
import {slot,guest,connected,offset,send,openRoom,busy} from './link.js'

const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),scene=$('#scene')
const svg={
 camera:'M3 7h4l2-3h6l2 3h4q1 0 1 2v10q0 1-1 1H3q-1 0-1-1V9q0-2 1-2M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 invite:'M15 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M19 8v7m-3.5-3.5h7',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20',
 down:'M5 9l7 7 7-7',x:'M6 6l12 12M18 6L6 18',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m-5 0 5-5',
 heart:'M12 21C-9 7 7-2 12 7c5-9 21 0 0 14Z',
 check:'M4 12l5 5L20 6',save:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6z'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+svg[k]+'"/></svg>'
const btn=(a,k=a,cls='',i='',attrs='')=>'<button class="'+cls+'" data-action="'+a+'" '+attrs+'>'+(i?icon(i):'')+t(k)+'</button>'
const title=(k,d='')=>'<h1>'+t(k)+'</h1>'+(d?'<p>'+t(d)+'</p>':'')
const actions=(...items)=>'<div class="actions">'+items.join('')+'</div>'
// Host is slot 0, guest is slot 1. The unassigned card belongs to whoever plays it.
const walletCards=[{name:'Revolut',owner:1},{name:'shinhan',owner:0},{name:'?',owner:null}]
function renderCard({name,owner},i){
 const paid=s.page==='paid'
 const label=owner===null?'':'<small dir="auto">'+t(owner===slot?'mine':'theirs')+'</small>'
 return '<button class="card c'+i+(paid&&i===s.card?' won':'')+'" data-action="pay" data-i="'+i+'" '+(paid?'disabled':'')+'><span>'+name+'</span>'+label+'<i></i></button>'
}
const initial=()=>({page:'home',layout:0,picked:[],frame:0,background:0,date:'',who:0,card:0})
let s=initial(),game,toastId,audio,sound=true,timer,mode='',cam,attempt=0,live=null,remote=null,otherReady=false,lastSent=0
let pairs=[],index=0,count=0,completed=false,otherComplete=false,round=0,shotClock,invite='',awaiting=guest
const canInvite=()=>['home','walk','touch','layout','pay','paid','prepare'].includes(s.page)
function toast(k){
 clearTimeout(toastId);$('#toast').textContent=t(k);$('#toast').classList.add('show')
 toastId=setTimeout(()=>$('#toast').classList.remove('show'),3200)
}
function beep(hz=660,time=.09){
 if(!sound||!audio)return
 let osc=audio.createOscillator(),gain=audio.createGain()
 osc.frequency.value=hz;gain.gain.value=.058;gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+time)
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(audio.currentTime+time)
}
function popup(content){
 modal.innerHTML=content
 if(!modal.open)modal.showModal()
}
function header(){
 let home=s.page==='home'
 let out=!home||guest||connected?btn('exit','','icon','x','aria-label="'+t('exit')+'"'):''
 let status=connected?'<div class="pill connected">'+icon('heart')+'2 / 2</div>':guest?btn('join',awaiting?'waiting':'retry'):canInvite()?btn('invite','invite','','invite'):''
 $('header').innerHTML='<div class="utils">'+out+status+'</div><div class="utils">'+btn('sound','','icon',sound?'sound':'mute','aria-label="'+t('sound')+'" aria-pressed="'+sound+'"')+'<label class="pill lang">'+icon('globe')+languages[lang]+icon('down')+'<select aria-label="Language">'+Object.entries(languages).map(([k,v])=>'<option value="'+k+'" '+(lang===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'
 ;['#left','#right'].forEach((el,i)=>{
  $(el).innerHTML='<b>'+icon(i===slot?'check':connected?'heart':'invite')+'</b>'+t(i===slot?'me':'partner')
 })
}
function render(){
 const page=s.page
 document.body.dataset.page=page;header()
 scene.hidden=!['home','walk'].includes(page)
 scene.classList.toggle('entering',page==='walk')
 if(scene.hidden)game?.stop()
 if(page==='home'){
  game?.play()
  const poseButtons=poses.map(kind=>btn('pose',kind,'','','data-kind="'+kind+'" aria-pressed="false"')).join('')
  main.innerHTML='<div id="play"><span>'+t('playHint')+'</span><div role="group" aria-label="'+t('poses')+'" hidden>'+poseButtons+'</div></div>'+'<div class="enter">'+btn('enter','enter','primary','camera',guest&&!connected?'disabled':'')+'</div>';return
 }
 if(page==='walk'){main.innerHTML='';return}
 let h=''
 if(page==='touch')h='<div class="terminal"><div class="lens"></div><button class="screen" data-action="touch"><strong>four cut photo</strong><span>♥</span>'+t('touch')+'</button><div class="slot"></div></div>'
 if(page==='layout'){
  let cards=['vertical','horizontal','square'].map((k,i)=>'<button class="choice" data-action="layout" data-i="'+i+'"><strong dir="ltr">'+['1 × 4','4 × 1','2 × 2'][i]+'</strong><span>'+t(k)+'</span><div class="example"><canvas id="sample'+i+'"></canvas></div></button>').join('')
  h=title('layout')+'<div class="layouts" dir="ltr">'+cards+'</div>'+btn('back')
 }
 if(page==='pay'||page==='paid'){
  h='<div class="pay-screen">'+title(page,page==='pay'?'fake':s.who===slot?'mine':'theirs')+'<strong dir="ltr">'+(page==='paid'?'✓':'₩ 4,000')+'</strong></div>'
  h+='<div class="pov" dir="ltr"><div class="hand"></div><div class="hand r"></div><div class="wallet">'+walletCards.map(renderCard).join('')+'<div class="leather">four cut photo</div></div></div>'
  if(page==='pay')h+=btn('back')
 }
 if(page==='prepare'||page==='shoot'){
  h=title('prepare',page==='shoot'?'keep':'timer')
  if(!live&&page==='prepare'){
   if(mode==='loading')h+='<p>'+t('loading')+'</p>'+actions(btn('stop','cancel'))
   else if(mode==='noMask')h+='<p>'+t('noMask')+'</p>'+actions(btn('allow','original','primary'),btn('stop','cancel'))
   else h+='<div class="privacy">'+icon('camera')+'<p>'+t('privacy')+'</p>'+(mode==='noCam'?'<p class="warning">'+t('noCam')+'</p>':'')+'</div>'+actions(btn('cam','cam','primary','camera'),btn('demo'))+btn('back','back','subtle')
  }else{
   h+='<div class="view"><canvas id="feed" width="864" height="648"></canvas><b id="counter"></b><span id="number" dir="ltr"></span></div>'
   if(page==='prepare')h+=actions(btn('stop','switch'),btn('shoot',connected?(otherReady?'shoot':'ready'):mode==='demo'?'shoot':'solo','primary','camera',connected&&!otherReady?'disabled':''))
   else h+='<p id="sync"></p>'
  }
 }
 if(page==='pick'){
  h=title('select','order')+'<div class="grid" dir="ltr">'+pairs.map((_,i)=>{
   let no=s.picked.indexOf(i)
   return '<button class="pic '+(no>=0?'selected':'')+'" data-action="pick" data-i="'+i+'" aria-label="'+(i+1)+'" aria-pressed="'+(no>=0)+'"><canvas id="pic'+i+'"></canvas><b>'+(no>=0?no+1:'')+'</b></button>'
  }).join('')+'</div>'+actions(btn('retake'),btn('style','style','primary','',s.picked.length!==4?'disabled':'').replace('</button>',' <b dir="ltr">'+s.picked.length+' / 4</b></button>'))
 }
 if(page==='style'){
  const swatches=(kind,list,key)=>'<h2>'+t(kind)+'</h2><div class="swatches">'+list.map((color,i)=>'<button style="background:'+color+'" data-action="'+kind+'" data-i="'+i+'" title="'+t(key)[i]+'" aria-label="'+t(key)[i]+'" aria-pressed="'+(i===s[kind])+'">'+(i===s[kind]?icon('check'):kind==='frame'&&i===4?'♥':i===5&&kind==='frame'?'▦':'')+'</button>').join('')+'</div>'
  h='<div class="edit"><div class="preview"><canvas id="result"></canvas></div><div>'+swatches('frame',frames,'frames')+swatches('background',bg,'bgs')+actions(btn('back'),btn('print','print','primary','print'))+'</div></div>'
 }
 if(page==='print'||page==='done')h=title(page==='print'?'printing':'done')+'<div class="printer"><div><canvas id="result"></canvas></div></div>'+actions(page==='done'?btn('again')+'<a class="primary" id="save" download="four-cut-photo-'+s.date+'.png">'+icon('save')+t('download')+'</a>':'')
 if(page==='done'){
  const qr=btn('support','showQR','support-button qr-toggle','','aria-haspopup="dialog"')
  const desktop=btn('support','support','support-button support-desktop','heart','aria-haspopup="dialog"')
  h+='<div class="support-actions">'+desktop+paypalLink('support-mobile','paypal')+qr+'</div>'
 }
 main.innerHTML='<section>'+h+'</section>'
 if(page==='layout'){
  // Render only the four empty slots. Neither avatars nor camera frames are needed here.
  for(const [i,cols] of [1,4,2].entries()){
   const sample=$('#sample'+i), c=sample.getContext('2d')
   sample.width=cols*168+12
   sample.height=(4/cols)*128+28
   c.fillStyle=frames[1]
   c.fillRect(0,0,sample.width,sample.height)
   c.fillStyle='#f1efed'
   for(let n=0;n<4;n++)c.fillRect(10+n%cols*168,10+Math.floor(n/cols)*128,160,120)
  }
 }
 if(page==='pick')pairs.forEach((pair,i)=>paint('#pic'+i,composite(...pair,0,480)))
 if($('#result')){
  let result=printImage(s,pairs)
  paint('#result',result)
  if($('#save'))$('#save').href=result.toDataURL('image/png')
 }
 draw()
}
function paint(selector,img,max=5000){
 let dest=$(selector),scale=Math.min(1,max/Math.max(img.width,img.height))
 dest.width=img.width*scale;dest.height=img.height*scale
 dest.getContext('2d').drawImage(img,0,0,dest.width,dest.height)
}
// Open PayPal only on the requesting device. Never send the invitation URL.
function paypalLink(cls,label){
 const link=document.createElement('a')
 link.href=paypalURL
 link.target='_blank'
 link.rel='noopener noreferrer'
 link.referrerPolicy='no-referrer'
 link.className=cls
 link.innerHTML=icon('heart')+t(label)
 return link.outerHTML
}
function supportView(){
 popup('<div class="support-view"><h1 id="support-heading">'+t('support')+'</h1>'+
  '<p>'+t('supportFree')+'</p>'+
  '<img class="support-qr" src="paypal-qr.svg" alt="'+t('qrAlt')+'">'+
  '<b dir="ltr">PayPal · kim youngeun</b>'+
  '<p class="support-note">'+t('supportScan')+'</p>'+
  paypalLink('paypal','openPayPal')+
  '<p class="support-info">'+t('supportPaid')+'</p>'+
  btn('dismiss','close','support-close','','autofocus')+'</div>')
 modal.setAttribute('aria-labelledby','support-heading')
 modal.addEventListener('close',()=>modal.removeAttribute('aria-labelledby'),{once:true})
}
function inviteView(){
 popup(title('invite','share')+(invite?'<input dir="ltr" readonly value="'+invite+'">':'<p>'+t('waiting')+'</p>')+actions(btn('dismiss','close'),invite?btn('copy','link','primary'):''))
}
function joinRoom(){
 awaiting=true
 if(!guest)inviteView()
 openRoom({
  allow:canInvite,
  opened(url){invite=url;if(modal.open)inviteView()},
  join(){
   awaiting=false;modal.close()
   if(s.page==='prepare')stop()
   if(!guest){send({state:s});if(s.page==='home')snapshot()}
   render();toast('connected')
  },
  receive,
  fail(lost){
   disconnect()
   awaiting=false;invite='';
   if(lost&&['shoot','prepare'].includes(s.page)){
    clearInterval(shotClock);stop();s.page='prepare';otherReady=false;remote=null;pairs=[]
   }
   render()
   if(lost&&['pick','style','print','done'].includes(s.page)){
    if(s.page==='print'&&guest)update({page:'done'})
    toast('lost');return
   }
   popup(title(lost?'lost':'fail')+actions(guest||lost?btn('leave','newRoom'):btn('dismiss','close'),lost?'':btn('join','retry','primary')))
  }
 })
}
function dispatch(a,i=0){
 if(guest&&connected)send({action:a,i,page:s.page})
 else if(!guest||['pick','style','print','done'].includes(s.page))act(a,i,slot)
}
function act(a,i,who){
 let page=s.page
 if(page==='home'&&a==='enter')return update({page:'walk'})
 if(page==='touch'&&a==='touch')return update({page:'layout'})
 if(a==='back'){
  let p={layout:'touch',pay:'layout',prepare:'layout',style:'pick'}[page]
  if(p)return update({page:p})
 }
 if(page==='layout'&&a==='layout'&&i<3)return update({page:'pay',layout:i})
 if(page==='pay'&&a==='pay'&&i<3)return update({page:'paid',who:walletCards[i].owner??who,card:i})
 if(page==='prepare'&&a==='shoot'&&live&&(!connected||otherReady)){
  let now=new Date()
  let date=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(x=>String(x).padStart(2,'0')).join('.')
  return update({page:'shoot',at:Date.now()+(connected?980:120),date,picked:[]})
 }
 if(page==='shoot'&&a==='abort'){update({page:'prepare'});toast('aborted');return}
 if(page==='pick'&&a==='retake')return update({page:'prepare',picked:[]})
 if(page==='pick'&&a==='pick'){
  let picked=s.picked.includes(i)?s.picked.filter(x=>x!==i):s.picked.length<4?[...s.picked,i]:s.picked
  return update({picked})
 }
 if(page==='pick'&&a==='style'&&s.picked.length===4)return update({page:'style'})
 if(page==='style'&&['frame','background'].includes(a))return update({[a]:i})
 if(page==='style'&&a==='print')return update({page:'print'})
 if(page==='done'&&a==='again')return update({...initial(),page:'layout'})
}
function update(changes){
 const old=s.page;s={...s,...changes}
 if(!guest)send({state:s})
 if(s.page!==old){
  modal.close();clearTimeout(timer);clearInterval(shotClock)
  if(s.page==='prepare'||old==='prepare'&&s.page!=='shoot'||old==='shoot'){
   stop();otherReady=false;remote=null
  }
  if(['prepare','layout'].includes(s.page)){pairs=[];round++}
  if(s.page==='walk')game?.play(true)
  const next={walk:['touch',1940],paid:['prepare',1550],print:['done',2680]}[s.page]
  if(next&&(!guest||!connected))timer=setTimeout(()=>update({page:next[0]}),next[1])
  if(s.page==='paid'||s.page==='done')beep(990,.32)
  if(s.page==='shoot')startClock()
  window.scrollTo(0,0)
 }
 render()
}
function receive(d){
 if(s.page==='home'&&(d.gesture||d.lobby))return receiveLobby(d)
 if(guest&&d.state){
  let v=d.state
  if(!['home','walk','touch','layout','pay','paid','prepare','shoot','pick','style','print','done'].includes(v.page)||!/^([0-9]{4}\.[0-9]{2}\.[0-9]{2})?$/.test(String(v.date))||!Array.isArray(v.picked)||v.picked.some(x=>!Number.isInteger(x)||x<0||x>5))return
  if(v.page==='shoot'&&!live){send({action:'abort',i:0,page:'shoot'});return}
  update(v)
 }
 if(!guest&&d.action&&s.page===d.page&&Number.isInteger(d.i)&&d.i>=0&&d.i<6)act(d.action,d.i,1)
 if('ready' in d&&s.page==='prepare'){otherReady=!!d.ready;if(!otherReady)remote=null;render()}
 if(d.image&&['prepare','shoot'].includes(s.page))receiveImage(d)
 if(d.complete&&s.page==='shoot'){otherComplete=true;finish()}
}
let preview=canvas(336,403),rendered=0,seq=0
async function receiveImage(d){
 const epoch=round,order=++seq
 if(typeof d.image!=='string'||!/^data:image\/(webp|png);base64,/.test(d.image))return
 let img=new Image();img.src=d.image
 try{await img.decode()}catch{return}
 if(epoch!==round)return
 if(Number.isInteger(d.n)&&d.n>=0&&d.n<6&&s.page==='shoot'&&d.at===s.at){
  pairs[d.n][1-slot]=img;finish()
 }else if(order>rendered){
  remote=img;rendered=order;draw()
 }
}
function draw(){
 if(!live||!$('#feed'))return
 let a=live,b=null
 if(connected){
  b=remote||canvas()
  if(guest)[a,b]=[b,a]
 }else if(mode==='demo')b=avatar(1,Math.min(index,5))
 paint('#feed',composite(a,b,0,864))
}
function frame(image){
 let first=!live
 live=image
 if(first){send({ready:true});render()}
 if(connected&&!busy()&&Date.now()-lastSent>82){
  lastSent=Date.now()
  let c=preview.getContext('2d');c.clearRect(0,0,336,403);c.drawImage(live,0,0,336,403)
  send({image:preview.toDataURL('image/webp',.72)})
 }
 draw()
}
function stop(){
 attempt++;cam?.stop();cam=null;mode='';live=null;index=0
 if(s.page==='prepare')send({ready:false})
}
async function enable(){
 stop();const req=attempt;mode='loading';render()
 function end(k){
  if(req!==attempt)return
  if(s.page==='shoot'){dispatch('abort');return}
  live=null;mode=k;send({ready:false});render()
 }
 try{
  const device=await camera(img=>{if(req===attempt){mode='camera';frame(img)}},end)
  if(req===attempt)cam=device
  else device.stop()
 }catch{end('noCam')}
}
function startClock(){
 pairs=Array.from({length:6},()=>[null,null]);index=0;count=0;completed=false;otherComplete=false
 const start=s.at-(guest?offset:0)
 shotClock=setInterval(()=>{
  let now=Date.now()
  if(now-start>57000){dispatch('abort');return}
  if(index>=6||now<start)return
  let delta=start+5000+index*5600-now
  if(delta>5200)return
  let next=Math.max(0,Math.ceil(delta/1000))
  if(next!==count&&next<=5){
   count=next;$('#number').textContent=(index+1)+' / 6'
   $('#counter').textContent=count||''
   if(count)beep(count===1?880:540)
  }
  if(delta>0)return
  if(delta< -1300||!live){dispatch('abort');return}
  let n=index++
  const snap=canvas();snap.getContext('2d').drawImage(live,0,0)
  pairs[n][slot]=snap
  if(connected)send({n,image:snap.toDataURL('image/png'),at:s.at})
  else if(mode==='demo')pairs[n][1]=avatar(1,n)
  $('.view').animate([{opacity:.04},{opacity:1}],350);beep(1244,.22)
  if(index===6){
   cam?.stop();cam=null;$('#sync').textContent=t('sync')
   finish()
  }else if(mode==='demo')frame(avatar(slot,index))
 },40)
}
function finish(){
 if(index<6||pairs.some(pair=>!pair[slot]||connected&&!pair[1-slot]))return
 if(!completed){completed=true;send({complete:true})}
 if(!guest&&(!connected||otherComplete))update({page:'pick'})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.page==='shoot')dispatch('abort')})
window.addEventListener('pagehide',stop)
document.addEventListener('change',e=>{if(e.target.tagName==='SELECT'){language(e.target.value);render()}})
document.addEventListener('click',async e=>{
 const el=e.target.closest('[data-action]')
 if(!el||guest&&!connected&&el.dataset.action==='enter')return
 let a=el.dataset.action,i=Number(el.dataset.i||0)
 try{audio??=new AudioContext();audio.resume()}catch{}
 if(a==='sound'){sound=!sound;header();beep();return}
 beep(490,.055)
 if(a==='pose'&&s.page==='home')return gesture('pose',{kind:el.dataset.kind})
 if(a==='support'&&s.page==='done')return supportView()
 if(a==='exit')return popup(title('exit','exitText')+actions(btn('dismiss','cancel'),btn('leave','exit','primary')))
 if(a==='leave'){history.replaceState(null,'',location.pathname);location.reload();return}
 if(a==='dismiss'){modal.close();return}
 if(a==='invite'||a==='join'){modal.close();if(guest&&awaiting)return;joinRoom();header();return}
 if(a==='copy'){
  try{await navigator.clipboard.writeText(invite);modal.close();toast('copied')}
  catch{$('dialog input').select();document.execCommand('copy')}
  return
 }
 if(a==='cam')return enable()
 if(a==='demo'){stop();mode='demo';frame(avatar(slot));return}
 if(a==='allow'){cam?.allow();return}
 if(a==='stop'){stop();render();return}
 if(['again','retake'].includes(a))return popup(title(a,'reset')+actions(btn('dismiss','cancel'),btn('confirm-'+a,a,'primary')))
 if(a.startsWith('confirm-')){modal.close();a=a.slice(8)}
 dispatch(a,i)
})
render()
if(guest)joinRoom()
room($('#space'),[$('#left'),$('#right')]).then(r=>{game=r;if(!scene.hidden)game.play(s.page==='walk')}).catch(()=>scene.classList.add('fallback'))

