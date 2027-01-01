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
