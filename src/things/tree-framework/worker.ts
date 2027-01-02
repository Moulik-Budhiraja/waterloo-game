import {sheet} from './blades.ts'
import type {Blade} from './growth.ts'

// A print takes a fifth of a second or more, so draw it beside the game.
self.onmessage=({data}:{data:Blade})=>{
  const {levels}=sheet(data)
  self.postMessage(levels,{transfer:levels.map(l=>l.data.buffer)})
}
