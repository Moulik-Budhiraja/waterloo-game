import {bake} from './atlas.ts'
import type {Packet} from './scene.ts'
import type {Point} from './index.ts'

self.postMessage({stage:'module'})
self.onmessage=({data}:{data:{objects:Packet[],centre:Point}})=>{
  const start=performance.now()
  const stages:Record<string,number>={}
  const page=bake(data.objects,data.centre,stage=>{
    stages[stage]=performance.now()-start
    self.postMessage({stage})
  })
  self.postMessage({page,stages,elapsed:performance.now()-start},{transfer:[page.data.buffer]})
}
