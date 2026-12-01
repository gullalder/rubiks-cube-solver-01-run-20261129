import {moves} from './cube.mjs';
export const second=[0,1,2,4,7,9,10,11,13,16];
export const fact=[1,1,2,6,24,120,720,5040,40320];
export function rank(a) {
  let r=0;
  for(let i=0;i<a.length-1;i++) {
    let k=0; for(let j=i+1;j<a.length;j++) if(a[j]<a[i]) k++;
    r+=k*fact[a.length-1-i];
  }
  return r;
}
function unrank(r,n) {
  const pool=Array.from({length:n},(_,i)=>i), a=[];
  for(let i=n-1;i>=0;i--) { const k=Math.floor(r/fact[i]); r%=fact[i]; a.push(pool.splice(k,1)[0]); }
  return a;
}
export function orient(a,base) { let r=0; for(let i=0;i<a.length-1;i++) r=r*base+a[i]; return r; }
const masks=[3840];
for(let i=0;i<4096;i++) if(i!==3840) {
  let n=i, count=0; while(n) { n&=n-1; count++; } if(count===4) masks.push(i);
}
const maskIndex=new Int16Array(4096).fill(-1);
masks.forEach((m,i)=>maskIndex[m]=i);
export function slice(ep) { let mask=0; for(let i=0;i<12;i++) if(ep[i]>=8) mask|=1<<i; return maskIndex[mask]; }
function orientationTable(n,base,corners) {
  const size=base**(n-1), t=new Uint16Array(size*18);
  for(let r=0;r<size;r++) {
    let q=r, sum=0; const a=Array(n).fill(0);
    for(let j=n-2;j>=0;j--) { a[j]=q%base; sum+=a[j]; q=Math.floor(q/base); }
    a[n-1]=(base-sum%base)%base;
    for(let m=0;m<18;m++) {
      const p=corners?moves[m].cp:moves[m].ep, o=corners?moves[m].co:moves[m].eo;
      let v=0; for(let j=0;j<n-1;j++) v=v*base+(a[p[j]]+o[j])%base;
      t[r*18+m]=v;
    }
  }
  return t;
}
function permutationTable(n,corner,allowed,offset=0) {
  const t=new Uint16Array(fact[n]*allowed.length);
  for(let r=0;r<fact[n];r++) {
    const a=unrank(r,n);
    for(let j=0;j<allowed.length;j++) {
      const m=moves[allowed[j]], p=corner?m.cp:m.ep;
      t[r*allowed.length+j]=rank(Array.from({length:n},(_,i)=>a[p[i+offset]-offset]));
    }
  }
  return t;
}
export const T={};
// Each abstraction is reversible, so breadth-first distance from identity is
// an admissible lower bound for IDA*. All tables are built in memory, never shipped.
function paired(a,na,b,nb,nm) {
  const size=na*nb, d=new Uint8Array(size).fill(255), queue=new Uint32Array(size);
  let head=0,tail=1; queue[0]=0; d[0]=0;
  while(head<tail) {
    const v=queue[head++], x=Math.floor(v/nb)*nm, y=(v%nb)*nm, next=d[v]+1;
    for(let m=0;m<nm;m++) {
      const w=a[x+m]*nb+b[y+m];
      if(d[w]===255) { d[w]=next; queue[tail++]=w; }
    }
  }
  if(tail!==size) throw Error('Disconnected pruning abstraction');
  return d;
}
export function lower1(t,f,s) { return Math.max(T.ts[t*495+s],T.fs[f*495+s],T.tf[t*2048+f]); }
export function lower2(c,e,s) { return Math.max(T.cm[c*24+s],T.em[e*24+s]); }
export function initialize() {
  if(T.twist) return;
  T.twist=orientationTable(8,3,true); T.flip=orientationTable(12,2,false);
  T.slice=new Uint16Array(495*18);
  for(let r=0;r<495;r++) for(let m=0;m<18;m++) {
    let mask=0;
    for(let j=0;j<12;j++) if(masks[r]&(1<<moves[m].ep[j])) mask|=1<<j;
    T.slice[r*18+m]=maskIndex[mask];
  }
  T.corner=permutationTable(8,true,second);
  T.edge=permutationTable(8,false,second);
  T.middle=permutationTable(4,false,second,8);
  T.ts=paired(T.twist,2187,T.slice,495,18);
  T.fs=paired(T.flip,2048,T.slice,495,18);
  T.tf=paired(T.twist,2187,T.flip,2048,18);
  T.cm=paired(T.corner,40320,T.middle,24,10);
  T.em=paired(T.edge,40320,T.middle,24,10);
}
