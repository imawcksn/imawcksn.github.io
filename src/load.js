import * as Places from './places.js';
// One place as plain arrays, ready to cross from the worker.
export function load(n){const P=Places[n](),b={};for(const k in P.b.b)b[k]=P.b.pack(k);return{n,b,lamps:P.lamps,glows:P.glows,folk:P.folk,z0:P.z0,z1:P.z1,weld:P.weld,masts:P.masts}}
