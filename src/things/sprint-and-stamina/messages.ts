import type {Row} from '../localized-text-system/messages.ts'
const common={owner:'sprint-and-stamina',context:'Permanent endurance progress',channel:'interface',status:'translated'} as const
export const trainingMessages=[
  {...common,id:'sprint-and-stamina.training.name',params:{},'en-CA':'Endurance','fr-CA':'Endurance'},
  {...common,id:'sprint-and-stamina.training.points',params:{points:'count'},'en-CA':'{points}/100','fr-CA':'{points}/100'}
] as const satisfies readonly Row[]
