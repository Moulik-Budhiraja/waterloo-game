import type {Thing} from '../feature-modules/index.ts'
import {createStore} from './store.ts'

export default {
  id:'save-state',
  createStore,
  setup(){return {}}
} satisfies Thing
