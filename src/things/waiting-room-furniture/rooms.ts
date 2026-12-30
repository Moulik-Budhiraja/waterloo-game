import type {Room} from '../../room.ts'
import type {Graphics} from '../../graphics.ts'
import type {Batch} from '../../mesh.ts'
import type {Material,Mesh} from 'three'

type Bay={fallback:Mesh,adopt?:()=>Promise<void>}
export const bays=new WeakMap<Room,Bay>()
export const installers=new WeakMap<Graphics,(room:Room,bay:Bay)=>Promise<void>>()
const legacy=new WeakMap<Room,Batch>()
export function waitingTables(r:Room,b:Batch){legacy.set(r,b)}
export function renderTables(r:Room,m:Material){
 const batch=legacy.get(r)
 if(!batch)return
 const fallback=batch.mesh(m,true)
 fallback.name='HS original tables'
 r.group.add(fallback)
 const bay={fallback}
 bays.set(r,bay)
 r.cleanup.push(()=>{bays.delete(r);fallback.geometry.dispose()})
 const install=installers.get(r.gfx)
 if(install)r.ready=Promise.all([r.ready,install(r,bay)]).then(()=>{})
}
