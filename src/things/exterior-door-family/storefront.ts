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
  return {...host,city,building,unit,level,opening,role:'shop',stock:'shop',height:panel.height,width:panel.width,
    frame:mount.at,hand:panel.rightHinge?-1:1,recess:0,trim:.045,
    legacy:{key:leaf.key,mask:mount.mask!(0)!,scale,current:()=>panel.open,
      valid:()=>model.near&&panel.parts?.[0]===object&&!model.bank?.visible,
      setFraction(q){leaf.q=q;mount.draw(leaf,0)}}}
}
