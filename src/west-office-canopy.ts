import {officeLobby} from './west-office-lobby.ts'
import {Batch,LIGHT,PANEL,STEEL,STONE} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {officePoint,officeYaw,officeSill as y,glassLine,
  screenStep,screenZ,screenCut,screenTop,canopyX,canopyEnd,canopyZ,canopyY,
  awningX,awningEnd,awningZ,awningY,gateZ,lobbyHead,lobbyMin,lobbyMax,lobbyFront} from './west-office-plan.ts'
import {officeEntry,entryMin,entryMax} from './west-office-entry.ts'

const silver=0xbfc6cd,metal=0x50616b,cream=0xe2e1df,stone=0xa4a3a1
const tube=0xa5b2bf,glazing=0xd6eaec
const pi=Math.PI

function windbreak(site:CampusProps,m:Batch,g:Batch){
  const bar=site.physics.outdoor
  const planes=[-.282,2.871,5.953,screenTop]
  for(let i=0;i<=14;i++){
    const x=screenCut(i),lo=i>7&&i<12?4.956:planes[0]
    m.box(x,(screenTop+lo)/2,screenZ,.084,screenTop-lo,.13,metal,STEEL)
    m.box(x,(screenTop+lo)/2,screenZ-.781,.082,screenTop-lo,.12,metal,STEEL)
    for(const h of planes){
      if(h<lo)continue
      m.box(x,h,screenZ-.383,.063,.091,.791,tube,STEEL)
    }
    // Clear vertical fins behind each pane give the screen its depth.
    g.face(x,(screenTop+lo)/2,screenZ-.371,.709,screenTop-lo,glazing,-pi/2)
    if(i===14)continue
    const u=x+screenStep*.5
    const base=i>=7&&i<12?4.947:planes[0]
    if(base<0){
      m.box(u,-.371,screenZ-.386,screenStep+.007,.384,.948,stone,STONE)
      if(i===0||i===12){
        const length=i===0?7:2
        bar.box(...officePoint(x+screenStep*length*.5,screenZ-.381),screenStep*length,.934,officeYaw,y-.398,screenTop-y+.37,false)
      }
    }
    for(let j=0;j<planes.length;j++){
      const h=planes[j]
      if(h<base)continue
      const a=j===0?h:Math.max(planes[j-1],base)
      if(h>a)g.face(u,(a+h)/2,screenZ,screenStep-.047,h-a-.031,glazing)
      for(const z of [screenZ,screenZ-.781])m.box(u,h,z,screenStep,.077,.118,metal,STEEL)
      if(!j)continue
      for(const side of [-1,1])m.box(u+side*(screenStep/2-.143),h-.165,screenZ-.033,.112,.133,.166,metal,STEEL)
    }
  }
  for(const i of [0,7,12,14]){
    const x=screenCut(i)
    m.box(x,4.359,screenZ-.73,.118,9.264,.18,silver,STEEL)
    if(i===7||i===12)continue
    m.tube([x,-.287,screenZ-1.825],[x,2.929,screenZ-.724],.082,.082,tube,7,STEEL,false)
    bar.line(officePoint(x,screenZ-1.809),officePoint(x,screenZ-.716),.092,y-.309,3.074)
  }
}

function entranceCover(site:CampusProps,m:Batch){
  // Five cutouts on each side of the lower canopy admit light to the
  // colonnade. The longer narrow roof rests on two pairs of raked struts.
  const w=canopyEnd-canopyX,centre=(canopyEnd+canopyX)*.5
  m.box(centre,canopyY-.299,2.412,w,.324,5.876,cream,PANEL)
  m.box(centre,canopyY-.177,2.412,w-.048,.139,5.764,0x969fa0)
  m.box(centre,canopyY-.27,5.348,w,.552,.203,silver,STEEL)
  m.box(centre,canopyY-.279,canopyZ,w,.564,.203,silver,STEEL)
  const span=7.532
  for(const side of [-1,1]){
    const edge=side>0?canopyEnd:canopyX
    for(let j=0;j<=5;j++){
      const u=edge-side*j*span/5
      m.box(u,canopyY-.237,6.261,.226,.469,1.856,silver,STEEL)
    }
    m.box(edge,canopyY-.261,2.471,.221,.533,5.916,silver,STEEL)
  }
  m.box(centre,canopyY-.254,7.195,w-2*span,.427,3.951,cream,PANEL)
  m.box(centre,canopyY-.27,9.133,w-2*span,.554,.231,silver,STEEL)
  const bar=site.physics.outdoor
  for(const x of [canopyX+.746,canopyEnd-.768]){
    m.post(x,y-.46,3.686,4.426,.123,silver,9,.122,STEEL)
    bar.circle(...officePoint(x,3.686),.142,y-.395,4.535)
  }
  const width=awningEnd-awningX,length=awningZ-7.521,at=(awningX+awningEnd)/2
  m.box(at,awningY-.243,awningZ-length*.5,width,.351,length,cream,PANEL)
  m.box(at,awningY-.083,awningZ-length*.5,width-.087,.077,length-.068,0xb7b8b4)
  for(const u of [awningX,awningEnd])m.box(u,awningY-.223,awningZ-length*.5,.114,.466,length,silver,STEEL)
  for(const v of [awningZ,7.49])m.box(at,awningY-.211,v,width+.147,.445,.124,silver,STEEL)
  for(const u of [1.224,6.495]){
    m.box(u,-.402,10.478,.429,.398,2.157,stone,STONE)
    for(const s of [-1,1]){
      const p=10.477+s*.921
      m.tube([u,-.257,p],[u,4.627,10.477+s*.242],.1,.101,tube,8,STEEL,false)
      m.post(u,-.316,p,.211,.118,metal)
      bar.line(officePoint(u,p),officePoint(u,10.477+s*.24),.144,y-.341,awningY)
    }
    for(const z of [8.296,12.661,13.794])m.post(u,4.548,z,.091,.127,0xfff3d8,9,.132,LIGHT)
  }
  for(const v of [8.776,12.477]){
    const [x,z]=officePoint(at,v)
    site.gfx.air?.add(x,4.319,z,7.021,.837,false)
  }
}

function vestibule(site:CampusProps,m:Batch,g:Batch){
  const bottom=y-.253,top=3.531
  const bar=site.physics.outdoor
  for(const s of [-1,1]){
    const x=s<0?entryMin:entryMax
    const far=s<0?lobbyMin:lobbyMax
    const n=s<0?1:5
    const w=Math.abs(far-x),edge=Math.min(x,far)
    for(let i=0;i<=n;i++)m.box(edge+i*w/n,(lobbyHead+y)/2,lobbyFront,.096,lobbyHead-y,.146,metal,STEEL)
    for(const h of [y+.061,1.995,3.033])m.box((x+far)/2,h,lobbyFront,w,.089,.154,metal,STEEL)
    g.face((x+far)/2,(lobbyHead+y)/2,lobbyFront,w,lobbyHead-y,glazing)
    bar.line(officePoint(far,lobbyFront),officePoint(x,lobbyFront),.073,bottom,lobbyHead)
    const d=lobbyFront-glassLine
    for(let i=0;i<=4;i++)m.box(far,(top+y)/2,glassLine+d*i/4,.096,top-y,.078,metal,STEEL)
    g.face(far,(top+y)/2,glassLine+d/2,d,top-y,glazing,pi/2)
    for(const h of [y+.081,1.017,2.059])m.box(far,h,glassLine+d/2,.164,.107,d,metal,STEEL)
    bar.line(officePoint(far,glassLine),officePoint(far,lobbyFront),.117,bottom,lobbyHead)
    m.box(x,(top+bottom)/2,(gateZ+lobbyFront)/2,.216,top-bottom,gateZ-lobbyFront+.101,cream,PANEL)
    bar.line(officePoint(x,lobbyFront),officePoint(x,gateZ),.117,bottom,lobbyHead)
  }
  const w=entryMax-entryMin,u=(entryMin+entryMax)/2
  for(let i=0;i<=8;i++)m.box(entryMin+w*i/8,2.649,gateZ,.081,1.369,.101,silver,STEEL)
  m.box(u,3.399,6.18,w,.183,2.088,cream,PANEL)
  m.box(u,3.567,gateZ,w,.459,.193,cream,PANEL)
  m.box(u,y-.037,6.147,w,.091,1.899,0xd3c6b2,STONE)
  for(const x of [entryMin+1.827,entryMax-1.49]){
    for(const v of [5.527])m.post(x,3.265,v,.071,.131,0xfff2d3,9,.131,LIGHT)
    site.gfx.air?.add(...light(x,2.856,3.409),6.355,.81,false)
  }
}
const light=(u:number,y:number,v:number):[number,number,number]=>{
  const [x,z]=officePoint(u,v)
  return [x,y,z]
}
export function officeSite(site:CampusProps){
  const g=new Batch()
  // The walls and barriers are set once. CampusProps executes geometry
  // callbacks lazily, so do not register doors from inside the callback.
  const m=new Batch()
  windbreak(site,m,g)
  entranceCover(site,m)
  vestibule(site,m,g)
  const staff=officeLobby(site,m,g)
  const unit=officeEntry(site,g)
  const obj=m.mesh(site.gfx.walls)
  obj.position.y=-y
  unit.add(obj,staff)
}
