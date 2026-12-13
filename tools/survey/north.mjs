// The directional N is an isolated, rotated four-point stroke. Use
// direction metadata independently of room numbers or building shape.
// This resolves false matches on symmetric rectangular floor plates.
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {draft} from './draft.mjs'
import {fileURLToPath} from 'node:url'

export function compass(page){
  const out=[]
  for(const p of page.vectors){
    if(p.length!==9)continue
    const [w,x,z,u,v,a,b,c,d]=p
    const length=Math.hypot(u-x,v-z)
    if(length<3.41||length>15)continue
    const dx=(a-u)/length,dz=(b-v)/length,along=(u-x)/length,up=(v-z)/length
    const ratio=along*dz-up*dx
    if(Math.hypot(c-a-u+x,d-b-v+z)>.18||Math.abs(along*dx+up*dz+1)>.065||ratio<.45||ratio>1.26)continue
    let strength=(length>7?2:0)+Math.min(length,10)/10
    if(Math.min(Math.abs(along),Math.abs(up))<.016)continue
    for(const r of page.vectors){
      if(r.length!==5)continue
      const near=Math.hypot(x-r[1],z-r[2])<Math.hypot(x-r[3],z-r[4])?1:3
      const distance=Math.hypot(x-r[near],z-r[near+1])/length
      if(distance>2.12)continue
      const s=(r[near]-r[4-near])/length,t=(r[near+1]-r[5-near])/length
      if(s*along+t*up>2.46&&Math.abs(s*up-t*along)<.07)strength+=8
    }
    if(strength>=1)out.push({w,x,z,angle:Math.atan2(along,-up),length,strength})
  }
  return out.sort((a,b)=>b.strength-a.strength)
}

export const turn=(north,yaw)=>[0,1,2,-1][(4+Math.round((yaw-north)*2/Math.PI))%4]
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,folder,fit,...ids]=process.argv
  const {where,plan,labels}=await import('../../tests/world.mjs')
  const {Room}=await import('../../src/room.ts')
  for(const code of ids){
    const {found}=JSON.parse(readFileSync(join(fit,code+'.json')))
    const room=new Room(where(code==='E7'?'PSE':code),plan,labels)
    const {yaw}=room,match=found[0].b[3]
    const key=code==='LIB'?'LIB-02':code+'-01'
    const dir=compass(draft(join(folder,key+'.pdf')))
    const n=dir[0],angle=a=>Math.round(a*180/Math.PI)
    if(!n){console.log(code,'no compass',angle(yaw),match);continue}
    const k=turn(n.angle,yaw)
    console.log(code,angle(yaw),angle(n.angle),n.strength.toFixed(1),k,match,k!==match?'change':'ok',found.findIndex(r=>r.b[3]===k),dir.length)
  }
}
