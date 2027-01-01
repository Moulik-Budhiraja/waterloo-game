import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

export const folder=fileURLToPath(new URL('sound',import.meta.url))
export const original='IMAGearedHeadDrillPress.ogg',evidence='commons.json'
const read=name=>readFileSync(join(folder,name))
// The sealed record and the exact bytes it was reviewed against.
export const recording=()=>({...JSON.parse(read('review.json')),proof:[original,evidence,'master.wav'].map(read)})
