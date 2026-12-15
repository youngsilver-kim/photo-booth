import * as T from './vendor/three.js'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'

export async function room(canvas, labels) {
 await document.fonts.load('900 100px Nunito')
 const renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(38,1,.05,55)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.setClearColor(0xf6ede6)
 const lamp=new T.DirectionalLight(0xfff7f0,1.85)
 lamp.position.set(-4,7,5)
 lamp.castShadow=true
 Object.assign(lamp.shadow.camera,{left:-6,right:6,top:6,bottom:-5,near:.1,far:19})
 lamp.shadow.mapSize.set(1536,1536)
 lamp.shadow.normalBias=.009
 lamp.shadow.bias=-.00015
 scene.add(lamp, new T.HemisphereLight(0xfffcff,0xfff5ed,1.84))
 const mats=new Map()
 function mat(c){
  if(c.isMaterial)return c
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.84}))
  return mats.get(c)
 }
 function put(p,obj,x,y,z){obj.position.set(x,y,z);p.add(obj);return obj}
 function group(p,...pos){return put(p,new T.Group(),...pos)}
 function mesh(p,g,c,x,y,z,shadow=true){
  let o=new T.Mesh(g,mat(c));o.castShadow=shadow;o.receiveShadow=true
  return put(p,o,x,y,z)
 }
 const box=(p,c,x,y,z,w,h,d,r=0,s=true)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),c,x,y,z,s)
 const ball=(p,c,x,y,z,w,h=w,d=w)=>{let m=mesh(p,new T.SphereGeometry(1,26,18),c,x,y,z);m.scale.set(w,h,d);return m}
 const cyl=(p,c,x,y,z,w,h,r=w)=>mesh(p,new T.CylinderGeometry(w,r,h,36),c,x,y,z)
 function paint(p,x,y,z,w,h,draw,W=512,H=512){
  let a=document.createElement('canvas');a.width=W;a.height=H
  draw(a.getContext('2d'),W,H)
  let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  let m=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z,false)
  m.receiveShadow=false;return m
 }
 function shadow(p,x,z,w,h,alpha=.48,y=.007){
  let m=paint(p,x,y,z,w,h,(c,W,H)=>{
   let g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'rgba(53,36,35,'+alpha+')');g.addColorStop(1,'rgba(53,36,35,0)')
   c.fillStyle=g;c.fillRect(0,0,W,H)
  },128,128)
  m.rotation.x=-Math.PI/2;return m
 }
 function sign(p,x,y,z,w,h,t,col,bg='transparent',size=96){
  return paint(p,x,y,z,w,h,(c,W,H)=>{
   c.fillStyle=bg;c.fillRect(0,0,W,H)
   c.fillStyle=col;c.font='900 '+size+'px Nunito, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,H*.53,W*.95)
  },Math.ceil(144*w/h),144)
 }
 let white=0xfffaf6,black=0x29242a,pink=0xe7a5a8, metal=new T.MeshStandardMaterial({color:0xaaa8a6,metalness:.22,roughness:.33})
 box(scene,0xb8b6b3,0,-.065,1,30,.1,20)
 const tile=[0xe2dfdc,0xdedbd8,0xe4e0dc,0xe1deda]
 for(let i=-9;i<=9;i++)for(let j=-2;j<15;j++)box(scene,tile[Math.abs(i*23+j*37)%4],i*1.04,-.025,j*1.04,1.033,.05,1.033,0,false)
 box(scene,0xfaf6f1,0,3.2,-1.69,26,6.4,.16)
 box(scene,0xb4b1b0,0,.074,-1.58,26,.148,.09)
 for(let x of [-6,6])box(scene,0xebe5e0,x,3,0,.1,6,12,0,false)
 box(scene,white,0,5.35,2,25,.1,12,0,false)
 // Recessed booth and ribbed split curtain
 const booth=group(scene,0,0,0)
 box(booth,pink,0,1.76,-.83,3.66,3.52,1.52,.045)
 box(booth,0x52232d,-.655,1.52,-.04,2.07,2.97,.18)
 box(booth,0x352e32,0,.07,.11,3.61,.14,.48,.014)
 box(booth,0xeab1b1,-1.757,1.54,.16,.15,3.06,.42,.023)
 box(booth,0xeeb6b4,1.097,1.55,.164,1.47,3.05,.42,.025)
 box(booth,0xf4bebc,0,3.245,.166,3.67,.545,.47,.03)
 box(booth,0x47383a,-.66,2.93,.23,2.05,.08,.13)
 const curtains=[]
 for(let s of [-1,1]){
  let curtain=group(booth,-.66+s*1.023,1.51,.255)
  const geo=new T.PlaneGeometry(1.018,2.82,96,10)
  let pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    let u=pos.getX(i),v=pos.getY(i)
    pos.setZ(i,.066*Math.cos((u+.505)*Math.PI*10+.16*v)+.008*Math.sin(15*u+v))
    pos.setY(i,v+.009*Math.cos(10*Math.PI*u))
  }
  geo.computeVertexNormals()
  const cloth=mesh(curtain,geo,0xb65b6e,-s*.509,0,0);cloth.material.side=T.DoubleSide
  curtains.push(curtain)
 }
 sign(booth,0,3.253,.405,3.08,.515,'four cut photo','#392d32','transparent',109)
 // Touch screen, lens, payment reader and printer
 const panel=group(booth,1.095,0,.39)
 box(panel,white,0,1.58,0,1.19,2.47,.08,.04)
 box(panel,black,0,1.92,.049,1.057,1.34,.07,.05)
 for(let [r,c,z] of [[.117,0x514a4e,.09],[.095,0x15131a,.114],[.062,0x2c3045,.135],[.043,0x111121,.15]]){
  cyl(panel,c,0,2.416,z,r,.03).rotation.x=Math.PI/2
 }
 ball(panel,white,-.022,2.442,.169,.012)
 box(panel,0xf4afbc,0,1.797,.086,.918,.914,.02,.012)
 paint(panel,0,1.797,.098,.908,.904,(c,w,h)=>{
  c.fillStyle='#fff4ed';c.fillRect(0,0,w,h)
  c.fillStyle='#e65d75';c.textAlign='center';c.font='182px Arial';c.fillText('♥',256,254)
  c.fillStyle='#342831';c.font='900 45px Nunito';c.fillText('Touch to start',256,355)
 })
 box(panel,0x453f43,.325,1.058,.087,.218,.245,.09,.024)
 box(panel,0x98c1b0,.325,1.098,.14,.14,.082,.02)
 box(panel,0x161419,.325,1.003,.137,.154,.036,.01)
 box(panel,0x242126,-.15,1.06,.06,.515,.072,.05,.01)
 box(panel,0x51484a,0,.635,.06,.921,.21,.09,.04)
 box(panel,0x1c191a,0,.635,.112,.804,.128,.02,.013)
 box(panel,0xbcb8b6,0,.566,.175,.91,.03,.179,.012)
 shadow(scene,0,.31,5.5,1.65,.54)
 // Small sample prints on the wall
 function sample(p,x,y,z,rot,k){
  const g=group(p,x,y,z);g.rotation.z=rot
  box(g,k%3===1?black:white,0,0,0,.247,.727,.014)
  for(let i=0;i<4;i++){
   let f=group(g,0,.263-i*.158,.01)
   box(f,[0xcfcacb,0xddb9b5,0x9ca9b1,0xc5bdb8][k%4],0,0,0,.21,.143,.007)
   for(let s of [-1,1]){
    let xx=s*(.041+.008*Math.sin(i+k))
    ball(f,s===1?0x373136:0xf2ebe0,xx,-.048,.006,.048,.037,.009)
    ball(f,0x473632,xx,.002,.008,.036,.046,.009)
    ball(f,0xefc5ac,xx,.001,.014,.027,.03,.008)
   }
  }
  box(g,0xe2cdb2,0,.358,.022,.095,.04,.006)
 }
 const wall=group(scene,-3.16,0,-1.55)
 sign(wall,0,2.69,.01,1.55,.253,'Photo Board','#493d3b','transparent',108)
 for(let i=0;i<5;i++)sample(wall,(i-2)*.338,2.04+.048*Math.sin(i*2),.04,Math.cos(i*4)*.13,i)
 for(let i=0;i<4;i++)sample(wall,(i-1.5)*.338,1.18+.035*Math.sin(i*2),.04,Math.sin(i*5)*.14,i+2)
 // Mirror and vanity
 let vanity=group(scene,3.14,0,-1.54)
 cyl(vanity,metal,0,2.072,.039,.852,.09).rotation.x=Math.PI/2
 cyl(vanity,white,0,2.072,.091,.83,.04).rotation.x=Math.PI/2
 let mirror=paint(vanity,0,2.072,.117,1.576,1.576,(c,w)=>{
  c.beginPath();c.arc(256,256,256,0,Math.PI*2);c.clip()
  const grad=c.createLinearGradient(0,0,w,w);grad.addColorStop(0,'#bebab6');grad.addColorStop(.48,'#f1eeea');grad.addColorStop(1,'#c5c5c7');c.fillStyle=grad;c.fillRect(0,0,w,w)
  c.fillStyle='#ffffff52';c.rotate(.58);c.fillRect(236,-512,68,1024);c.fillRect(324,-512,20,1024)
 })
 box(vanity,0xf6eeea,0,1.025,.327,2.04,.096,.75,.028)
 for(let s of [-1,1])box(vanity,0xd8d4d2,s*.86,.51,.19,.045,.98,.33)
 for(let i=0;i<3;i++){
  cyl(vanity,[0xe49d9e,0x37383c,0xf4ecdd][i],.45+i*.133,1.205,.32,.052,.265)
  cyl(vanity,white,.45+i*.133,1.355,.32,.026,.04)
 }
 // folded heart sunglasses
 for(let i=0;i<2;i++){
  let g=group(vanity,-.7+i*.35,1.144,.48);g.rotation.x=-.31
  for(let s of [-1,1]){
   ball(g,i?black:0xed8289,s*.074,0,0,.076,.066,.024)
   ball(g,0x443038,s*.074,0,.015,.059,.05,.015)
  }
 }
 function stool(x,z){
  cyl(scene,metal,x,.035,z,.31,.068,.35)
  cyl(scene,metal,x,.33,z,.046,.64)
  cyl(scene,metal,x,.58,z,.234,.066)
  cyl(scene,0xd58692,x,.66,z,.32,.133)
  ball(scene,0xe4a1a5,x,.717,z,.321,.061,.321)
  shadow(scene,x,z,1.24,.86)
 }
 stool(3.03,-.092)
 const people=[]
 for(let side of [-1,1]){
  let girl=side<0, root=group(scene,side*1.39,0,2.18)
  let body=group(root,0,0,0),hair=girl?0x24232a:0x251f23,skin=girl?0xf3c4a1:0xe5b492,top=girl?0xf1e8dc:0x813d54,pants=girl?0x272732:0xadc8e1
  let limbs=[]
  for(let s of [-1,1]){
   let leg=group(body,.117*s,.494,0)
   box(leg,pants,0,-.18,0,.228,.428,.259,.057)
   box(leg,girl?0x343336:0xdad0bc,0,-.409,-.037,.225,.158,.339,.068)
   const arm=group(body,s*.264,.862,0)
   arm.rotation.z=s*.228
   if(girl)box(arm,top,0,-.154,0,.229,.49,.27,.095)
   else for(let i=0;i<3;i++)box(arm,top,0,-.017-.149*i,0,.215,.192,.26,.07)
   ball(arm,skin,0,-.373,0,.083,.102,.098)
   limbs.push({s,leg,arm})
  }
  if(girl)box(body,top,0,.663,0,.607,.655,.467,.126)
  else for(let i=0;i<3;i++)box(body,top,0,.517+i*.178,0,.584,.223,.457,.082)
  box(body,top,0,.46,0,.518,.092,.39,.041)
  ball(body,top,0,.942,.065,.336,.146,.242)
  let head=group(body,0,1.311,-.012)
  ball(head,skin,0,0,0,.381,.373,.38)
  for(let s of [-1,1]){
   ball(head,skin,s*.364,-.042,-.049,.065,.086,.058)
   ball(head,black,s*.131,-.044,-.354,.022,.033,.021)
  }
  ball(head,hair,0,.093,.032,.414,.363,.412)
  ball(head,hair,0,.018,.15,.383,.277,.304)
  for(let s of [-1,1])ball(head,hair,s*.186,.193,-.22,.208,.186,.178)
  if(girl){
   box(head,hair,0,-.175,.136,.82,.786,.634,.272)
   for(let k=-2;k<=2;k++){
    let lock=ball(head,hair,k*.144,-.305,.32-.021*k*k,.127,.373-.019*k*k,.136)
    lock.rotation.z=.09*Math.cos(k*2);lock.rotation.x=-.118
   }
  }else{
   for(let j=0;j<3;j++)for(let k=0;k<10;k++){
    let a=k*Math.PI/5+j*.32,r=[.309,.25,.119][j]
    ball(head,hair,r*Math.cos(a),.105+j*.118+.018*Math.cos(5*a),.024+r*Math.sin(a),.124,.122,.131)
   }
   root.scale.setScalar(1.088)
  }
  people.push({side,root,body,head,limbs,shade:shadow(scene,root.position.x,root.position.z,1.54,.873,.55)})
 }
 let start=0,running=false,prev=0
 const clamp=v=>Math.max(0,Math.min(1,v)), ease=v=>(1-Math.cos(Math.PI*clamp(v)))/2
 function tick(t){
  if(!running)return
  requestAnimationFrame(tick)
  if(!start&&t-prev<83)return
  prev=t
  const ratio=innerWidth/innerHeight,narrow=ratio<.88
  if(camera.aspect!==ratio||canvas.clientHeight!==canvas.height/renderer.getPixelRatio()){
   renderer.setPixelRatio(Math.min(2,devicePixelRatio))
   renderer.setSize(innerWidth,innerHeight,false)
  }
  let dt=start?(t-start)/1000:0
  let z=ease((dt-.46)/1.47)
  camera.aspect=ratio;camera.fov=38;camera.updateProjectionMatrix()
  let dist=Math.max(8.45,6.02/ratio)
  camera.position.set(-.055-.605*z,2.51-.76*z,dist*(1-z)+.94*z)
  camera.lookAt(-.056-.63*z,(narrow?1.65:1.56)+.18*z,1-z*2.5)
  camera.updateMatrixWorld()
  curtains.forEach(g=>g.scale.x=1-.93*ease((dt-.16)/.98))
  people.forEach(({side,root,body,head,limbs,shade},i)=>{
   let progress=ease((dt-i*.17)/1.44),walk=Math.sin(dt*15)*Math.sin(progress*Math.PI)
   root.position.x=side*(narrow?1.012:1.54)*(1-progress)+(-.66+side*.37)*progress
   root.position.z=(narrow?3.05:2.28)*(1-progress)+.12*progress
   root.rotation.y=side*(.39+i*.104)*(1-progress)
   body.position.y= .012*Math.sin(t*.0028+i)+Math.abs(walk)*.086
   head.rotation.z=.03*Math.sin(t*.0021+i*2)
   limbs.forEach(({s,leg,arm})=>{leg.rotation.x=s*walk*.57;arm.rotation.x=-s*walk*.54})
   shade.position.set(root.position.x,.008,root.position.z)
   let a=new T.Vector3(root.position.x,i?2.085:1.878,root.position.z).project(camera)
   labels[i].style.left=(a.x+1)*50+'%';labels[i].style.top=(1-a.y)*50+'%'
  })
  renderer.shadowMap.autoUpdate=!!start;renderer.shadowMap.needsUpdate=!!start||!lamp.shadow.map;renderer.render(scene,camera)
 }
 return {play(enter=false){start=enter?performance.now():0;if(!running){running=true;requestAnimationFrame(tick)}},stop(){running=false}}
}
