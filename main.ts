// Fresh deterministic two-phase solver: generated pattern databases, six search frames.
import {readFileSync, readdirSync, mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
const F='URFDLB', CN=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'], EN=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
const C=[[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]], E=[[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
function unit(){return {cp:[0,1,2,3,4,5,6,7],co:Array(8).fill(0),ep:[0,1,2,3,4,5,6,7,8,9,10,11],eo:Array(12).fill(0)};}
function decode(s){const a=unit();for(let i=0;i<8;i++){let o=0;while(!'UD'.includes(s[C[i][o]]))o++;a.co[i]=o;a.cp[i]=CN.indexOf(C[i].map((_,k)=>s[C[i][(k+o)%3]]).join(''));}for(let i=0;i<12;i++){let n=E[i].map(x=>s[x]).join(''),p=EN.indexOf(n);if(p<0){p=EN.indexOf(n[1]+n[0]);a.eo[i]=1;}a.ep[i]=p;}return a;}
function multiply(a,b){return {cp:b.cp.map(x=>a.cp[x]),co:b.cp.map((x,i)=>(a.co[x]+b.co[i])%3),ep:b.ep.map(x=>a.ep[x]),eo:b.ep.map((x,i)=>a.eo[x]^b.eo[i])};}
function inverse(a){const b=unit();for(let i=0;i<8;i++){b.cp[a.cp[i]]=i;b.co[a.cp[i]]=(3-a.co[i])%3;}for(let i=0;i<12;i++){b.ep[a.ep[i]]=i;b.eo[a.ep[i]]=a.eo[i];}return b;}
const turns=[];
const cyclesC=[[0,1,2,3],[0,3,7,4],[0,4,5,1],[4,7,6,5],[1,5,6,2],[2,6,7,3]],cyclesE=[[0,1,2,3],[0,11,4,8],[1,8,5,9],[4,7,6,5],[2,9,6,10],[3,10,7,11]];
for(let f=0;f<6;f++){let q=unit();for(let k=0;k<4;k++){q.cp[cyclesC[f][(k+1)%4]]=cyclesC[f][k];q.ep[cyclesE[f][(k+1)%4]]=cyclesE[f][k];if(f%3!==0)q.co[cyclesC[f][k]]=f===1?2-k%2:1+k%2;if(f%3===2)q.eo[cyclesE[f][k]]=1;}turns.push(q,multiply(q,q),multiply(multiply(q,q),q));}
const A=Array.from({length:18},(_,i)=>i), B=[0,1,2,4,7,9,10,11,13,16];
function permRank(p){let r=0;for(let i=0;i<p.length;i++){let n=0;for(let j=i+1;j<p.length;j++)n+=p[j]<p[i]?1:0;r=r*(p.length-i)+n;}return r;}
const factorial=[1,1,2,6,24,120,720,5040,40320];
function permDecode(r,n){let pool=Array.from({length:n},(_,i)=>i),p=[];for(let i=n-1;i>=0;i--){let k=Math.floor(r/factorial[i]);r%=factorial[i];p.push(pool.splice(k,1)[0]);}return p;}
function oriRank(p,b){let r=0;for(let i=0;i<p.length-1;i++)r=r*b+p[i];return r;}
function oriDecode(r,n,b){let p=Array(n).fill(0),sum=0;for(let i=n-2;i>=0;i--){p[i]=r%b;sum+=p[i];r=Math.floor(r/b);}p[n-1]=(b-sum%b)%b;return p;}
const masks=[3840],index=new Uint16Array(4096);for(let x=0;x<4096;x++){let n=0;for(let y=x;y;y&=y-1)n++;if(n===4&&x!==3840)masks.push(x);}masks.forEach((m,i)=>index[m]=i);
function slice(p){let m=0;for(let i=0;i<12;i++)if(p[i]>=8)m|=1<<i;return index[m];}
function table(n,ms,unpack,step,pack){const t=new Uint16Array(n*ms.length);for(let x=0;x<n;x++){const p=unpack(x);for(let j=0;j<ms.length;j++)t[x*ms.length+j]=pack(step(p,turns[ms[j]]));}return t;}
// Phase one: twist, flip, and the four middle-layer edge positions.
const T=table(2187,A,x=>oriDecode(x,8,3),(p,m)=>m.cp.map((v,i)=>(p[v]+m.co[i])%3),p=>oriRank(p,3));
const G=table(2048,A,x=>oriDecode(x,12,2),(p,m)=>m.ep.map((v,i)=>p[v]^m.eo[i]),p=>oriRank(p,2));
const S=table(495,A,x=>masks[x],(p,m)=>{let s=0;for(let i=0;i<12;i++)if(p&(1<<m.ep[i]))s|=1<<i;return s;},p=>index[p]);
// Phase two: all eight corner / UD-edge permutations and four slice edges.
const P=table(40320,B,x=>permDecode(x,8),(p,m)=>m.cp.map(v=>p[v]),permRank);
const Q=table(40320,B,x=>permDecode(x,8),(p,m)=>m.ep.slice(0,8).map(v=>p[v]),permRank);
const R=table(24,B,x=>permDecode(x,4),(p,m)=>m.ep.slice(8).map(v=>p[v-8]),permRank);
function database(a,b,na,nb,w){const d=new Uint8Array(na*nb).fill(255),queue=new Uint32Array(na*nb);d[0]=0;let head=0,tail=1;while(head<tail){let x=queue[head++],ai=Math.floor(x/nb)*w,bi=x%nb*w,v=d[x]+1;for(let j=0;j<w;j++){let y=a[ai+j]*nb+b[bi+j];if(d[y]===255){d[y]=v;queue[tail++]=y;}}}return d;}
// Full BFS distances in paired coordinates; no pruning data is shipped.
const TS=database(T,S,2187,495,18),GS=database(G,S,2048,495,18),TG=database(T,G,2187,2048,18),PR=database(P,R,40320,24,10),QR=database(Q,R,40320,24,10);
// Cache moves that decrease or preserve each paired-coordinate bound.
// A parent intersects three masks instead of probing tables per child.
function boundMasks(d,a,b,nb){const down=new Uint32Array(d.length),flat=new Uint32Array(d.length);
 for(let x=0;x<d.length;x++){const ai=Math.floor(x/nb)*18,bi=x%nb*18,h=d[x];let lo=0,eq=0;
  for(let m=0;m<18;m++){const v=d[a[ai+m]*nb+b[bi+m]];if(v<h)lo|=1<<m;if(v<=h)eq|=1<<m;}
  down[x]=lo;flat[x]=eq;
 }return {down,flat};
}
const tsMasks=boundMasks(TS,T,S,495),gsMasks=boundMasks(GS,G,S,495),tgMasks=boundMasks(TG,T,G,2048);
const nextA=Array.from({length:7},(_,f)=>A.filter(m=>Math.floor(m/3)!==f&&Math.floor(m/3)!==f-3));
const moveBits=nextA.map(ms=>ms.reduce((bits,m)=>bits|(1<<m),0));
const moveRanks=nextA.map(ms=>{const ranks=new Uint8Array(18);ms.forEach((m,k)=>ranks[m]=k+1);return ranks;});
const nextB=Array.from({length:7},(_,f)=>B.map((m,j)=>j).filter(j=>Math.floor(B[j]/3)!==f&&Math.floor(B[j]/3)!==f-3));
// Relabel both cubies and positions by a proper rotation. The three frames use
// each of the three pairs of opposite faces as phase two's quarter-turn axis.
const maps=[[0,1,2,3,4,5],[1,2,0,4,5,3],[2,0,1,5,3,4]];
function rotate(a,map){const out=unit();for(let i=0;i<8;i++){let dest=CN[i].split('').map(c=>F[map[F.indexOf(c)]]),piece=CN[a.cp[i]].split('').map(c=>F[map[F.indexOf(c)]]);let j=CN.findIndex(n=>dest.every(c=>n.includes(c)));for(let k=0;k<3;k++){let target=CN[j].indexOf(dest[(k+a.co[i])%3]);if('UD'.includes(piece[k]))out.co[j]=target;}out.cp[j]=CN.findIndex(n=>piece.every(c=>n.includes(c)));}for(let i=0;i<12;i++){let dest=EN[i].split('').map(c=>F[map[F.indexOf(c)]]),piece=EN[a.ep[i]].split('').map(c=>F[map[F.indexOf(c)]]);let j=EN.findIndex(n=>dest.every(c=>n.includes(c))),p=EN.findIndex(n=>piece.every(c=>n.includes(c)));out.ep[j]=p;out.eo[j]=EN[j].indexOf(dest[(EN[p].indexOf(piece[0])+a.eo[i])%2]);}return out;}
// Each cube receives six fixed 6.5-million-node frame budgets (39 million total).
// Before the first solution, reserve the frame for completing an endpoint.
// Later endpoints get at most 90,000 nodes, retaining the incumbent on cutoff.
const WORK=6500000, LOCAL=90000;
function solve(original){let best=null,bestN=32,stats=[];
 for(let frame=0;frame<6;frame++){
  const map=maps[frame%3],cube=rotate(frame<3?original:inverse(original),map),path=new Int8Array(40);let nodes=0,leaves=0,p2end=0,split=0,rootOrder=nextB[6];
  function second(c,e,s,left,last,at){if(++nodes>p2end)return false;if(PR[c*24+s]>left||QR[e*24+s]>left)return false;if(left===0)return true;let ci=c*10,ei=e*10,si=s*10;for(const j of (at===split?rootOrder:nextB[last])){path[at]=B[j];if(second(P[ci+j],Q[ei+j],R[si+j],left-1,Math.floor(B[j]/3),at+1))return true;if(nodes>p2end)return false;}return false;}
  // Each subgroup endpoint is a different phase-one prefix. Phase two
  // tries increasing suffix lengths, with its first moves ordered by lower bound.
  function endpoint(depth){leaves++;let a=cube;for(let i=0;i<depth;i++)a=multiply(a,turns[path[i]]);let c=permRank(a.cp),e=permRank(a.ep.slice(0,8)),s=permRank(a.ep.slice(8));let low=Math.max(PR[c*24+s],QR[e*24+s]);
   if(depth+low>=bestN)return;
   split=depth;
   rootOrder=nextB[depth?Math.floor(path[depth-1]/3):6].slice().sort((a,b)=>Math.max(PR[P[c*10+a]*24+R[s*10+a]],QR[Q[e*10+a]*24+R[s*10+a]])-Math.max(PR[P[c*10+b]*24+R[s*10+b]],QR[Q[e*10+b]*24+R[s*10+b]]));
   p2end=Math.min(WORK,nodes+(best===null?WORK:LOCAL));for(let d=low;d<=18&&depth+d<bestN;d++){if(second(c,e,s,d,depth?Math.floor(path[depth-1]/3):6,depth)){let ans=Array.from(path.slice(0,depth+d)).map(m=>map.indexOf(Math.floor(m/3))*3+m%3);if(frame>=3)ans=ans.reverse().map(m=>Math.floor(m/3)*3+2-m%3);best=ans;bestN=ans.length;break;}if(nodes>p2end)break;}}
  // Iterative deepening enumerates multiple prefixes through depth thirteen.
  // Adjacent equal faces and redundant opposite-face orders are excluded.
  // Reject children in the parent and update coordinates only for survivors.
  // Paired distances change by at most one per move, so two masks suffice.
  function first(t,g,s,left,last,at){
   if(left===0){if(t===0&&g===0&&s===0&&(at===0||!B.includes(path[at-1])))endpoint(at);return;}
   const ti=t*18,gi=g*18,si=s*18,remaining=left-1,moves=nextA[last];
   const x=t*495+s,y=g*495+s,z=t*2048+g,th=TS[x],gh=GS[y],zh=TG[z];
   const allowed=(left===th?tsMasks.down[x]:left===th+1?tsMasks.flat[x]:262143)
    &(left===gh?gsMasks.down[y]:left===gh+1?gsMasks.flat[y]:262143)
    &(left===zh?tgMasks.down[z]:left===zh+1?tgMasks.flat[z]:262143);
   let bits=allowed&moveBits[last],scanned=0;const ranks=moveRanks[last];
   // Visit set bits in the original move order. Rank gaps count rejected
   // children too, preserving the original node budget and cutoff exactly.
   while(bits){
    const bit=bits&-bits,m=31-Math.clz32(bit),rank=ranks[m];bits^=bit;
    nodes+=rank-scanned;scanned=rank;if(nodes>WORK){nodes=WORK+1;return;}
    path[at]=m;first(T[ti+m],G[gi+m],S[si+m],remaining,Math.floor(m/3),at+1);
    if(nodes>WORK)return;
   }
   nodes=Math.min(WORK+1,nodes+moves.length-scanned);
  }
  let t=oriRank(cube.co,3),g=oriRank(cube.eo,2),s=slice(cube.ep),low=Math.max(TS[t*495+s],GS[g*495+s],TG[t*2048+g]);for(let d=low;d<=13&&d<bestN;d++){if(++nodes>WORK)break;first(t,g,s,d,6,0);if(nodes>WORK)break;}stats.push([nodes,leaves,bestN]);if(bestN<=16)break;
 }
 if(best===null)throw Error('Search budget exhausted without solution');let check=original;for(const m of best)check=multiply(check,turns[m]);if(check.cp.some((x,i)=>x!==i)||check.ep.some((x,i)=>x!==i)||check.co.some(x=>x)||check.eo.some(x=>x))throw Error('Internal solution verification failed');return {best,stats};}
const input=process.env.MAKEFUN_INPUT_DIR??'/input',output=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of readdirSync(input).sort()){const cube=decode(readFileSync(join(input,id,'cube.txt'),'utf8').trim()),{best,stats}=solve(cube);mkdirSync(join(output,id),{recursive:true});writeFileSync(join(output,id,'solution.txt'),best.map(m=>F[Math.floor(m/3)]+['','2',"'"][m%3]).join(' ')+'\n');console.error(JSON.stringify({id,moves:best.length,stats}));}
