import type {Material,Route} from '../crafting-system/index.ts'

export function finishColour(product:string,route:Route,first?:Material){
  const stockName=String((first?.properties.material)||route.slots[0]?.require.material||'')
  const finishes:Record<string,number>={pine:0xe4b77d,maple:0xd7a773,birch:0xf1ce96,cedar:0xad6740,plywood:0xd3ae79,
    steel:0xadb9bd,aluminium:0xcbd2d7,carbon:0x38464a,cotton:0x437793,wool:0x9f4541,silk:0xb97687}
  const base:Record<string,number>={wood:0xbd8050,metal:0xadb9bd,printing:0x68aaa6,digital:0xcbaa78,
    textiles:0x46748e,cooking:0xcf853b,electronics:0x38767a}
  return (product==='cable-clip'?undefined:finishes[stockName]??base[route.discipline])
}
