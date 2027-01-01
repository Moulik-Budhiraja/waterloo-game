import type {Row} from '../localized-text-system/messages.ts'

function message<const K extends string>(key:K,context:string,en:string,fr:string){
  return {id:`metalworking-station.${key}` as const,owner:'metalworking-station',context:'Drill press · '+context,
    channel:'interface',params:{},'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}

export const metalworkingMessages=[
  message('press.locked','Locked by the shop','Press out of service','Perceuse hors service'),
  message('press.closed','Outside the supervised session','Supervised shop · Tue & Thu 11–14','Atelier supervisé · mardi et jeudi de 11 h à 14 h'),
  message('press.join','Join the supervised session','Rack needs a bracket · join supervised practice','Il manque une patte au support · participer à l’atelier'),
  message('press.power','Switched off','Press power off','Perceuse hors tension'),
  message('press.stock','No usable steel within reach','Bring flat bar (900 g) or spring steel (700 g)','Apporter une barre plate (900 g) ou de l’acier à ressort (700 g)'),
  message('rack.fit','Try the held bracket on the test rack','Fit rack · ordinary · 2 × 6 mm, 80 mm apart','Monter sur le support · ajustement ordinaire · 2 × 6 mm, entraxe de 80 mm'),
  message('rack.fitted','The held bracket is on the test rack','Rack fitted','Patte montée sur le support'),
] as const
