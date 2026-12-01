// Geometry defines the notation; the search uses the smaller cubie representation.
export const faces = 'URFDLB';
const normals = [[0,1,0],[1,0,0],[0,0,1],[0,-1,0],[-1,0,0],[0,0,-1]];
const right = [[1,0,0],[0,0,-1],[1,0,0],[1,0,0],[0,0,1],[-1,0,0]];
const down = [[0,0,1],[0,-1,0],[0,-1,0],[0,0,-1],[0,-1,0],[0,-1,0]];
const dot = (a,b) => a.reduce((s,v,i)=>s+v*b[i],0);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const stickers = normals.flatMap((n,f)=>Array.from({length:9},(_,i)=>({
  n, p:n.map((v,k)=>v+(i%3-1)*right[f][k]+(Math.floor(i/3)-1)*down[f][k])
})));
const locate = (p,n) => stickers.findIndex(s=>s.p.every((x,i)=>x===p[i])&&dot(s.n,n)===1);
export const solved = [...faces].map(f=>f.repeat(9)).join('');
const cornerSlots = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const edgeSlots = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
function slots(names) {
  return names.map(name=>{
    const ns=[...name].map(f=>normals[faces.indexOf(f)]);
    const p=[0,1,2].map(k=>ns.reduce((s,n)=>s+n[k],0));
    return ns.map(n=>locate(p,n));
  });
}
const cs=slots(cornerSlots), es=slots(edgeSlots);
export function decode(s) {
  const c={cp:[],co:[],ep:[],eo:[]};
  cs.forEach((slot,i)=>{
    const cols=slot.map(j=>s[j]);
    const o=cols.findIndex(x=>x==='U'||x==='D');
    const name=[0,1,2].map(k=>cols[(k+o)%3]).join('');
    c.cp[i]=cornerSlots.indexOf(name); c.co[i]=o;
  });
  es.forEach((slot,i)=>{
    const name=slot.map(j=>s[j]).join('');
    const a=edgeSlots.indexOf(name), b=edgeSlots.indexOf([...name].reverse().join(''));
    c.ep[i]=a<0?b:a; c.eo[i]=a<0?1:0;
  });
  if(c.cp.includes(-1)||c.ep.includes(-1)) throw Error('Invalid cube');
  return c;
}
export function identity() { return decode(solved); }
export function multiply(a,b) {
  return {cp:b.cp.map(j=>a.cp[j]),co:b.cp.map((j,i)=>(a.co[j]+b.co[i])%3),
    ep:b.ep.map(j=>a.ep[j]),eo:b.ep.map((j,i)=>a.eo[j]^b.eo[i])};
}
// Clockwise means -90 degrees about the outward normal.
function quarter(v,n) {
  const w=cross(n,v), d=dot(n,v);
  return n.map((x,i)=>x*d-w[i]);
}
export const faceletMoves=normals.map(n=>{
  const perm=new Int8Array(54);
  stickers.forEach((s,i)=>{
    const active=dot(s.p,n)===1;
    perm[active?locate(quarter(s.p,n),quarter(s.n,n)):i]=i;
  });
  return perm;
});
export function turnFacelets(s,m) {
  for(let p=0;p<=m%3;p++) s=Array.from(faceletMoves[Math.floor(m/3)],i=>s[i]).join('');
  return s;
}
export const moves=Array.from({length:18},(_,m)=>decode(turnFacelets(solved,m)));
export const nameOf=m=>faces[Math.floor(m/3)]+['','2',"'"][m%3];
export function inverse(c) {
  const r=identity();
  for(let i=0;i<8;i++) { r.cp[c.cp[i]]=i; r.co[c.cp[i]]=(3-c.co[i])%3; }
  for(let i=0;i<12;i++) { r.ep[c.ep[i]]=i; r.eo[c.ep[i]]=c.eo[i]; }
  return r;
}
// Cyclically permuting x,y,z gives three choices of phase-two axis.
export function view(s,axis) {
  const rotate=v=>axis===0?v:axis===1?[v[2],v[0],v[1]]:[v[1],v[2],v[0]];
  const fmap=normals.map(n=>normals.findIndex(v=>dot(v,rotate(n))===1));
  const out=Array(54);
  stickers.forEach((st,i)=>out[locate(rotate(st.p),rotate(st.n))]=faces[fmap[faces.indexOf(s[i])]]);
  return {cube:decode(out.join('')),back:faces.split('').map((_,j)=>fmap.indexOf(j))};
}
export function replay(c,path) { for(const m of path) c=multiply(c,moves[m]); return c; }
export function isSolved(c) {
  return c.cp.every((x,i)=>x===i)&&c.ep.every((x,i)=>x===i)&&c.co.every(x=>x===0)&&c.eo.every(x=>x===0);
}
