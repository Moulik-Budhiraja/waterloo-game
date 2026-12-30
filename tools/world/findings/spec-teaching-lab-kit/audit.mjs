// Run from the synchronized source root. Count the built rooms, including bespoke interiors.
import {interior,venues,data} from '../../../../tests/world.mjs'
import {Room,storeys} from '../../../../src/room.ts'
import {load} from '../../wishlist.mjs'

const codes='E5 E6 PSE EIT PHY ESC B1 B2 C2 QNC STC E2 E3 DWE EV3 CPH'.split(' ')
const layouts=venues.filter(l=>codes.includes(l.b.ref))
const generic=[],rooms=[],desks=[],fits=[]
const {reserve,prop}=Room.prototype
let floors=0
try{
 Room.prototype.reserve=function(x,z,w,d,...rest){
  if(w===7.73&&d===5.913)generic.push([this.l.b.ref,this.level,x,z])
  return reserve.call(this,x,z,w,d,...rest)
 }
 Room.prototype.prop=function(name,x,z,a,...rest){
  if(name==='workstation'&&this.l.b.ref==='C2'&&this.level===0){
   for(const [id,l,t,r,b] of data.assembly['C2-0'][7]){
    if(['060','072'].includes(id)&&x*100>=l&&x*100<=r&&z*100>=t&&z*100<=b)desks.push([id,x,z,a])
   }
  }
  return prop.call(this,name,x,z,a,...rest)
 }
 for(const l of layouts)for(const level of storeys(l)){
  const r=interior(l,level)
  floors++
  if(l.b.ref==='C2'&&level===0){
   for(const [name,x,z,w,d] of [['left',-65.85,18.30,1.50,.75],['right',-62.10,18.30,1.50,.75],
      ['hood',-53.86,-15.62,.52,1.20],['inspection',-64,17,1.50,.85]]){
    fits.push([name,r.fits(x,z,w,d,0,0,false)])
   }
  }
  for(const zone of r.zones)if(['C2 060','C2 072','Engineering Machine Shop','Quantum-Nano Centre'].includes(zone.name))
   rooms.push([l.b.ref,level,r.y,zone.name,zone.p,zone.w,zone.d])
 }
}finally{Room.prototype.reserve=reserve;Room.prototype.prop=prop}
const suites=['C2','B1','B2','STC'].map(code=>[code,Object.entries(data.assembly)
 .filter(([key])=>key.startsWith(code+'-')).reduce((n,[,sheet])=>n+(sheet[7]?.length??0),0)])
const consumers=load().filter(i=>i.deps.includes('teaching-lab-kit')).map(i=>i.id).sort()
console.log(JSON.stringify({layouts:layouts.length,floors,generic,rooms,desks,fits,suites,count:consumers.length,consumers}))
