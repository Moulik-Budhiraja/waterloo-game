import type {Room} from './room.ts'
import {bounds,inRing,segments,type Ring} from './geo.ts'
import {TILE,CARPET,PANEL,PLASTER,STEEL,STONE} from './mesh.ts'
import {wmrcId,wmrcUpper,wpavUpper,wmrcDeck} from './city-wmrc-plan.ts'
import {swimplex} from './city-wmrc-pool.ts'
import {lobby,grandStairs} from './city-wmrc-hall.ts'
import {arenaTrack} from './city-wmrc-bowl.ts'
import {bowl,roundBand} from './city-wmrc-curve.ts'
import {activityCourt} from './city-wmrc-gym.ts'
import {arena} from './city-wmrc-arena.ts'
import {communityPavilion} from './city-wmrc-pavilion.ts'
import {upperPrograms} from './city-wmrc-upper.ts'
import {white,ivory,plateGuard,rise,along,across,iron} from './city-wmrc-kit.ts'

function upper(r:Room,p:Ring,h:number){
  r.outer=p
  r.bounds=bounds(p)
  r.h=h
  plateGuard(r,p,h)
}
function pavilion(r:Room){
  const m=r.m
  if(r.ground){
    r.h=4.059
    m.slab(r.outer,0,0xd8d5cc,TILE)
    m.slab(r.outer,4.063,white,PANEL,[],true)
  }else{
    upper(r,wpavUpper,4.18)
    m.slab(r.outer,0,0xd6d1c8,TILE)
    m.slab(r.outer,4.187,0xe8e7e1,PANEL,[],true)
  }
  communityPavilion(r)
}
export function wmrcRoom(r:Room){
  if(r.l.b.id!==wmrcId)return pavilion(r)
  const m=r.m
  if(r.ground){
    r.h=4.181
    m.slab(r.outer,0,0xddd9cc,TILE)
    m.horizontal(78.701,.012,55.011,51.116,30.122,0xe0e4e2,TILE)
    m.horizontal(115.463,.013,82.817,7.416,8.71,0xcdc8b8,TILE)
    m.horizontal(143.297-11.438,.014,124.611,22.81,41.781,0xbcb8ab,TILE)
    r.headroom=(u,v)=>v<70.02&&u<105.08?12.68:v>94.47&&u<114?13.831:
      u>124.93&&v>105.429&&v<139.078?9.444:u>105.651&&v<105.4?7.24:r.h
    lobby(r)
    activityCourt(r)
    swimplex(r)
    arena(r)
    // Support and service spaces beneath the sloping seats. The centre
    // approach is the open visitors' route to the ice.
    across(r,50.159,77.568,98.293)
    across(r,81.644,116.375,98.293)
    along(r,116.371,98.285,143.176)
    m.box(81.756,4.167,82.548,48.052,.145,18.912,ivory,PANEL)
    m.box(55.254,4.177,82.533,5.647,.113,20.89,white,PANEL)
  }else{
    upper(r,wmrcUpper,3.67)
    r.holes=[roundBand(bowl,8.654,21)]
    r.headroom=(_x,z)=>z>92.708?9.826:r.h
    const bowlEdge=roundBand(bowl,15.392,24)
    m.slab(wmrcUpper,0,0xbfb8aa,TILE,[bowlEdge])
    m.slab(wmrcUpper,-.257,ivory,PLASTER,[bowlEdge],true)
    upperPrograms(r)
    arenaTrack(r)
  }
  grandStairs(r)
  r.elevator(102.526,79.744,0,false,[1,2],'Recreation complex')
}
