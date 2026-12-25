import type {Thing} from '../feature-modules/index.ts'
import type {SoundAssets} from '../sound-asset-pipeline/index.ts'
import {Music} from './index.ts'
import {unpack} from './pages.ts'
import {published} from './release.ts'

export default {
  id:'original-music-pipeline',
  requires:['sound-asset-pipeline'],
  async setup(ctx){
    const host=new AbortController()
    ctx.onCleanup(()=>host.abort())
    const signal=AbortSignal.any([ctx.signal,host.signal])
    const bank=ctx.get<SoundAssets>('sound-asset-pipeline')
    if(published){
      try{
        const index=await unpack(published)
        if(index.sound!==bank.revision||index.rows.some(row=>row.id.startsWith('qa-')))throw Error('stale music release')
        return {service:new Music(bank,signal,index)}
      }catch(error){console.warn('Music catalogue unavailable',error)}
    }
    return {service:new Music(bank,signal)}
  }
} satisfies Thing
