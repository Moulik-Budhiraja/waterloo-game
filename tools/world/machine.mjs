import {hostname,homedir} from 'node:os'
import {digest} from './api.mjs'

// Stable across checkouts and isolated task folders, including concurrent first use.
export function machine(url,host=hostname(),home=homedir()){
 return digest(JSON.stringify([new URL(url).origin,host,home]))
}
