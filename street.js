const tour=$('tour'),home=$('home'),intro=document.querySelector('.intro')
let calm=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let current=0,progress=0,draw,dirty=true
let flight
function go(n){
 if(flight||modal.open)return
 const from=progress,to=n===8?1:n+1,jump=Math.abs(to-from)>1
 if(from===to)return
 if(calm||!draw){progress=to;sync();draw?.();return}
 flight={from,to,jump,start:performance.now(),duration:jump?560:from&&to?1450:960}
 home.classList.add('moving')
 dirty=true;draw()
}
function advance(time){
 if(!flight)return progress
 const {from,to,jump,start,duration}=flight,t=clamp((time-start)/duration)
 if(t>=.5&&progress!==to){progress=to;sync()}
 if(jump)$('veil').style.opacity=String(Math.sin(Math.PI*t)**2)
 if(t>=1){flight=null;home.classList.remove('moving');$('veil').style.opacity='0'}
 else dirty=true
 return jump?progress:from+(to-from)*t*t*t*(10+t*(-15+6*t))
}
$('leave').onclick=()=>go(-1)
addEventListener('keydown',e=>{
 if(e.repeat||modal.open||scrollY>40)return
 if(e.key==='ArrowRight')go(progress)
 if(progress&&e.key==='ArrowLeft')$('back').click()
 if(progress&&e.key==='Escape')go(-1)
})

$('walk').onclick=()=>go(0)
$('next').onclick=()=>go(progress<.55?0:current+1)
$('back').onclick=()=>go(current?current-1:7)
$('watch').onclick=()=>openProject(0,'video')
$('feature').onclick=$('details').onclick=()=>openProject(current,covers[current])
const route=document.createElement('div')
route.className='route'
route.setAttribute('role','group')
route.setAttribute('aria-label','Jump to project')
const stops=projects.slice(0,8).map((project,i)=>{
 const button=document.createElement('button')
 button.title=project.title
 button.setAttribute('aria-label',project.title)
 button.type='button'
 button.onclick=()=>go(i)
 route.append(button)
 return button
})
$('back').after(route)
let shown=-2
function sync(){
 const start=progress<.5
 current=Math.max(0,Math.round(progress)-1)
 const selected=start?-1:current
 if(shown!==selected){
  shown=selected
  stops.forEach((button,i)=>button.setAttribute('aria-current',String(i===selected)))
 }
 const p=projects[current]
 document.body.classList.toggle('playing',!start)
 intro.hidden=!start
 intro.style.opacity=1-smooth(progress*2)
 $('stop').hidden=start
 $('stop').style.opacity=smooth((Math.abs(progress-Math.round(progress))-.48)/-.34)
 home.classList.toggle('left',current%2===1)
 $('number').textContent='Project 0'+(current+1)
 $('game').textContent=$('feature').textContent=p.title
 $('genre').textContent=p.shortDesc
 $('count').innerHTML='<b>0'+(current+1)+'</b> / 08'
 if(!draw)$('scene').style.backgroundImage='url('+covers[current]+'.webp)'
 dirty=true
}
addEventListener('scroll',()=>{if(scrollY<tour.offsetHeight){dirty=true;draw?.()}},{passive:true})
addEventListener('resize',sync)
sync()
function buildStreet(T){
 const compact=matchMedia('(max-width: 850px), (pointer: coarse)').matches
 const canvas=$('world'),r=new T.WebGLRenderer({canvas,antialias:!compact && screen.width*screen.height*devicePixelRatio**2<3000000,powerPreference:'default'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.08,105)
 const fog=0x625c68
 scene.background=new T.Color(fog)
 scene.fog=new T.FogExp2(fog,.047)
 const loader=new T.TextureLoader(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
 let seed=145
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function texture(name){
  const t=loader.load(window.offline?.[name]||window.offline?.[parseInt(name)]||name,invalidate)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
 }
 const basic=(color,map=null)=>new T.MeshBasicMaterial({color,map})
 const steel=new T.MeshLambertMaterial({color:0x27313e})
 const dark=basic(0x090f18),red=basic(0xff2838),warm=basic(0xffdda6),ice=basic(0xdafaff)
 function surface(name,x,y,color){
  const map=texture(name+'.jpg')
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(x,y)
  return new T.MeshLambertMaterial({map,color})
 }
 const brick=surface('red_brick_03',3,3,0x9998ab),cement=surface('concrete_wall_004',3,3,0x838995),rust=surface('rusty_metal_02',1,1,0x817574)
 function put(parent,geo,m,x,y,z,w,h,d=1){
  const obj=new T.Mesh(geo,m)
  obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj
 }
 const box=(...args)=>put(args[0],cube,...args.slice(1))
 const block=(...args)=>box(scene,...args)
 const light=(color,power,range,x,y,z)=>{
  const l=new T.PointLight(color,power,range);l.position.set(x,y,z);scene.add(l);return l
 }
 scene.add(new T.HemisphereLight(0xaecffa,0x39465b,1.04))
 const moon=new T.DirectionalLight(0xc3ddff,1.3);moon.position.set(5,10,-4);scene.add(moon)
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h
  fn(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
 }
 const halo=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'white');g.addColorStop(.18,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 function glow(parent,x,y,z,color,w,h=w){
  const s=new T.Sprite(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,depthWrite:false}))
  s.scale.set(w,h,1);s.position.set(x,y,z);parent.add(s);return s
 }
 const windows=basic(0xffffff,paint(256,512,c=>{
  c.fillStyle='#0c1420';c.fillRect(0,0,256,512)
  for(let x=4;x<250;x+=16)for(let y=4;y<505;y+=23){
   c.fillStyle=rand()<.12?(rand()<.4?'#fdb77c':'#8eaccd'):'#192534';c.fillRect(x,y,10,13)
  }
 }))
 const panels=[],fires=[],lamps=[]

 const graphite=dark

 const skyline=paint(768,512,c=>{
  const grad=c.createLinearGradient(0,0,0,512)
  grad.addColorStop(0,'#030914');grad.addColorStop(.8,'#314964');grad.addColorStop(1,'#586781')
  c.fillStyle=grad;c.fillRect(0,0,768,512)
  const cloud=document.createElement('canvas'),ctx=cloud.getContext('2d')
  for(let n=8;n<=256;n*=2){
   cloud.width=n;cloud.height=n
   for(let i=0;i<n*n;i++){
    const v=rand()*255
    ctx.fillStyle='rgb('+v+','+v+','+v+')';ctx.fillRect(i%n,i/n|0,1,1)
   }
   c.globalAlpha=.27*Math.pow(8/n,.54)
   c.drawImage(cloud,0,0,768,512)
  }
  c.globalAlpha=1
  for(let i=0;i<36;i++){
   let x=i*23,w=16+rand()*39,h=20+rand()*167
   c.fillStyle=i%2?'#263952':'#1e3247';c.fillRect(x,512-h,w,h)
   for(let a=3;a<w;a+=5)for(let b=5;b<h;b+=7)if(rand()>.62){
    c.fillStyle=rand()<.16?'#ab8271':'#536e87';c.fillRect(x+a,512-b,2.4,2.8)
   }
   if(i%4===0){c.fillStyle='#182b3e';c.fillRect(x+8,482-h,1,32);c.fillStyle='#ff505a';c.fillRect(x+7,480-h,3,3)}
  }
  const fogLayer=c.createLinearGradient(0,235,0,388)
  fogLayer.addColorStop(0,'#625c6830');fogLayer.addColorStop(.6,'#625c68aa');fogLayer.addColorStop(1,'#625c68')
  c.fillStyle=fogLayer;c.fillRect(0,0,768,512)

 })
 const mist=glow(scene,0,2,0,0xffc198,23,12)
 mist.material.opacity=.44
 const sky=put(scene,plane,new T.MeshBasicMaterial({map:skyline,fog:false}),0,20,0,205,64)

 function wire(a,b,depth){
  const mid=a.clone().lerp(b,.5);mid.y-=depth
  const line=new T.QuadraticBezierCurve3(a,mid,b)
  scene.add(new T.Mesh(new T.TubeGeometry(line,10,.021,3),dark))
 }
 const drum=new T.CylinderGeometry(.41,.41,1,14)
 const tin=basic(0xffffff,paint(512,512,c=>{
  for(let x=0;x<512;x++){
   const a=35+Math.cos(x*.393)*9+rand()*7
   c.fillStyle='rgb('+a+','+(a+7)+','+(a+13)+')';c.fillRect(x,0,1,512)
  }
  for(let i=0;i<2000;i++){c.fillStyle=rand()<.5?'#140e0a26':'#ac70561a';c.fillRect(rand()*512,rand()*512,rand()*5,rand()*85)}
  for(let y of [12,252,499])for(let x=6;x<512;x+=32){c.fillStyle='#101519';c.fillRect(x,y,3,4)}
 }))
 const wood=new T.MeshLambertMaterial({color:0x473532})
 const amber=basic(0xffbc6c),bulb=basic(0xfff1bf)
 const globe=new T.SphereGeometry(.065,5,3)

 function bulbAt(x,y,z){
  put(scene,globe,bulb,x,y,z,1,1)
  put(scene,soft,bloom,x,y-.04,z+.08,2.3,2.3)
 }
 const signs=['NANOCRY  //  ARCADE','SACRED TAILS','♦  CARD ROOM  ♦','DALEELA   /   TRANSIT','FUNNY SHOOTER','WESTERN SALOON','KARATE   DOJO','K–9   PRECINCT']
 const atlas=basic(0xbbbcc9,texture('workshops.jpg'))
 const tiles=Array.from({length:4},(_,i)=>{
  const geo=new T.PlaneGeometry()
  const uv=geo.attributes.uv
  for(let n=0;n<4;n++)uv.setXY(n,(i%2)*.5+.006+uv.getX(n)*.488,(i<2?.5:0)+.006+uv.getY(n)*.488)
  return geo
 })
 const pipe=new T.CylinderGeometry(1,1,1,8)
 const trim=new T.MeshLambertMaterial({color:0x96806b})
 const timber=surface('rusty_metal_02',3,1,0x997455)
 const palette=[0xff5531,0xffb157,0xff4786,0x44e2dc,0xffcc39,0xff9741,0xf64429,0x64beff]
 const hues=palette.map(color=>basic(color))
 const diode=new T.SphereGeometry(.058,5,3)
 const face=(side,x,y,z,id,w,h)=>put(scene,tiles[id],atlas,side*x,y,z,w,h).rotation.y=-side*Math.PI/2
 const bloom=new T.MeshBasicMaterial({map:halo,color:0xffbe77,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const soft=new T.PlaneGeometry()
 bloom.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.a*=1.-smoothstep(10.,29.,vFogDepth);')
 }
 function decorate(g,j){
  const accent=hues[j],base=[steel,wood,dark,cement,steel,timber,wood,steel][j]
  const beam=(m,x,y,z,w,h,d,angle=0)=>{const o=box(g,m,x,y,z,w,h,d);o.rotation.z=angle;return o}
  const dot=(x,y,z,m=bulb)=>put(g,diode,m,x,y,z,1,1)
  const post=(m,x,y,z,r,h)=>put(g,pipe,m,x,y,z,r,h,r)
  const rail=(m,y,z,w,r)=>post(m,0,y,z,r,w).rotation.z=Math.PI/2
  const lantern=(x,y)=>{
   post(dark,x,y+.48,.64,.025,.65)
   put(g,globe,accent,x,y,.64,3.7,5.6,3.7)
   for(const d of [-1,1])post(wood,x,y+d*.33,.64,.14,.08)
   put(g,soft,bloom,x,y,.92,1.6,1.8)
  }
  beam(j%2?brick:cement,0,-.18,-1.58,7.54,5.6,3)
  beam(dark,0,0,0,6.86,3.95,.12)
  for(const x of [-3.55,3.55]){
   post(base,x,-.13,.17,.2,5.68)
   for(const y of [-2.63,-1.99,1.91,2.46])post(trim,x,y,.17,.224,.08)
   beam(base,x,-.11,-.04,.5,5.66,.24)
  }
  for(let k=0;k<15;k++)beam(j===0||j===7?tin:base,k*.49-3.43,-2.44,.02,.47,.93,.12)
  beam(base,0,-1.97,.17,7.56,.2,.55)
  beam(rust,0,-2.8,.12,7.52,.24,.32)
  for(const x of [-3.54,3.54])post(steel,x,-2.69,.17,.27,.46)
  rail(trim,-1.85,.42,7.5,.036)
  beam(base,0,2.39,-.04,7.38,1.47,.34)
  const sign=paint(1024,192,c=>{
   const col='#'+palette[j].toString(16)
   const bg=c.createLinearGradient(0,0,0,192)
   bg.addColorStop(0,'#090d15');bg.addColorStop(.48,['#451719','#482917','#35172e','#0a3939','#463817','#4a2a1c','#480f0e','#112f4b'][j]);bg.addColorStop(1,'#100e12')
   c.fillStyle=bg;c.fillRect(0,0,1024,192)
   for(let n=0;n<8000;n++){c.fillStyle=n%2?'#ffffff10':'#0003';c.fillRect(rand()*1024,rand()*192,rand()*3,rand()*3)}
   c.strokeStyle=col;c.lineWidth=3;c.strokeRect(12,12,1000,168)
   c.font=['116px Anton','bold 98px Georgia','bold 98px Georgia','100px Anton','italic 110px Anton','bold 105px Georgia','106px Anton','102px Anton'][j]
   c.fillStyle=c.shadowColor=col;c.shadowBlur=8;c.textAlign='center';c.textBaseline='middle'
   c.fillText(signs[j],512,104,912)
  })
  const w=[5.95,5,6.32,5.5,6,6.6,4.9,5.8][j]
  const signHeight=j===5?2.88:j===4?2.76:2.6
  beam(base,0,signHeight,.23,w+.18,1.18,.24)
  put(g,plane,basic(0xffffff,sign),0,signHeight,.36,w,1.09)
  const aura=glow(g,0,2.55,.49,palette[j],w+1,2.6);aura.material.opacity=.32
  switch(j){
   case 0: // Industrial arcade with a projecting lightbox and conduit
    for(let i=0;i<3;i++)rail(i===1?accent:steel,3.27+i*.095,.24,7.62-i*.4,.044)
    for(const t of [-1,1]){
     for(let k=0;k<5;k++)beam(accent,t*(3.16+.1*k),2.58,.4,.057,.77,.08,-.22)
     for(let k=0;k<3;k++)post(k===1?accent:steel,t*(3.34+k*.13),0,.38,.042,3.66)
     beam(steel,t*3.3,1.58,.71,.12,1.15,.16,-t*.62)
    }
    for(let k=0;k<26;k++)beam(tin,k*.3-3.75,1.99,.74,.296,.088,1.58).rotation.x=.09
    rail(bulb,1.89,1.49,7.74,.032)
    break
   case 1: // Shrine gate
    for(const t of [-1,1]){lantern(t*3.06,2.28);post(wood,t*3.52,.1,.23,.21,6.4)}
    for(let k=-16;k<=16;k++){
     const h=3.19+.52*(k/16)**4
     beam(wood,k*.25,h,.32,.27,.19,1.63)
     post(steel,k*.25,h+.13,.32,.14,1.72).rotation.x=Math.PI/2
    }
    rail(amber,3.1,.73,6.1,.035)
    break
   case 2: // Theatre marquee
    for(let n=0;n<31;n++){
     const x=n*.24-3.6,y=3.21+.61*(1-x*x/13)
     beam(dark,x,y-.27,.17,.25,.72,.26)
     dot(x,y,.39);dot(x,1.95,.64)
    }
    for(const t of [-1,1])for(let n=0;n<17;n++)dot(t*3.45,n*.25-2,.44)
    beam(steel,0,1.94,.29,7.57,.19,.58)
    break
   case 3: // Glazed transit canopy
    for(let i=0;i<3;i++)rail(i===1?accent:steel,3.21+i*.094,.27,7.9,.05)
    for(let k=-6;k<=6;k++)beam(steel,k*.58,2,.7,.045,.07,1.46).rotation.x=.12
    for(const x of [-3.45,3.45]){post(accent,x,0,.42,.047,3.9);post(trim,x+.09,0,.42,.046,3.9)}
    rail(accent,1.91,1.4,7.22,.05)
    break
   case 4: // Scalloped carnival awning
    for(let n=-9;n<=9;n++){
     const m=n%2?red:warm
     beam(m,n*.4,2.02,.65,.402,.06,1.4).rotation.x=.26
     put(g,pipe,m,n*.4,1.83,1.3,.199,.07,.199).rotation.x=Math.PI/2
    }
    for(let k=-5;k<=5;k++)dot(k*.62,3.26,.35,accent)
    break
   case 5: // Stepped saloon parapet and timber porch
    for(let n=-12;n<=12;n++){
     const h=Math.abs(n)<6?.92:Math.abs(n)<10?.55:.26
     beam(timber,n*.3,3.09+h/2,.08,.29,h,.24)
    }
    beam(timber,0,1.93,.71,7.98,.16,1.66)
    for(const t of [-1,1]){
     beam(timber,3.53*t,-.5,1.28,.21,4.95,.22)
     beam(timber,3.13*t,1.42,1.28,.14,1.24,.17,-t*.8)
    }
    break
   case 6: // Dojo
    for(const t of [-1,1]){
     lantern(2.94*t,2.32);lantern(3.57*t,2.32)
     beam(tin,1.99*t,3.6,.12,4.21,.22,1.72,-t*.19)
     beam(wood,1.99*t,3.47,.97,4.26,.15,.14,-t*.19)
    }
    for(let n=-7;n<=7;n++)beam(wood,n*.49,-2.44,.21,.06,.82,.1)
    break
   case 7: // K9 precinct
    for(let n=-3;n<=3;n++)beam(steel,n,3.37,.03,.95,.44,.46)
    for(const t of [-1,1]){
     post(steel,t*3.45,.35,.22,.24,6.6)
     post(t<0?red:accent,t*3.45,3.76,.22,.18,.26)
     for(let n=0;n<7;n++)beam(trim,t*3.45,n*.5-1.5,.43,.43,.044,.08)
    }
    rail(accent,1.97,.39,7.61,.046)
  }
 }

 for(let j=-1;j<=8;j++){
  const z=-j*22,s=j%2?-1:1
  for(const side of [-1,1]){
   for(let k=0;k<4;k++){
    const at=z+5.5*k-8.25,h=3.45+rand()*1.1+(rand()>.4?2.6:0),x=5.35+rand()*.65
    block(k%2?brick:cement,side*(x+2),h/2,at,4,h,5.53)
    block(tin,side*(x+1.5),h+.06,at,5.6,.14,5.8).rotation.z=side*.074
    if(k===1||(side!==s&&k>0)){
    block(dark,side*(x-.38),3,at,1.5,.095,5.5).rotation.z=side*.2
    block(wood,side*(x-.99),1.38,at-2.39,.12,2.8,.12)
    }
    const first=rand()<.5?0:1
    for(let n=0;n<2;n++){
     const zz=at+(n?1.37:-1.37)
     face(side,x-.04,1.51,zz,n?(rand()>.38?2:3):first,2.73,2.87)
     if(h>5)face(side,x-.025,3.1+(h-3.1)/2,zz,rand()>.58?2:3,2.72,h-3.1)
    }
    put(scene,pipe,steel,side*(x-.18),h/2,at+2.64,.079,h,.079)
    for(let i=0;i<3;i++)block(trim,side*(x-.19),.4+i*1.43,at+2.64,.185,.047,.185)
    block(wood,side*(x-.11),1.47,at,.19,2.94,.09)
    block(steel,side*(x-.13),.16,at,.31,.19,5.5)
    if(k===1)put(scene,drum,steel,side*(x+1),h+.98,at,2.45,1.75,2.45)
    if(k%2)block(windows,side*(14+rand()*10),5,at,6,9+rand()*12,6)
   }
   block(cement,side*5.48,.016,z,2.5,.16,22)
   block(wood,side*4.98,3.6,z+4,.17,7.2,.17)
   for(let y of [5.7,6.65])block(wood,side*4.98,y,z+4,1.72,.11,.14)
   for(let k=0;k<5;k++){
    const x=side*(4.3+.32*k)
    wire(new T.Vector3(x,6.75,z+4),new T.Vector3(x,6.75,z-18),2.3+rand()*3)
   }
  }
  for(let k=0;k<3;k++)wire(new T.Vector3(-4.98,6.7,z+4),new T.Vector3(4.98,5.85,z+4-k*1.5),1+k*.68)
  for(let offset of [5.3,-4]){
   const a=new T.Vector3(-5.6,5.45,z+offset-2),b=new T.Vector3(5.6,5.8,z+offset)
   wire(a,b,2.42)
   for(let k=1;k<10;k++){
    const t=k/10,p=a.clone().lerp(b,t)
    p.y-=4.84*t*(1-t)
    block(dark,p.x,p.y-.075,p.z,.057,.15,.057)
    bulbAt(p.x,p.y-.18,p.z)
   }
  }
  if(j<0||j>7)continue
  const g=new T.Group();g.position.set(s*3.96,2.38,z);g.rotation.y=-s*.88;scene.add(g)
  g.scale.setScalar(.8)
  decorate(g,j)
  const panel=put(g,plane,basic(0xffffff,texture(covers[j]+'.webp')),0,0,.084,6.46,3.64)
  panel.userData.id=j;panels.push(panel)
  const caption=paint(768,432,c=>{
   c.scale(.75,.75)
   const grad=c.createLinearGradient(0,290,0,576);grad.addColorStop(0,'transparent');grad.addColorStop(1,'#03060bf7')
   c.fillStyle=grad;c.fillRect(0,0,1024,576)
   c.fillStyle='#ff303b';c.fillRect(j%2?340:42,439,10,96)
   c.fillStyle='white';c.font='86px Anton, Impact';c.fillText(projects[j].title.toUpperCase(),j%2?374:76,525,610)
  })
  const mat=basic(0xffffff,caption);mat.transparent=true
  put(g,plane,mat,0,0,.101,6.46,3.64)
  const bx=s*3.78,bz=z+3.94
  if(j===0||j===4||j===5){
  put(scene,drum,rust,bx,.55,bz,1,1.1,1)
  for(const y of [.14,.78,1.09])put(scene,drum,steel,bx,y,bz,1.04,.06,1.04)
  }
  const fire=new T.Group();scene.add(fire);fire.position.set(bx,1.11,bz)
  fire.userData.fire=true
  glow(fire,0,.28,0,0xff5208,3.1)
  const flame=new T.ShaderMaterial({
   uniforms:{clock:{value:j*7}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;uniform float clock;
   float hash(vec2 p){return fract(sin(dot(p,vec2(43.54,91.7)))*15637.21);}
   float noise(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+1.),f.x),f.y);}
   void main(){
    vec2 p=vec2(v.x*2.-1.,v.y);
    float n=noise(vec2(p.x*3.,p.y*4.-clock*3.));
    p.x+=p.y*(n-.5)*.76;
    float f=.69-abs(p.x)-p.y*.92+(n-.5)*.63+.25*noise(p*12.-vec2(0.,clock*5.));
    float a=smoothstep(.01,.24,f)*(1.-smoothstep(.72,1.,p.y));
    gl_FragColor=vec4(1.,.18+.82*smoothstep(.08,.61,f),.04+.39*smoothstep(.29,.7,f),a);
   }`
  })
  const sheet=put(fire,plane,flame,0,.47,0,1.08,1.02)
  const points=[]
  for(let k=0;k<18;k++)points.push(rand()*.64-.32,rand()*1.98,rand()*.42)
  const sparks=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0xffcc76,size:.026}))
  fire.add(sparks)
  fire.userData.animate=(t,angle)=>{
   sheet.rotation.y=angle
   flame.uniforms.clock.value=t*.001+j*7
   sparks.position.y=.32+.24*Math.sin(t*.004+j)
   sparks.rotation.y=t*.00038
  }
  fires.push(fire)
  const aura=glow(fire,0,.55,.19,0xff8738,4.4)
  aura.material.opacity=.42
  const shadow=new T.MeshBasicMaterial({map:halo,color:0x080609,transparent:true,depthWrite:false})
  if(j===0||j===4||j===5){
  const base=put(scene,plane,shadow,bx,.012,bz,3.1,2.6)
  base.rotation.x=-Math.PI/2
  }
  for(let k=0;k<6;k++){
   const x=-s*4.1,zz=z-1.8*k
   put(scene,drum,graphite,x,.48,zz,.28,.96,.28)
   put(scene,drum,steel,x,.94,zz,.29,.09,.29)
   put(scene,drum,ice,x,.82,zz,.29,.06,.29)
  }
 }
 for(let k=0;k<3;k++)lamps.push([light(0xff500c,28,7,0,0,0),light(0xffbe84,74,12,0,0,0),light(0xff9b69,21,6,0,0,0)])
 // Combine static meshes by material and street section. Distant sections
 // can be skipped in both camera passes without changing the nearby geometry.
 scene.updateMatrixWorld(true)
 const batches=[],groups=new Map()
 scene.traverse(mesh=>{
  if(!mesh.isMesh||mesh.geometry===plane||mesh.parent.userData.fire)return
  const key=mesh.material.uuid+':'+Math.round(mesh.matrixWorld.elements[14]/44)
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(mesh)
 })
 for(const items of groups.values()){
  const attributes={position:[],normal:[],uv:[]},indices=[]
  for(const obj of items){
   const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
   const start=attributes.position.length/3
   for(const name in attributes)attributes[name].push(...geo.attributes[name].array)
   for(const index of geo.index.array)indices.push(start+index)
   obj.removeFromParent()
   geo.dispose()
  }
  const merged=new T.BufferGeometry()
  for(const name in attributes)merged.setAttribute(name,new T.Float32BufferAttribute(attributes[name],name==='uv'?2:3))
  merged.setIndex(indices)
  const batch=new T.Mesh(merged,items[0].material)
  merged.computeBoundingBox()
  batches.push(batch)
  scene.add(batch)
 }
 const asphalt=texture('asphalt_02.jpg')
 asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping
 const mirror=new T.WebGLRenderTarget(512,512),size=new T.Vector2()
 const wet=new T.ShaderMaterial({
  uniforms:{reflection:{value:mirror.texture},road:{value:asphalt},size:{value:size}},
  vertexShader:'varying vec3 pos;void main(){pos=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}',
  fragmentShader:`varying vec3 pos;uniform sampler2D reflection,road;uniform vec2 size;
  void main(){
   vec2 uv=gl_FragCoord.xy/size;
   float grain=texture2D(road,pos.xz*.145).r;
   float puddle=texture2D(road,pos.xz*.049).r;
   vec2 p=vec2(uv.x,1.-uv.y)+vec2(grain-.12,puddle+grain-.24)*vec2(.044,.16);
   vec3 col=texture2D(reflection,p).rgb;
   col+=texture2D(reflection,p+vec2(.003,.009)).rgb+texture2D(reflection,p-vec2(.003,.009)).rgb;
   float depth=length(cameraPosition-pos);
   float shop=clamp(floor(.5-pos.z/22.),0.,7.);
   float side=1.-2.*mod(shop,2.);
   vec2 local=vec2(side*pos.x,pos.z+22.*shop);
   float fire=1.-step(.5,min(abs(shop),min(abs(shop-4.),abs(shop-5.))));
   vec2 d=local-vec2(3.78,3.94);
   float heat=fire*exp(-dot(d*d,vec2(.57,.14)));
   col+=vec3(1.,.38,.094)*heat*(.39+grain*3.);
   float occlusion=1.-.83*smoothstep(2.65,3.4,local.x-local.y*.79)*(1.-smoothstep(2.3,3.4,abs(local.y)));
   col*=occlusion*(1.-.6*smoothstep(3.5,4.25,abs(pos.x)));
   gl_FragColor=vec4(mix(col*(.048+.19*smoothstep(.03,.22,puddle))+vec3(.12,.18,.28)*grain,vec3(.124,.109,.14),smoothstep(9.,40.,depth)),1.);
   #include <colorspace_fragment>
  }`
 })
 const ground=put(scene,plane,wet,0,0,-82,20,220);ground.rotation.x=-Math.PI/2
 const ray=new T.Raycaster()
 function hit(e){
  const rect=canvas.getBoundingClientRect()
  ray.setFromCamera({x:e.clientX/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},cam)
  return ray.intersectObjects(panels,false)[0]?.object
 }
 let down
 canvas.onpointerdown=e=>{down=[e.clientX,e.clientY]}
 canvas.onpointercancel=()=>down=null
 canvas.onpointerup=e=>{
  if(!down||flight||e.button!==0)return
  const dx=e.clientX-down[0],dy=e.clientY-down[1];down=null
  if(Math.abs(dy)>35)return
  if(Math.abs(dx)>48){if(dx>0&&progress)$('back').click();else go(progress);return}
  const id=hit(e)?.userData.id
  if(progress&&id===current)openProject(id,covers[id])
  else if(!progress)go(0)
  else if(id!=null)go(id)
  else if(e.clientX<innerWidth*.28)$('back').click()
  else go(progress)
 }
 let quality=1,slow=0,fast=0
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  r.setPixelRatio(Math.min(devicePixelRatio,compact?1.35:1.5,Math.sqrt((compact?780000:1650000)/(w*h)))*quality);r.setSize(w,h,false);r.getDrawingBufferSize(size)
  const ratio=Math.min(compact?.28:.38,512/w,360/h)*quality
  mirror.setSize(Math.ceil(w*ratio),Math.ceil(h*ratio))
  cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true
 }
 resize();addEventListener('resize',resize)
 let last=-100,travel=progress,active=false,previousMoving=false
 function render(time){
  if(scrollY>=tour.offsetHeight||modal.open||document.hidden){
   active=false
   previousMoving=false
   return
  }
  if(!dirty && (calm||compact||quality<.8||time-last<115)){
   previousMoving=false
   if(calm||compact||quality<.8){active=false;return}
   // Only animate distant fire at low frequency while the camera rests.
   active=false
   clearTimeout(idle)
   idle=setTimeout(wake,120)
   return
  }
  const moving=dirty,elapsed=time-last
  if(previousMoving&&moving&&elapsed>0&&elapsed<500){
   slow=elapsed>28?slow+1:0;fast=elapsed<21?fast+1:0
   if(slow>=8&&quality>.7){quality=Math.max(.7,quality-.15);slow=0;resize()}
   if(fast>=150&&quality<1){quality=Math.min(1,quality+.15);fast=0;resize()}
  }
  previousMoving=moving;last=time;dirty=false
  travel=advance(time)
  const small=canvas.clientWidth<=900,far=small?Math.max(8,6.9/cam.aspect):Math.max(7.35,11.4/cam.aspect)
  const i=Math.min(7,Math.floor(travel)),u=travel-i,s=i%2?-1:1
  const heading=small?Math.atan2(3.96,far):.29
  const a=i?-s*heading:(small?Math.atan2(3.96,far+2):.06)
  const yaw=a+(s*heading-a)*u*u*(3-2*u)
  const z=far-22*(travel-1)-(i===0?(1-u)*(22-(small?2:3.4)):0)
  cam.position.set(-s*Math.sin(u*Math.PI)*.46,1.68+.045*Math.sin(u*Math.PI)**2,z)
  const pitch=small?-.14:.035
  cam.rotation.set(pitch,-yaw,0,'YXZ')
  mist.position.z=z-21;sky.position.set(0,20,z-51)
  for(let k=0;k<8;k++){
   const fire=fires[k],d=Math.abs(z-fire.position.z)
   fire.visible=d<32&&(k===0||k===4||k===5)
   if(fire.visible)fire.userData.animate(time,-yaw)
   fire.scale.y=.93+.11*Math.sin(time*.012+k)+.08*Math.cos(time*.033)
   if(k>=Math.min(6,Math.max(1,current))-1&&k<=Math.min(6,Math.max(1,current))+1){
    const [flame,lamp,neon]=lamps[k-Math.min(6,Math.max(1,current))+1]
    flame.position.copy(fire.position);flame.intensity=fire.visible?38*fire.scale.y:0
    lamp.position.set(k%2?3.6:-3.6,5.9,6-22*k)
    neon.color.setHex(palette[k]);neon.intensity=34;neon.position.set(k%2?-3.4:3.4,3.7,1.7-22*k)
   }
  }
  for(const batch of batches){
   const bounds=batch.geometry.boundingBox
   batch.visible=bounds.max.z>z-48 && bounds.min.z<z+4
  }

  if(moving){
  ground.visible=false;cam.position.y*=-1;cam.rotation.x=-pitch
  r.setRenderTarget(mirror);r.render(scene,cam)
  ground.visible=true;cam.position.y*=-1;cam.rotation.x=pitch
  r.setRenderTarget(null)
  }
  r.render(scene,cam)
  requestAnimationFrame(render)
 }
 let idle
 function wake(){
  clearTimeout(idle)
  if(!active){active=true;requestAnimationFrame(render)}
 }
 function invalidate(){dirty=true;wake()}
 for(const event of ['scroll','resize','pageshow'])addEventListener(event,wake,{passive:true})
 document.addEventListener('visibilitychange',invalidate)
 modal.addEventListener('close',invalidate)
 wake()
 return wake
}
document.fonts.ready.then(()=>{
 try{draw=buildStreet(THREE)}catch(error){console.warn(error);$('world').hidden=true;sync()}
})

