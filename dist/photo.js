export const bg=['#ffffff','#ffded5','#d1e8fa','#e2ddfa','#d4eee2','#d8d7d6']
export const frames=['#fff','#232226','#ffc8d2','#455878','#ffe7e5','#352f32']
export function canvas(w=720,h=864){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
export function avatar(person,n=0){
 let img=canvas(),c=img.getContext('2d'),girl=!person
 let hair='#29262d',skin=girl?'#ffdabf':'#eeb896',coat=girl?'#f0e5d7':'#803f55'
 function oval(x,y,w,h,col,ang=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,ang,0,Math.PI*2);c.fill()
 }
 const angle=[0,.2,-.1,.12,-.13,.03][n]*(girl?1:-1)
 c.translate(360+(girl?1:-1)*[26,51,12,35,4,36][n],(girl?408:351)+[12,-6,27,0,3,-14][n])
 if(girl)oval(0,118,263,349,hair)
 oval(0,484,265,277,coat)
 if(!girl)for(let i=0;i<3;i++)oval(0,316+i*96,251+i*6,86,coat)
 for(let s of [-1,1]){
  oval(84*s,247,118,65,girl?'#e4d7c4':'#71324a',s*-.28)
  if(n===1||n===5||n===3&&s===1||n===4&&s===-1){
   oval(231*s,316,76,161,coat,.24*s)
   oval(252*s,169,59,65,skin)
   if(n!==5)for(let v of [-1,1])oval(252*s+v*29,111,19,60,skin,.31*v)
  }
 }
 if(girl){
  const soft='#fff4e4'
  for(const s of [-1,1]){
   for(let j=0;j<7;j++){
    oval(s*(12+j*29),300-j*15,43,49,soft,s*.52)
   }
   if(n===1||n===5||n===3&&s===1||n===4&&s===-1){
    for(let j=-2;j<=2;j++)oval(s*(245+j*28),226+6*j,28,26,soft)
   }
  }
 }
 c.rotate(angle)
 oval(0,-38,248,241,hair)
 for(let s of [-1,1])oval(s*209,33,38,49,skin)
 oval(0,19,212,200,skin)
 if(girl)for(const s of [-1,1]){
  c.save();c.scale(s,1)
  c.fillStyle=hair;c.beginPath();c.moveTo(0,-109)
  c.bezierCurveTo(64,-161,158,-102,194,-9)
  c.bezierCurveTo(207,36,189,144,240,217)
  c.bezierCurveTo(254,31,296,-278,0,-266)
  c.fill()
  c.strokeStyle='#47404b';c.lineWidth=5;c.beginPath()
  c.moveTo(0,-272);c.quadraticCurveTo(0,-190,1,-112);c.stroke()
  c.restore()
 }
 else for(let i=-3;i<4;i++)oval(i*57,-166+6*i*i,70,64,hair)
 for(let s of [-1,1]){
  oval(119*s,84,40,19,'#f59d94')
  if(n===2||n===4&&s===1){
   c.beginPath();c.arc(s*86,45,23,Math.PI*1.16,Math.PI*1.84);c.lineWidth=10;c.strokeStyle=hair;c.stroke()
  }else oval(s*86,32,14,23,hair)
 }
 c.lineWidth=8;c.strokeStyle='#873b39';c.beginPath();c.arc(0,72,30,.17*Math.PI,.83*Math.PI);c.stroke()
 if(n===5||n===2){c.fillStyle='#e3697c';c.font='98px Arial';c.fillText('♥',girl?-290:190,-192)}
 return img
}
export function composite(a,b,bgId=0,w=1080){
 let img=canvas(w,w*.75),c=img.getContext('2d')
 c.fillStyle=bg[bgId];c.fillRect(0,0,w,img.height)
 let size=img.height/1.2
 if(a)c.drawImage(a,b?-w*.042:(w-size)/2,0,size,img.height)
 if(b)c.drawImage(b,w-size+w*.042,0,size,img.height)
 return img
}
export function printImage(state,pairs){
 let {layout,picked,frame,date,background}=state
 const cols=[1,4,2][layout], rows=4/cols
 const w=1080,h=810,m=54,gap=26,foot=167
 const width=cols*w+(cols-1)*gap+2*m,height=rows*h+(rows-1)*gap+m+foot
 const img=canvas(width,height),c=img.getContext('2d')
 c.fillStyle=frames[frame];c.fillRect(0,0,width,height)
 picked.forEach((n,i)=>{
  let x=m+(i%cols)*(w+gap),y=m+Math.floor(i/cols)*(h+gap)
  c.drawImage(composite(...pairs[n],background),x,y)
  if(frame===4){
   c.fillStyle='#e25d72';c.font='100px Arial';c.fillText('♥',i%2?x+w-58:x-34,y+39)
  }
 })
 if(frame===5){
  c.fillStyle='#fff3cb'
  for(let x=26;x<width-44;x+=91)for(let y of [13,height-37])c.fillRect(x,y,46,24)
 }
 c.fillStyle=[1,3,5].includes(frame)?'#fffaf6':'#2c2529';c.textBaseline='middle'
 c.font='900 66px Nunito, sans-serif';c.fillText('four cut photo',m,height-89)
 c.textAlign='right';c.font='bold 44px Arial';c.fillText(date,width-m,height-83)
 return img
}

export async function camera(onFrame,onEnd){
 let stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1280},height:{ideal:960}},audio:false})
 const v=document.createElement('video')
 v.muted=true;v.playsInline=true;v.srcObject=stream
 let stopped=false,model,original=false,last=0,accepted=false,timeout
 const input=canvas(),frame=canvas(),ic=input.getContext('2d'),ctx=frame.getContext('2d')
 const stop=()=>{
  if(stopped)return
  stopped=true;clearTimeout(timeout);stream.getTracks().forEach(t=>t.stop());v.srcObject=null
  try{model?.close()?.catch(()=>{})}catch{}
 }
 const fail=()=>{if(!stopped){stop();onEnd('noCam')}}
 stream.getVideoTracks()[0].onended=fail
 try{await v.play()}catch(err){stop();throw err}
 function output(result){
  if(stopped||original&&!accepted)return
  clearTimeout(timeout)
  ctx.clearRect(0,0,720,864)
  ctx.drawImage(input,0,0)
  if(result){
   ctx.save();ctx.globalCompositeOperation='destination-in'
   ctx.filter='blur(2px)';ctx.drawImage(result.segmentationMask,0,0,720,864);ctx.restore()
  }
  onFrame(frame)
 }
 function fallback(){
  if(stopped||original)return
  original=true;clearTimeout(timeout)
  onEnd('noMask')
 }
 async function loop(now){
  if(stopped||original&&!accepted)return
  if(now-last>54&&v.readyState>=2){
   last=now
   let w=v.videoWidth,h=v.videoHeight,scale=Math.max(720/w,864/h)
   ic.setTransform(-1,0,0,1,720,0)
   ic.drawImage(v,(720-w*scale)/2,(864-h*scale)/2,w*scale,h*scale)
   if(original)output()
   else try{await model.send({image:input})}catch{fallback()}
  }
  if(!stopped)requestAnimationFrame(loop)
 }
 try{
  model=new SelfieSegmentation({locateFile:f=>new URL('vendor/'+f,document.baseURI).href})
  model.setOptions({modelSelection:0})
  model.onResults(r=>{if(!original)output(r)})
  timeout=setTimeout(fallback,18000);requestAnimationFrame(loop)
 }catch{fallback()}
 return {stop,allow(){if(accepted||stopped)return;accepted=true;requestAnimationFrame(loop)}}
}
