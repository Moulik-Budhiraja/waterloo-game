import {mounted} from './things/campus-building-registry/presentation.ts'
import {copy,revision} from './things/localized-text-system/screen.ts'
import {action} from './things/localized-text-system/controls.ts'
import {local,type Pt} from './geo.ts'
import type {Room} from './room.ts'

type Spread=[heading:string,at:Pt,place:string,copy:string]
export type Guide={title:string,colour:string,pages:Spread[]}

// Original pocket walks. Maps are drawn from the same surveyed streets
// and building footprints the player can walk around.
function bookshelf():Guide[]{return [
  {get title(){return copy('field-guides.campus.title')},colour:'#196056',pages:[
    [copy('field-guides.campus.spread-1-heading'),[47.87,52.42],mounted('arts-quad').short,copy('field-guides.campus.spread-1-copy')],
    [copy('field-guides.campus.spread-2-heading'),[-8,58],mounted('LIB').short,copy('field-guides.campus.spread-2-copy')],
    [copy('field-guides.campus.spread-3-heading'),[146,-235],mounted('E5').short+' bridge',copy('field-guides.campus.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.map.title')},colour:'#9a482f',pages:[
    [copy('field-guides.map.spread-1-heading'),[-217,-25.8],mounted('laurel-creek').short,copy('field-guides.map.spread-1-copy')],
    [copy('field-guides.map.spread-2-heading'),[125,-42],mounted('RCH').short,copy('field-guides.map.spread-2-copy')],
    [copy('field-guides.map.spread-3-heading'),[62,-368],'University of Waterloo Station',copy('field-guides.map.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.light.title')},colour:'#1d4f71',pages:[
    [copy('field-guides.light.spread-1-heading'),[-17.9,37.4],mounted('LIB').short,copy('field-guides.light.spread-1-copy')],
    [copy('field-guides.light.spread-2-heading'),[-14,-266],mounted('DC').short,copy('field-guides.light.spread-2-copy')],
    [copy('field-guides.light.spread-3-heading'),[189,-326],mounted('PSE').short,copy('field-guides.light.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.meeting.title')},colour:'#85602b',pages:[
    [copy('field-guides.meeting.spread-1-heading'),[266,-239],'University Shops Plaza',copy('field-guides.meeting.spread-1-copy')],
    [copy('field-guides.meeting.spread-2-heading'),[-257,-220],mounted('SLC').short,copy('field-guides.meeting.spread-2-copy')],
    [copy('field-guides.meeting.spread-3-heading'),[-620,-455],mounted('WFF').short,copy('field-guides.meeting.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.observations.title')},colour:'#723b48',pages:[
    [copy('field-guides.observations.spread-1-heading'),[-11,51],'Library steps',copy('field-guides.observations.spread-1-copy')],
    [copy('field-guides.observations.spread-2-heading'),[-228,-33],mounted('laurel-creek').short,copy('field-guides.observations.spread-2-copy')],
    [copy('field-guides.observations.spread-3-heading'),[625,135],'Waterloo Park',copy('field-guides.observations.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.numbers.title')},colour:'#364f79',pages:[
    [copy('field-guides.numbers.spread-1-heading'),[-154,-227],mounted('MC').short,copy('field-guides.numbers.spread-1-copy')],
    [copy('field-guides.numbers.spread-2-heading'),[105,-51],mounted('RCH').short,copy('field-guides.numbers.spread-2-copy')],
    [copy('field-guides.numbers.spread-3-heading'),[-19,-269],mounted('DC').short,copy('field-guides.numbers.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.lake.title')},colour:'#24665c',pages:[
    [copy('field-guides.lake.spread-1-heading'),[1019.37,509.19],'Trans Canada Trail Pavilion',copy('field-guides.lake.spread-1-copy')],
    [copy('field-guides.lake.spread-2-heading'),[1088.92,389.58],'Silver Lake fountains',copy('field-guides.lake.spread-2-copy')],
    [copy('field-guides.lake.spread-3-heading'),[1282.5,464.3],'Grist Mill',copy('field-guides.lake.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.garden.title')},colour:'#5e6632',pages:[
    [copy('field-guides.garden.spread-1-heading'),[1101.85,277.26],'Victorian Garden',copy('field-guides.garden.spread-1-copy')],
    [copy('field-guides.garden.spread-2-heading'),[1121.11,286.82],'The arbour',copy('field-guides.garden.spread-2-copy')],
    [copy('field-guides.garden.spread-3-heading'),[993.74,284.79],'Butterfly Garden',copy('field-guides.garden.spread-3-copy')]
  ]},
  {get title(){return copy('field-guides.teaching.title')},colour:'#9a4d32',pages:[
    [copy('field-guides.teaching.spread-1-heading'),[-11.32,-642.27],mounted('EC3').short,copy('field-guides.teaching.spread-1-copy')],
    [copy('field-guides.teaching.spread-2-heading'),[62,-368],'University of Waterloo Station',copy('field-guides.teaching.spread-2-copy')],
    [copy('field-guides.teaching.spread-3-heading'),[-285.73,-606.49],'Museum of Vision Science',copy('field-guides.teaching.spread-3-copy')]
  ]}
]}
export const guides=bookshelf()
let version=revision()
export function refreshGuides(){
  if(version===revision())return
  version=revision()
  guides.splice(0,guides.length,...bookshelf())
}
export const silverGuide=guides.length-3
export const gardenGuide=guides.length-2
export const teachingGuide=guides.length-1
export function bookcase(r:Room,x:number,z:number,a:number,length:number,deep:number,sides:number[]=[-1,1]){
  const id=r.l.b.ref==='EC3'?teachingGuide:r.l.b.ref==='DC'||r.l.b.ref==='MC'?5:({2:0,3:1,6:2,7:3,8:2,9:4,10:4} as Record<number,number>)[r.level]??0
  const count=Math.ceil(length/1.71)
  for(let i=0;i<count;i++)for(const side of sides){
    const offset=((i+.5)/count-.5)*length
    const [X,Z]=r.world(...local(x,z,a,offset,side*(deep*.5+.023)))
    r.activity.points.add({x:X,y:r.y,z:Z,radius:1.13,...action('field-guides.action.take'),book:id},X,Z,1.13)
  }
}
export type Reading={id:number,spread:number,opened?:number,turn:number,held:number}
