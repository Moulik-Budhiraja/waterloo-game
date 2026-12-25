import type {Thing} from '../feature-modules/index.ts'
import {setupLab} from './lab.ts'
import {rows,register,rowFor} from './rows.ts'
import {attitude} from './model.ts'

export default {
  id:'vehicle-handling-physics',requires:['physics-and-ragdoll','vehicle-framework'],
  async setup(ctx){
    if(typeof location!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa'))await setupLab(ctx)
    return {service:{rows,register,rowFor,attitude}}
  }
} satisfies Thing
