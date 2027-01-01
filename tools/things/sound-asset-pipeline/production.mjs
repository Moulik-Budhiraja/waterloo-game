import {migration} from './migration.mjs'
import {sha} from './rights.mjs'
import {recording as press} from '../metalworking-station/recording.mjs'

// The five inherited recordings, then each reviewed one an item supplies with
// the exact bytes it was reviewed against.
const reviewed=[press]
export function production(){
  const catalogue=migration(),proof=new Map()
  for(const {source,delivery,proof:bytes} of reviewed.map(read=>read())){
    catalogue.sources.push(source)
    catalogue.deliveries.push(delivery)
    for(const file of bytes)proof.set(sha(file),file)
  }
  return {catalogue,proof}
}
// The checks run on a fixed clock that predates later reviews. Judge the shipped
// bank no earlier than its latest one. Without a fixed clock, use today.
export const judged=now=>now===undefined?undefined:Math.max(now,...reviewed.map(read=>Date.parse(read().source.reviewed)))
