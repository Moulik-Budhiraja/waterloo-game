// Replaced in memory by the build. The host validates exports after import.
export type Catalogue = readonly (readonly [id:string, load:()=>Promise<unknown>])[]
export const catalogue:Catalogue=[]
throw Error('Missing feature catalogue build hook')
