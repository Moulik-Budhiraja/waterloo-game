import {repository} from './repository.mjs'

const [cwd,cache,head]=process.argv.slice(2)
await repository(cwd).spares(cache).build(head)
