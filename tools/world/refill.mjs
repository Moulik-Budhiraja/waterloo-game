import {spareTrees} from './repository.mjs'

const [cwd,cache,head]=process.argv.slice(2)
await spareTrees(cwd,cache).build(head)
