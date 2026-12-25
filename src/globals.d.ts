// Built by services/preview-version.mjs.
declare module 'virtual:dynamic-version'{
  const version:string
  export default version
  export const bodyVersion:string,lockVersion:string,clothVersions:Record<string,string>
}

// The DOM library leaves these out. Workers and pages share modules here.
declare const WorkerGlobalScope:undefined|{new():Worker,prototype:Worker}
declare const DedicatedWorkerGlobalScope:undefined|{new():Worker,prototype:Worker}

// Replaced by Vite. Missing in Node and in builds without the feature.
declare const __HUMANOIT_MOTION_DEMOS__:any[]|undefined
declare const __HUMANOIT_DEV_MCP__:{command:string,args:string[]}|null|undefined
