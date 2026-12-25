import * as Places from './places.js';
// One place as plain arrays, ready to cross from the worker.
export function load(n){const{b:bag,...P}=Places[n](),b={};for(const k in bag.b)b[k]=bag.pack(k);return{n,b,...P}}
