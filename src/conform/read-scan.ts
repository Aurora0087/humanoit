function request(worker,payload,signal,onProgress?){
  return new Promise((resolve,reject)=>{
    const finish=(cb,value)=>{
      signal?.removeEventListener('abort',cancel);worker.terminate();cb(value)
    }
    const cancel=()=>finish(reject,signal.reason)
    signal?.addEventListener('abort',cancel,{once:true})
    worker.onmessage=({data})=>{
      if(data.progress)return onProgress?.(data.progress)
      if(data.error)return finish(reject,Error(data.error))
      finish(resolve,data.value)
    }
    worker.onerror=e=>finish(reject,Error(e.message||'Unable to process this surface.'))
    try{worker.postMessage(payload)}catch(error){finish(reject,error)}
  })
}

export function readScan(file,{signal,onProgress}:any={}){
  if(!file.size||file.size>320e6)throw Error('Choose a GLB or OBJ up to 320 MB.')
  signal?.throwIfAborted()
  if(typeof Worker!=='function')return import('./scan.ts').then(async({parseScan})=>{
    const bytes=new Uint8Array(await file.arrayBuffer())
    signal?.throwIfAborted()
    const value=await parseScan(bytes,onProgress)
    signal?.throwIfAborted()
    return value
  })
  const worker=new Worker(new URL('./scan-worker.ts',import.meta.url),{type:'module',name:'Scan reader'})
  return request(worker,file,signal,onProgress)
}

export function measureScan(positionsCm,{positionsCm:surface,triangles,head,variant},signal:AbortSignal,fitTriangles){
  signal?.throwIfAborted()
  const target={positionsCm:surface,triangles,head,variant}
  if(typeof Worker!=='function')return import('./scan-error.ts').then(({scanDistance})=>{
    signal?.throwIfAborted()
    return scanDistance(positionsCm,target,fitTriangles)
  })
  const worker=new Worker(new URL('./scan-error-worker.ts',import.meta.url),{type:'module',name:'Surface distances'})
  return request(worker,{positionsCm,target,
    fitTriangles:variant==='combined'||variant==='head'?fitTriangles:undefined},signal)
}
