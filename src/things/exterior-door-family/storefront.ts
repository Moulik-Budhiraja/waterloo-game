import {Mesh} from 'three'
import type {Model,Panel} from '../../buildings.ts'
import type {Layout} from '../../layout.ts'
import {shell} from '../door-handling/mounts.ts'
import type {Cut} from './fit.ts'

// Explicit handoff by a near host only. Keep the bar, glass, poster UVs and
// any authorised notice on the original moving object. Its permanent key is
// the same one District uses to retire its interaction, body and motor.
export function storefrontCut(layout:Layout,model:Model,panel:Panel,
  host:Pick<Cut,'source'|'confidence'|'route'|'floor'|'ready'|'storefront'|'locked'|'authorize'>):Cut{
  if(!layout.b.shop||!model.near||!model.panels.includes(panel)||!panel.single||panel.sliding||
    panel.telescoping||panel.parts?.length!==1||panel.parts[0].children.length!==2||model.bank?.visible)
    throw Error('No ready single shop front')
  const mount=shell(layout,model,panel),leaf=mount.leaves[0],object=panel.parts[0]
  const [,city,building,unit,level,opening]=JSON.parse(leaf.key)
  const scale=panel.height/2.74
  const [metal,pane]=object.children
  const geometry=metal instanceof Mesh?metal.geometry:undefined
  // Architecture.moveDoor appends two runs of jamb, rail and bar, then
  // all notice faces, the eight-sided pull (including caps) and foot.
  // Edit the live index in place. Keep the original buffer and UVs.
  const index=geometry?.index,full=index?.array.slice()
  const box=36,foot=(full?.length??0)-box,pull=foot-(8+6)*6,prints=pull-6*box
  if(full&&(prints<0||(!panel.notice&&prints!==0)||panel.graduate||panel.light))throw Error('Unexpected shop ranges')
  const was=[metal.visible,pane.visible],range={...geometry?.drawRange}
  let last=''
  function maskParts(names:Set<string>){
    const signature=[...names].sort().join(',')
    if(last===signature)return
    if(!signature){restore();return}
    last=signature
    pane.visible=was[1]&&!names.has('pane')
    metal.visible=was[0]&&!names.has('frame')
    if(!full)return
    let count=0
    for(let i=0;i<full.length;i++){
      const part=i<6*box?(Math.floor(i/box)%3===2?'bar':'frame'):i<pull?'pane':i<foot?'pull':'frame'
      if(!names.has(part))index.array[count++]=full[i]
    }
    geometry.setDrawRange(0,count);index.needsUpdate=true
  }
  function restore(){
    if(!last)return
    metal.visible=was[0];pane.visible=was[1]
    if(!full){last='';return}
    index.array.set(full);index.needsUpdate=true
    geometry.setDrawRange(range.start,range.count);last=''
  }
  return {...host,city,building,unit,level,opening,role:'shop',stock:'shop',height:panel.height,width:panel.width,
    frame:mount.at,hand:panel.rightHinge?-1:1,recess:0,trim:.045,
    legacy:{maskParts,restore,key:leaf.key,mask:mount.mask!(0)!,scale,current:()=>panel.open,
      valid:()=>model.near&&panel.parts?.[0]===object&&!model.bank?.visible,
      setFraction(q){leaf.q=q;mount.draw(leaf,0)}}}
}
