import {decodeSolver} from './decode-solver.ts'
import tables from '../epic/tables.ts'
import {direct,readComponent,workerPose} from '../character/direct.ts'

const data=!direct?decodeSolver(tables['posing/solver-data.js']):typeof DedicatedWorkerGlobalScope!=='undefined'?workerPose():await readComponent('pose')
export const {drivers,twists,count,rows,columns,basis,packed,predictor}=data
