import {local} from '../../src/geo.ts'

// A sampled aisle alone can miss inaccessible seats. Start at the kerb,
// flood over the raised rear floor and both GO decks. Offer the real action
// from a connected position, then exercise the sideways controls.
export function busApproaches(t,phys){
  const keys=new Set(),nodes=[],step=.0975
  function visit(i,j,y){
    const u=i*step,v=j*step
    if(Math.abs(u)>t.w||v< -1.185||v>2.574)return
    const [x,z]=local(t.x,t.z,t.angle,u,v)
    phys.walkY=y
    const h=phys.height(x,z),id=i*200+j+Math.round((h-t.y)*4)*30000
    if(keys.has(id)||Math.abs(h-y)>.127||phys.blocked(x,h+.14,z,.301,1.56))return
    keys.add(id)
    nodes.push({i,j,x,y:h,z})
  }
  visit(Math.round(t.doors[0]/step),Math.round(2.261/step),t.y+.116)
  for(const p of nodes){
    visit(p.i+1,p.j,p.y)
    visit(p.i-1,p.j,p.y)
    visit(p.i,p.j+1,p.y)
    visit(p.i,p.j-1,p.y)
  }
  return nodes
}
