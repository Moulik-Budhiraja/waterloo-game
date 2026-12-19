import type {Thing} from './index.ts'

export function catalogue(): readonly Thing[] {
  throw Error('Missing feature catalogue. Configure the feature-modules build plugin or source loader.')
}
