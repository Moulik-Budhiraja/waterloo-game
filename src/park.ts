import {floralGardens} from './park-flora.ts'
import {cricketOval} from './park-cricket.ts'
import {innCourt} from './park-inn.ts'
import {lakesideShelters} from './park-pavilions.ts'
import {playIsland} from './park-island.ts'
import {trailLights} from './park-lights.ts'
import {spillway} from './park-weir.ts'
import {northBeach} from './park-beaches.ts'
import {millYard} from './park-mill.ts'
import {visitorCanopy} from './park-visitor.ts'
import {terraces} from './park-terraces.ts'
import {silverFountains} from './park-fountains.ts'
import {boardwalk} from './park-boardwalk.ts'
import {serveryGround} from './park-servery.ts'
import {choiceSeats} from './park-choice.ts'
import {dogPark} from './park-dogs.ts'
import {universityStadium} from './park-stadium.ts'
import {parkGardens} from './park-gardens.ts'
import {playAreas} from './park-play.ts'
import {skatepark} from "./park-skate.ts"
import {splashPad} from "./park-splash.ts"
import {promenade} from "./park-promenade.ts"
import {parkGames} from "./park-games.ts"
import {sportFields} from "./park-sports.ts"
import {parkShelters} from "./park-shelters.ts"
import type {CampusProps} from './site.ts'
import {stationSeating} from './stations.ts'
import {bridges} from './park-plan.ts'
import {local,segments} from './geo.ts'
import {STEEL,WOOD,tint,type V} from './mesh.ts'
export {inParkBridge} from './park-plan.ts'

// Weathering-steel pedestrian trusses. The west one has a timber deck,
// the second a light deck with a galvanized inner handrail.
function creekBridges(site:CampusProps){
  for(const [index,[a,b,w]] of bridges.entries()){
    const [, ,len,yaw]=[...segments([a,b])][0]
    const level=(x:number,z:number)=>site.plan.terrain.at(x,z)
    const point=(u:number,h:number,v:number):V=>{
      const [x,z]=local(...a,yaw,u,v)
      // At the west court, the banks dip below the crowned path. Keep each
      // cross-section level so the middle of the path stays under the boards.
      const y=index===2?level(...local(...a,yaw,u,0)):level(x,z)
      return [x,y+h,z]
    }
    const c=index===2?0x424a47:0x82412a
    for(const side of [-1,1]){
      const v=side*(w*.5-.017)
      site.physics.outdoor.line(local(...a,yaw,0,v),local(...b,yaw,0,v),.073,Math.min(level(...a),level(...b))-.28,Math.max(level(...a),level(...b))+1.44)
    }
    site.add(...local(...a,yaw,len*.5,0),m=>{
      const n=Math.ceil(len/2.42),count=Math.ceil(len/.173)
      for(let i=0;i<count;i++){
        const u=i*len/count,l=(i+1)*len/count-.004
        m.quad(point(u,.033,w*.5),point(l,.033,w*.5),point(l,.033,-w*.5),point(u,.033,-w*.5),
          tint(index===1?0xc9bcaa:0xaa6850,.965+(i%7)*.016),WOOD)
      }
      for(const s of [-1,1]){
        const v=s*(w*.5-.025)
        const beam=(u:number,y:number,z:number,l:number,h:number,k:number,r:number,color=c)=>{
          m.tube(point(u,y,z),point(l,h,k),r,r,color,4,STEEL)
        }
        for(let i=0;i<n;i++){
          const u=len*i/n,l=len*(i+1)/n
          beam(u,.096,v,l,.096,v,.114)
          beam(u,1.406,v,l,1.406,v,.096)
          beam(u,.071,v,u,1.42,v,.082)
          beam(u,1.31,v,l,.12,v,.066)
          if(index===0||i%2===0)beam(u,.12,v,l,1.32,v,.057)
          beam(u,.234,v-s*.071,l,.234,v-s*.071,.036)
          beam(u,1.054,v-s*.071,l,1.054,v-s*.071,.038)
          const rods=Math.ceil((l-u)/.136)
          for(let j=0;j<rods;j++){
            const x=u+(l-u)*j/rods
            beam(x,.224,v-s*.073,x,1.07,v-s*.073,.013)
          }
          if(index===1){
            beam(u,.921,v-s*.125,l,.921,v-s*.125,.038,0xb7b8b5)
            beam(u,.884,v,u,.91,v-s*.125,.019,0xb7b8b5)
          }
        }
        beam(len,.071,v,len,1.42,v,.082)
      }
    })
  }
}

export function waterlooPark(site:CampusProps){
  stationSeating(site)
  creekBridges(site)
  boardwalk(site)
  millYard(site)
  spillway(site)
  visitorCanopy(site)
  silverFountains(site)
  terraces(site)
  northBeach(site)
  lakesideShelters(site)
  innCourt(site)
  cricketOval(site)
  floralGardens(site)
  playIsland(site)
  parkShelters(site)
  choiceSeats(site)
  dogPark(site)
  serveryGround(site)
  playAreas(site)
  parkGardens(site)
  sportFields(site)
  parkGames(site)
  universityStadium(site)
  promenade(site)
  trailLights(site)
  splashPad(site)
  skatepark(site)
}
