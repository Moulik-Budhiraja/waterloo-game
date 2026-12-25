import {station,televisions} from './things/furniture-interactions/fronts.ts'
import {copy} from './things/localized-text-system/screen.ts'
import {display} from './things/localized-text-system/displays.ts'
import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {lerp,local} from './geo.ts'
import {LIGHT,STEEL} from './mesh.ts'
import {iron} from './west-shell.ts'
import type {Room} from './room.ts'

// Two short original broadcasts for the residence TVs. Drive the screens
// only while the set is on and a viewer is within the room.
function broadcast(g:CanvasRenderingContext2D,channel:number,t:number){
  const rect=(c:string,x:number,y:number,w:number,h:number)=>{
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  const dot=(c:string,x:number,y:number,r:number)=>{
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  const label=(text:string,x:number,y:number,size:number,colour='#fff')=>{
    g.fillStyle=colour;g.font='bold '+size+'px sans-serif';g.fillText(text,x,y)
  }
  if(channel===1){
    rect('#285c51',0,0,512,288)
    rect('#427993',58,48,396,192)
    g.strokeStyle='#fffaea';g.lineWidth=3;g.strokeRect(58,48,396,192)
    g.strokeRect(58,68,396,152);g.strokeRect(153,68,206,152)
    rect('#fffaea',153,142,206,3)
    rect('#27434d',252,46,7,184);rect('#fffaea',252,46,3,184)
    const f=t/1.163,j=Math.floor(f),d=f-j
    const strike=(n:number)=>142+Math.sin(n*1.6123+.335)*61
    for(const k of [0,1]){
      const hold=j+(k===j%2?0:1)
      const y=lerp(strike(hold-2),strike(hold),Math.min(1,(f-hold+1.95)*.605))
      const x=k?475:37,s=k?-1:1
      dot('#153840',x+6,y+12,10)
      rect(k?'#e95d38':'#ffbd45',x-8,y-4,16,17);dot('#eab984',x,y-7,6)
      const hit=Math.max(0,1-Math.abs(f-hold)*4.1)
      dot('#253b48',x+s*(3+hit*13),y+5,7)
      dot('#e6dbad',x+s*(3+hit*13),y+5,5)
    }
    const x=lerp(j%2?456:56,j%2?56:456,d)
    const y=lerp(strike(j),strike(j+1),d)
    const h=d<.69?10+41*d-80.41*d*d:66.4*(d-.69)-107.54*(d-.69)**2
    dot('#24394a',x+2,y+7,3);dot('#f6fd56',x,y+4-h,5)
    rect('#203249',12,13,178,28);label(copy('display.west-tv.waterloo-park'),21,33,18)
  }else{
    const sky=g.createLinearGradient(0,0,0,211)
    sky.addColorStop(0,'#519bc1');sky.addColorStop(1,'#f7e3ae')
    g.fillStyle=sky;g.fillRect(0,0,512,288)
    dot('#fce3aa',378,59,26)
    for(let j=0;j<15;j++){
      const h=39+23*Math.sin(j*8.441)+29*(j%4===0?1:0),x=j*37
      rect(j%3?'#627c90':'#917467',x,177-h,36,h)
      for(let i=1;i<h/9;i++)rect('#36485b',x+2,177-h+9*i,31,4)
    }
    rect('#709841',0,174,512,114)
    for(let j=0;j<20;j++){
      const x=j*27,y=162+Math.sin(j*4.245)*11
      rect('#485241',x-2,y,4,35)
      dot(j%2?'#3a643c':'#3b773d',x,y,17)
    }
    const dark='#21364a',blue='#0864aa'
    rect('#d9d0c0',0,216,512,21);rect(dark,0,220,512,4)
    for(const x of [116,399])rect('#606777',x,119,4,121)
    rect('#4c5561',0,126,512,2)
    const u=538-(t*93)%953
    for(let i=0;i<5;i++){
      const x=u+74*i
      rect('#b8c3c3',x-3,164,79,51)
      rect('#eae9e2',x,159,73,58)
      rect(blue,x,161,73,5);rect(blue,x,201,73,13)
      rect(dark,x+3,169,68,27)
      for(const k of [8,46]){
        rect('#254967',x+k,168,16,41)
        rect('#98b4c7',x+1+k,171,13,21)
        dot('#343e45',x+k+6,217,5)
      }
    }
    label(copy('display.west-tv.ion'),u+25,212,12)
    rect('#094777',21,233,255,39);label(copy('display.west-tv.university-of-waterloo'),32,260,21)
  }
}
export function television(r:Room,x:number,z:number,a:number,w:number,y=1.648){
  const {m}=r,h=w*9/16
  m.frame(x,0,z,a,()=>{
    m.box(0,y,0,w+.083,h+.081,.093,iron,STEEL)
    m.face(0,y,.051,w,h,0x191c25)
    m.box(w*.447,y-h*.5-.02,.048,.019,.006,.016,0xd43e35,LIGHT)
    m.box(0,.661,0,.915,.044,.349,iron,STEEL)
    for(let i=0;i<2;i++)m.box(.075*i,.733+i*.066,0,.453-i*.033,.064,.319,0x1b1c21)
  })
  r.block(x,z,w+.082,.15,a,y+h*.5,true)
  const [u,v]=r.world(...local(x,z,a,0,.414))
  let channel=0,time=0,stamp=-1
  let screen:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>|undefined,ctx:CanvasRenderingContext2D|undefined
  const control=station(r,'tv',r.world(...local(x,z,a,0,.16)),r.yaw+a,.799)
  const q=r.activity.interact(u,r.y,v,words('west-tv.action.turn-on-the-tv'),note=>{
    setChannel((channel+1)%3)
    note(channel?741:403,.033,.061,0)
  },2.357)
  control.point=q;control.channel=setChannel;televisions.set(q,control)
  function setChannel(n:number){
    control.state.channel=channel=n
    relabel(q,words((['west-tv.action.turn-on-the-tv','west-tv.action.change-the-channel','west-tv.action.turn-off-the-tv'] as const)[channel]))
    if(channel&&!screen&&typeof document!=='undefined'){
      const c=document.createElement('canvas')
      c.width=512;c.height=288
      ctx=c.getContext('2d',{alpha:false})!
      const map=new T.CanvasTexture(c)
      display(map,()=>{
        if(channel&&ctx&&stamp>=0){broadcast(ctx,channel,stamp);map.needsUpdate=true}
      })
      map.colorSpace=T.SRGBColorSpace
      const [px,pz]=local(x,z,a,0,.058)
      screen=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
      screen.name='Residence TV'
      screen.position.set(px,y,pz);screen.rotation.y=a
      r.group.add(screen)
      r.cleanup.push(()=>{map.dispose();screen!.material.dispose()})
    }
    if(screen)screen.visible=!!channel
    stamp=-1
  }
  q.repeat=true
  r.activity.animate((dt,p)=>{
    time+=dt
    if(!channel||!screen||!ctx||time-stamp<1/23||Math.hypot(p.x-u,p.z-v)>15)return
    stamp=time;broadcast(ctx,channel,time)
    screen.material.map!.needsUpdate=true
  })
}
