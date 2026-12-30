import type {Thing} from '../feature-modules/index.ts'
import {service} from './index.ts'
import {inspection} from './inspection.ts'

export default {
  id:'firearms',version:1,scope:'world',
  requires:['asset-pipeline','material-library','inventory-and-ownership','held-props-and-grips'],
  setup(ctx){
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const host=window as Window & {firearmsQA?:ReturnType<typeof inspection>}
      const qa=host.firearmsQA=inspection(ctx)
      ctx.onCleanup(()=>{qa.dispose();delete host.firearmsQA})
    }
    return {service}
  }
} satisfies Thing
