import {readFile} from 'node:fs/promises'
import {readDistricts} from '../../../src/things/kitchener-heritage-districts/index.ts'
export async function file(name){
  return Uint8Array.from(await readFile(new URL('../../../public/assets/things/kitchener-heritage-districts/'+name,import.meta.url))).buffer
}
export const offline=()=>readDistricts(file)
