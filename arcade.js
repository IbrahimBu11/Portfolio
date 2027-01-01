let raceFrame
function launchGame(id){
 $('screen').hidden=false
 if(id==='race')return race()
 if(!window.localGroove){screen.hidden=true;hint.textContent='Open the packaged Studio preview for Groovebot';return}
 const frame=document.createElement('iframe')
 frame.src='groove/index.html';frame.title='Groovebot';frame.allow='autoplay; fullscreen'
 $('screen').append(frame);frame.focus()
}
$('quit').onclick=()=>{
 cancelAnimationFrame(raceFrame)
 $('screen').querySelector('iframe')?.remove()
 $('screen').hidden=$('play').hidden=$('pad').hidden=true
}
$('play').hidden=$('pad').hidden=true
function race(){
 const c=$('play'),g=c.getContext('2d'),pi=Math.PI*2
 c.hidden=$('pad').hidden=false
 let lane=0,pos=0,prev=0,elapsed=0,done='',target=0
 $('restart').onclick=()=>{cancelAnimationFrame(raceFrame);race()}
 $('lt').onclick=()=>target=-1;$('rt').onclick=()=>target=1
 c.onpointerdown=e=>target=e.offsetX<c.clientWidth/2?-1:1
 // Gridline circuit 02, scaled from the Unity track generator.
 function point(t,l){
  const r=(1+.17*Math.sin(3*t))*2.56+l*.153
  return [450+110*Math.sin(t)*r,238+72*Math.cos(t)*r]
 }
 function path(w,col){
  g.beginPath()
  for(let i=0;i<=256;i++)g.lineTo(...point(i*pi/256,0))
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function car(t,l,color){
  const [x,y]=point(t,l),[a,b]=point(t+.01,l)
  g.save();g.translate(x,y);g.rotate(Math.atan2(b-y,a-x))
  g.fillStyle=color;g.fillRect(-12,-6,24,12);g.fillStyle='#0b1728';g.fillRect(-5,-5,9,10)
  g.fillStyle='white';g.fillRect(9,-5,2,10);g.restore()
 }
 function tick(now){
  const dt=Math.min(.05,(now-prev)/1000);prev=now
  if(target){elapsed+=dt;pos+=dt*.78;lane+=(target-lane)*(1-Math.exp(-dt*15))}
  g.fillStyle='#0a1624';g.fillRect(0,0,900,506)
  path(62,'#e97742');path(56,'#303f51');g.setLineDash([10,12]);path(1,'#9fb1c8');g.setLineDash([])
  for(let i=0;i<6;i++){
   const t=.89+i*pi/6+elapsed*.25,l=i%2?1:-1
   car(t,l,'#ff6248')
   if(Math.abs(Math.sin((pos-t)/2))<.048&&Math.abs(lane-l)<.9)done='Collision · Restart'
  }
  car(pos,lane,'#67f5ff')
  if(pos>=2*pi)done='Finish · '+elapsed.toFixed(2)+' s'
  g.textAlign='center';g.fillStyle='#fff';g.font='36px Anton';g.fillText('GRIDLINE',450,217)
  g.font='16px Inter';g.fillText('Browser demo  /  '+(pos<pi?'Lap 1':'Lap 2'),450,248)
  g.fillStyle='#8dfaff';g.fillText(done||'Dodge the orange cars',450,277)
  if(!done)raceFrame=requestAnimationFrame(tick)
 }
 $('lt').textContent='Inside';$('rt').textContent='Outside';tick(performance.now())
}

