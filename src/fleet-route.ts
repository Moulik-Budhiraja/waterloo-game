import {CatmullRomCurve3,Vector3} from 'three'
import type {Drive} from './streets-data.ts'
import type {Pt} from './geo.ts'
import {stops,type Stop} from './fleet.ts'

export function route(drives:Drive[],from:Stop,to:Stop){
  const out=from==='plaza'||from==='return'
  const lane=drives.find(d=>d.name==='Phillip Street'&&(d.p[0][1]>d.p.at(-1)![1])===out)!
  const point=(s:Stop):Pt=>[stops[s][0],stops[s][2]]
  const court:Pt[]=[[284,-255],[288.5,-259],[290,-265],[296,-270],[304,-272],[310,-273],[325,-281],[352,-295],[371,-305],[382,-313],[388,-317],[394,-319],[401,-319.8],[405.58,-320.51]]
  const road=lane.p.filter(([,z])=>z< -332&&z> -750)
  const shell:Pt[]=[[178,-761],[176,-768],[180,-776],[189,-782],[202,-789],[206,-795],[202.71,-803.73],[201,-807],[198,-813],point('shell')]
  const petro:Pt[]=[[178,-759],[178,-762],[181,-763.35],[189,-765],[199,-764],[203,-765.6],point('petro')]
  const back:Pt[]=from==='shell'?[point('shell'),[193,-823],[187,-825],[175,-822],[158,-816],[148,-812],[147,-808],[154,-793],[164,-773]]:
    [point('petro'),[213,-771],[218,-775],[214,-781],[211.5,-786.2],[208,-792],[208,-799],[185,-787],[165,-777],[163,-773]]
  const segments:{curve:CatmullRomCurve3,length:number,reverse:boolean,signal?:{at:number,group:number,movement:string}}[]=[]
  function add(points:Pt[],reverse=false){
    const curve=new CatmullRomCurve3(points.map(([x,z])=>new Vector3(x,0,z)))
    curve.arcLengthDivisions=12000
    segments.push({curve,length:curve.getLength(),reverse})
  }
  if(out){
    const bend:Pt=from==='return'?[272,-248.5]:[263,-242.5]
    add([point(from),bend],true)
    add([bend,[270,-244],[278,-251],...court,[411,-324],...road,...(to==='shell'?shell:petro)])
  }else{
    const turn:Pt=to==='return'?[272,-248.5]:[263,-242.5]
    add([...back,[170,-762],...road,[405.11,-327.85],[407.2,-323.2],...court.reverse(),[279,-252],...(to==='return'?[]:[[269,-245]] as Pt[]),turn,point(to)])
  }
  // Stop the nose before the surveyed crossing, only on legs entering it.
  if(to!=='petro'){
    const leg=segments.at(-1)!
    const [x,z]=from==='shell'?[155,-790]:from==='petro'?[184,-787]:[181,-756]
    let nearest=Infinity
    for(let at=0;at<leg.length;at+=.5){
      const q=leg.curve.getPointAt(at/leg.length)
      const d=Math.hypot(q.x-x,q.z-z)
      if(d<nearest){
        nearest=d
        leg.signal={at:at-2.6,group:from==='petro'?0:1,
          movement:from==='petro'?'stop:0:2':from==='shell'?'stop:17:0':'stop:16:0'}
      }
    }
  }
  return segments
}
