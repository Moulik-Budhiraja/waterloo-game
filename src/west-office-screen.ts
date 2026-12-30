import {ref} from './things/localized-text-system/index.ts'
import {copy,phrase} from './things/localized-text-system/screen.ts'
import {display as track,skyLabel} from './things/localized-text-system/displays.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {CanvasTexture,Mesh,MeshBasicMaterial,PlaneGeometry,SRGBColorSpace} from 'three'
import type {Air} from './horizon.ts'
import type {CampusProps} from './site.ts'
import {STEEL,type Batch} from './mesh.ts'
import {officePoint,officeYaw,officeSill,lobbyRear} from './west-office-plan.ts'

export function lobbyWeather(sky:Air){
  const {year,month,day,hour}=sky.localDate
  const minutes=Math.floor(hour*60+1e-6)
  const clock=[Math.floor(minutes/60)%24,minutes%60].map(v=>String(v).padStart(2,'0')).join(':')
  const skyText=sky.projectedSky??(sky.snowpack.value>0?'Snow':sky.wetness.value>0?'Rain':
    sky.cloudiness.value>.784?'Overcast':sky.cloudiness.value>.427?'Partly cloudy':'Clear')
  const stamp=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][month-1]
  return {clock,skyText,date:stamp+' '+day+', '+year,night:sky.twilight.value>.52}
}

export function weatherPanel(site:CampusProps,m:Batch){
  const u=10.294,v=lobbyRear+.316,h=2.126
  const [x,z]=officePoint(u,v)
  m.box(u,h,v-.144,.461,.269,.218,0x252d35,STEEL)
  m.box(u,h,v-.051,1.41,.827,.097,0x23292e)
  m.box(u+.569,h-.407,v+.004,.013,.012,.014,0xb2deaa)
  const p=officePoint(u+.557,v+1.162)
  const read=site.interact(p[0],officeSill,p[1],words('west-office-screen.action.check-the-weather'),()=>{},2.088)
  read.inspect={x,y:officeSill+h,z,yaw:officeYaw,width:1.487,height:.859,seconds:8,dismiss:'Step away'}
  if(typeof document==='undefined')return
  const display=document.createElement('canvas')
  display.width=640;display.height=360
  const c=display.getContext('2d')!,map=new CanvasTexture(display)
  map.colorSpace=SRGBColorSpace
  const plane=new Mesh(new PlaneGeometry(1.362,.774),new MeshBasicMaterial({map,toneMapped:false}))
  plane.name='Westmount lobby television'
  plane.position.set(x,officeSill+h,z)
  plane.rotation.y=officeYaw
  plane.visible=false
  site.group.add(plane)
  let previous='',facts:ReturnType<typeof lobbyWeather>|undefined,civil=''
  track(map,draw)
  site.animate((_,player)=>{
    plane.visible=Math.abs(x-player.x)<30&&Math.abs(z-player.z)<30
    if(!plane.visible||!site.gfx.air)return
    const {clock,skyText,date,night}=lobbyWeather(site.gfx.air)
    const key=clock+date+skyText+night
    if(previous===key)return
    previous=key
    facts={clock,skyText,date,night}
    const local=site.gfx.air.localDate
    civil=[local.year,...[local.month,local.day].map(n=>String(n).padStart(2,'0'))].join('-')
    draw()
  })
  function draw(){
    if(!facts)return
    const {clock,skyText,night}=facts
    const sky=c.createLinearGradient(0,0,640,360)
    sky.addColorStop(0,night?'#142132':'#26759b')
    sky.addColorStop(1,night?'#222d49':'#10365b')
    c.fillStyle=sky;c.fillRect(0,0,640,360)
    c.fillStyle='#dae4ec'
    c.font='bold 31px Arial'
    c.fillText(copy('display.panel.city'),38,61)
    c.font='29px Arial'
    c.textAlign='right'
    c.fillText(phrase(ref('localized-text-system.value.date',{value:civil})),602,61,345)
    c.textAlign='left'
    c.fillStyle='#ffffff'
    c.font='bold 126px Arial'
    c.fillText(clock,32,214)
    c.fillStyle='#80bada';c.fillRect(39,245,559,2)
    c.fillStyle='#f3f4f1';c.font='47px Arial'
    c.fillText(skyLabel(skyText),37,314,565)
    const circle=(x:number,y:number,r:number)=>{
      c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
    }
    if(skyText==='Clear'||skyText==='Partly cloudy'){
      c.fillStyle=night?'#f0ece7':'#ffdd88';circle(499,155,53)
      if(night){c.fillStyle='#202c45';circle(518,141,44)}
    }
    if(skyText!=='Clear'){
      c.fillStyle='#d6e5ea'
      circle(456,173,24);circle(503,157,40);circle(542,172,25);c.fillRect(454,172,87,25)
      for(let i=0;i<5;i++){
        if(skyText==='Rain')c.fillRect(450+i*26,205,4,18)
        if(skyText==='Snow')circle(454+i*25,214+5*(i%2),5)
      }
    }
    map.needsUpdate=true
  }
}
