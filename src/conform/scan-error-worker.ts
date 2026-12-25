import {scanDistance} from './scan-error.ts'
self.onmessage=({data})=>{
  try{
    const value=scanDistance(data.positionsCm,data.target,data.fitTriangles)
    self.postMessage({value},[value.mm.buffer] as any)
  }catch(e){self.postMessage({error:e.message})}
}
