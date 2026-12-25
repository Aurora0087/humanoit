import {h} from './init.mjs'
import {point} from '../../../src/precision/solve/surface.ts'
import {lipSeam} from '../../../src/lips/seam.ts'
import {lipRims} from '../../../src/head/lip-shape.ts'
const mirror=a=>[...a.slice(1).reverse().map(i=>h.mirrorVertex(i)),...a]
export const loops=[lipRims.upper,...lipSeam,lipRims.lower].map(mirror)
export const pt=(q,i)=>point(q,i).toArray()
