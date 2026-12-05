import { BASIC, Cube, FACES } from './cube.mjs';

const Cnk = (n, k) => { if (n < k) return 0; if (k > n / 2) k = n - k; let s = 1; for (let i = n, j = 1; i !== n - k; i--, j++) { s *= i; s /= j; } return s; };
const factorial = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const rotL = (a, l, r) => { const t = a[l]; for (let i = l; i < r; i++) a[i] = a[i + 1]; a[r] = t; };
const rotR = (a, l, r) => { const t = a[r]; for (let i = r; i > l; i--) a[i] = a[i - 1]; a[l] = t; };

function permutationIndex(corners, start, end, fromEnd = false) {
  const maxOur = end - start, maxB = factorial(maxOur + 1), maxAll = corners ? 7 : 11, name = corners ? 'cp' : 'ep';
  const our = new Array(maxOur + 1).fill(0);
  return {
    set(cube, index) {
      for (let i = 0; i <= maxOur; i++) our[i] = i + start;
      let b = index % maxB, a = (index / maxB) | 0;
      const perm = cube[name]; for (let i = 0; i <= maxAll; i++) perm[i] = -1;
      for (let j = 1; j <= maxOur; j++) { let k = b % (j + 1); b = (b / (j + 1)) | 0; while (k > 0) { rotR(our, 0, j); k--; } }
      let x = maxOur;
      if (fromEnd) { for (let j = 0; j <= maxAll; j++) { const c = Cnk(maxAll - j, x + 1); if (a - c >= 0) { perm[j] = our[maxOur - x]; a -= c; x--; } } }
      else { for (let j = maxAll; j >= 0; j--) { const c = Cnk(j, x + 1); if (a - c >= 0) { perm[j] = our[x]; a -= c; x--; } } }
      return cube;
    },
    get(cube) {
      const perm = cube[name]; for (let i = 0; i <= maxOur; i++) our[i] = -1;
      let a = 0, b = 0, x = 0;
      if (fromEnd) { for (let j = maxAll; j >= 0; j--) if (start <= perm[j] && perm[j] <= end) { a += Cnk(maxAll - j, x + 1); our[maxOur - x] = perm[j]; x++; } }
      else { for (let j = 0; j <= maxAll; j++) if (start <= perm[j] && perm[j] <= end) { a += Cnk(j, x + 1); our[x] = perm[j]; x++; } }
      for (let j = maxOur; j >= 0; j--) { let k = 0; while (our[j] !== start + j) { rotL(our, 0, j); k++; } b = (j + 1) * b + k; }
      return a * maxB + b;
    },
  };
}
const COORD = {
  twist: { set(c, v) { let p = 0; for (let i = 6; i >= 0; i--) { const o = v % 3; v = (v / 3) | 0; c.co[i] = o; p += o; } c.co[7] = (3 - (p % 3)) % 3; return c; }, get(c) { let v = 0; for (let i = 0; i <= 6; i++) v = 3 * v + c.co[i]; return v; } },
  flip: { set(c, v) { let p = 0; for (let i = 10; i >= 0; i--) { const o = v % 2; v = (v / 2) | 0; c.eo[i] = o; p += o; } c.eo[11] = (2 - (p % 2)) % 2; return c; }, get(c) { let v = 0; for (let i = 0; i <= 10; i++) v = 2 * v + c.eo[i]; return v; } },
  URFtoDLF: permutationIndex(true, 0, 5), URtoUL: permutationIndex(false, 0, 2), UBtoDF: permutationIndex(false, 3, 5),
  URtoDF: permutationIndex(false, 0, 5), FRtoBR: permutationIndex(false, 8, 11, true),
};
const cornerParity = c => { let s = 0; for (let i = 7; i >= 1; i--) for (let j = i - 1; j >= 0; j--) if (c.cp[j] > c.cp[i]) s++; return s % 2; };

const N_TWIST = 2187, N_FLIP = 2048, N_FRtoBR = 11880, N_SLICE1 = 495, N_SLICE2 = 24;
const N_URFtoDLF = 20160, N_URtoDF = 20160, N_URtoUL = 1320, N_UBtoDF = 1320, N_PARITY = 2;
const PARITY_MOVE = [[1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1],[0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0]];
const MOVES2 = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];
const IN_MOVES2 = new Uint8Array(18); for (const m of MOVES2) IN_MOVES2[m] = 1;
const INV = Int8Array.from({ length: 18 }, (_, m) => ((m / 3) | 0) * 3 + (2 - (m % 3)));
const NEXT1 = Array.from({ length: 7 }, (_, last) => { const out = []; for (let f = 0; f < 6; f++) if (last === 6 || (f !== last && f !== last - 3)) for (let p = 0; p < 3; p++) out.push(f * 3 + p); return Int8Array.from(out); });
const NEXT2 = Array.from({ length: 7 }, (_, last) => Int8Array.from(MOVES2.filter((m) => last === 6 || (((m / 3) | 0) !== last && ((m / 3) | 0) !== last - 3))));

const T = {};
function moveTable(corners, coord, size) {
  const table = new Int32Array(size * 18), cube = new Cube(), apply = corners ? 'cornerMultiply' : 'edgeMultiply';
  for (let i = 0; i < size; i++) { COORD[coord].set(cube, i); for (let j = 0; j < 6; j++) { for (let k = 0; k < 3; k++) { cube[apply](BASIC[j]); table[i * 18 + j * 3 + k] = COORD[coord].get(cube); } cube[apply](BASIC[j]); } }
  return table;
}
function pruningBFS2(coordTable, nPerm) {
  const size = N_SLICE2 * nPerm * 2;
  const table = new Uint8Array(size).fill(255);
  const q = new Int32Array(size);
  table[0] = 0; q[0] = 0;
  let qh = 0, qt = 1;
  while (qh < qt) {
    const i = q[qh++], nd = table[i] + 1;
    const p = i & 1, ii = i >> 1, fr = ii % N_SLICE2, perm = (ii / N_SLICE2) | 0;
    const pB = perm * 18, fB = fr * 18, pm = PARITY_MOVE[p];
    for (let k = 0; k < 10; k++) {
      const m = MOVES2[k];
      const j = (coordTable[pB + m] * N_SLICE2 + T.FRtoBR[fB + m]) * 2 + pm[m];
      if (table[j] === 255) { table[j] = nd; q[qt++] = j; }
    }
  }
  return table;
}

let fst, fsMoveClass, fsMoveSym, twistConj, fsClass, fsSym;
let g1Head, g1Key, g1Moves, g1Next, g1Bloom;
let g2k1, g2k2, g2len, g2mv;
const G1_D = 6, G1_MASK = (1 << 22) - 1, G1_BLOOM_MASK = (1 << 24) - 1;
const G2_SIZE = 1 << 16, G2_MASK = G2_SIZE - 1;

const vec = { U:[0,1,0], R:[1,0,0], F:[0,0,1], D:[0,-1,0], L:[-1,0,0], B:[0,0,-1] };
const byVec = new Map(Object.entries(vec).map(([k,v])=>[v.join(','),k]));
const local = { U:[[0,0,-1],[1,0,0]], D:[[0,0,1],[1,0,0]], F:[[0,1,0],[1,0,0]], B:[[0,1,0],[-1,0,0]], R:[[0,1,0],[0,0,-1]], L:[[0,1,0],[0,0,1]] };
const fIdx = {U:0,R:1,F:2,D:3,L:4,B:5};
const i2p = [], p2i = new Map();
for (const f of FACES) { const n=vec[f],[up,rt]=local[f]; for(let r=0;r<3;r++) for(let col=0;col<3;col++){ const s=9*fIdx[f]+r*3+col; const p=[n[0]*2+up[0]*(1-r)+rt[0]*(col-1),n[1]*2+up[1]*(1-r)+rt[1]*(col-1),n[2]*2+up[2]*(1-r)+rt[2]*(col-1)]; i2p[s]=[p,f]; p2i.set(p.join(',')+':'+f,s); } }

const rot = str => { const rc=([x,y,z])=>[y,z,x], rv=v=>byVec.get(rc(v).join(',')), perm=new Int8Array(54); for(let s=0;s<54;s++){const[[x,y,z],f]=i2p[s];perm[p2i.get(rc([x,y,z]).join(',')+':'+rv(vec[f]))]=s;} let out=''; for(let i=0;i<54;i++) out+=rv(vec[str[perm[i]]]); return out; };
const invC = c => { const r=new Cube(); for(let i=0;i<8;i++){r.cp[c.cp[i]]=i;r.co[c.cp[i]]=(3-c.co[i])%3;} for(let i=0;i<12;i++){r.ep[c.ep[i]]=i;r.eo[c.ep[i]]=c.eo[i];} return r; };
const rotMoveMap = (times) => { const out=new Int8Array(18); for(let m=0;m<18;m++){let s=new Cube().apply([m]).toFacelets();for(let t=0;t<times;t++)s=rot(s);for(let m2=0;m2<18;m2++)if(new Cube().apply([m2]).toFacelets()===s){out[m2]=m;break;}} return out; };
const UNROT1 = rotMoveMap(1), UNROT2 = rotMoveMap(2);
const invMoves = ms => ms.slice().reverse().map(m => INV[m]);
let symMul, symMove;

export function initTables() {
  T.twist = moveTable(true, 'twist', N_TWIST);
  T.flip = moveTable(false, 'flip', N_FLIP);
  T.FRtoBR = moveTable(false, 'FRtoBR', N_FRtoBR);
  T.sliceMove = new Int16Array(N_SLICE1 * 18);
  for (let s = 0; s < N_SLICE1; s++) for (let m = 0; m < 18; m++) T.sliceMove[s * 18 + m] = (T.FRtoBR[s * 24 * 18 + m] / 24) | 0;
  T.URFtoDLF = moveTable(true, 'URFtoDLF', N_URFtoDLF);
  T.URtoDF = moveTable(false, 'URtoDF', N_URtoDF);
  T.URtoUL = moveTable(false, 'URtoUL', N_URtoUL);
  T.UBtoDF = moveTable(false, 'UBtoDF', N_UBtoDF);
  T.merge = new Int32Array(336 * 336);
  { const a = new Cube(), b = new Cube(); for (let x = 0; x < 336; x++) for (let y = 0; y < 336; y++) { COORD.URtoUL.set(a, x); COORD.UBtoDF.set(b, y); let v = 0; for (let i = 0; i < 8; i++) if (a.ep[i] !== -1) { if (b.ep[i] !== -1) { v = -1; break; } b.ep[i] = a.ep[i]; } T.merge[x * 336 + y] = v === -1 ? -1 : COORD.URtoDF.get(b); } }
  T.sliceURFtoDLFParity = pruningBFS2(T.URFtoDLF, N_URFtoDLF);
  T.sliceURtoDFParity = pruningBFS2(T.URtoDF, N_URtoDF);

  const symPerms = [], symMaps = [];
  for (let k = 0; k < 4; k++) for (let u = 0; u < 2; u++) for (let m = 0; m < 2; m++) {
    const fn = ([x, y, z]) => { let a=x,b=y,c=z; if(m)a=-a; if(u){b=-b;c=-c;} for(let i=0;i<k;i++){const na=-c,nc=a;a=na;c=nc;} return [a,b,c]; };
    const rv = v => byVec.get(fn(v).join(',')); const perm = new Int8Array(54);
    for (let s = 0; s < 54; s++) { const [[x,y,z],f] = i2p[s]; perm[p2i.get(fn([x,y,z]).join(',') + ':' + rv(vec[f]))] = s; }
    symPerms.push(perm);
    symMaps.push(str => { let out = ''; for (let i = 0; i < 54; i++) out += rv(vec[str[perm[i]]]); return out; });
  }
  const ff = (face, n) => 9 * FACES.indexOf(face) + n - 1;
  const CF = [[ff('U',9),ff('R',1),ff('F',3)],[ff('U',7),ff('F',1),ff('L',3)],[ff('U',1),ff('L',1),ff('B',3)],[ff('U',3),ff('B',1),ff('R',3)],[ff('D',3),ff('F',9),ff('R',7)],[ff('D',1),ff('L',9),ff('F',7)],[ff('D',7),ff('B',9),ff('L',7)],[ff('D',9),ff('R',9),ff('B',7)]];
  const EF = [[ff('U',6),ff('R',2)],[ff('U',8),ff('F',2)],[ff('U',4),ff('L',2)],[ff('U',2),ff('B',2)],[ff('D',6),ff('R',8)],[ff('D',2),ff('F',8)],[ff('D',4),ff('L',8)],[ff('D',8),ff('B',8)],[ff('F',6),ff('R',4)],[ff('F',4),ff('L',6)],[ff('B',6),ff('L',4)],[ff('B',4),ff('R',6)]];
  const cSlotMap = Array.from({ length: 16 }, () => new Int8Array(8)), eSlotMap = Array.from({ length: 16 }, () => new Int8Array(12)), eFlipMap = Array.from({ length: 16 }, () => new Int8Array(12));
  for (let s = 0; s < 16; s++) {
    const perm = symPerms[s];
    for (let i = 0; i < 8; i++) { const f0 = perm[CF[i][0]]; for (let j = 0; j < 8; j++) if (CF[j][0] === f0) cSlotMap[s][i] = j; }
    for (let i = 0; i < 12; i++) { const f0 = perm[EF[i][0]]; for (let j = 0; j < 12; j++) { if (EF[j][0] === f0) { eSlotMap[s][i] = j; eFlipMap[s][i] = 0; } else if (EF[j][1] === f0) { eSlotMap[s][i] = j; eFlipMap[s][i] = 1; } } }
  }
  const symInv = new Int8Array(16);
  symMul = Array.from({ length: 16 }, () => new Int8Array(16));
  symMove = Array.from({ length: 16 }, () => new Int8Array(18));
  for (let s1 = 0; s1 < 16; s1++) for (let s2 = 0; s2 < 16; s2++) for (let s3 = 0; s3 < 16; s3++) {
    let ok = true; for (let i = 0; i < 54; i++) if (symPerms[s2][symPerms[s1][i]] !== symPerms[s3][i]) { ok = false; break; }
    if (ok) { symMul[s1][s2] = s3; if (s3 === 0) symInv[s1] = s2; break; }
  }
  for (let s = 0; s < 16; s++) for (let m = 0; m < 18; m++) {
    const target = symMaps[s](new Cube().apply([m]).toFacelets());
    for (let m2 = 0; m2 < 18; m2++) if (new Cube().apply([m2]).toFacelets() === target) { symMove[s][m] = m2; break; }
  }
  twistConj = new Uint16Array(2187 * 16);
  { const c = new Cube(), d = new Cube(); for (let t = 0; t < 2187; t++) { COORD.twist.set(c, t); for (let s = 0; s < 16; s++) { const m = s & 1, cm = cSlotMap[s]; for (let i = 0; i < 8; i++) d.co[i] = m ? ((3 - c.co[cm[i]]) % 3) : c.co[cm[i]]; twistConj[t * 16 + s] = COORD.twist.get(d); } } }

  fsClass = new Int32Array(2048 * 495).fill(-1);
  fsSym = new Uint8Array(2048 * 495);
  const repFS = new Int32Array(65000), stabMask = new Uint16Array(65000);
  let numCls = 0;
  {
    const c = new Cube(), d = new Cube();
    const setSliceOnly = (cb, a) => { cb.ep.fill(0); let x = 3; for (let j = 0; j < 12; j++) { const ck = Cnk(11 - j, x + 1); if (a >= ck) { cb.ep[j] = 8 + (3 - x); a -= ck; x--; } } };
    const getSliceOnly = (cb) => { let a = 0, x = 0; for (let j = 11; j >= 0; j--) if (cb.ep[j] >= 8) { a += Cnk(11 - j, x + 1); x++; } return a; };
    for (let f = 0; f < 2048; f++) {
      COORD.flip.set(c, f);
      for (let sl = 0; sl < 495; sl++) {
        const idx = f * 495 + sl; if (fsClass[idx] !== -1) continue;
        setSliceOnly(c, sl); const cid = numCls++; repFS[cid] = idx; let sm = 0;
        for (let s = 0; s < 16; s++) {
          const em = eSlotMap[s], ef = eFlipMap[s];
          for (let i = 0; i < 12; i++) { const j = em[i], inSP = c.ep[j] >= 8; d.ep[i] = inSP ? 8 : 0; d.eo[i] = c.eo[j] ^ ef[i] ^ (inSP ? ef[8] : 0); }
          const idx2 = COORD.flip.get(d) * 495 + getSliceOnly(d);
          if (idx2 === idx) sm |= (1 << s);
          if (fsClass[idx2] === -1) { fsClass[idx2] = cid; fsSym[idx2] = symInv[s]; }
        }
        stabMask[cid] = sm;
      }
    }
  }
  fsMoveClass = new Uint16Array(numCls * 18);
  fsMoveSym = new Uint8Array(numCls * 18);
  for (let cid = 0; cid < numCls; cid++) {
    const raw = repFS[cid], f = (raw / 495) | 0, sl = raw - f * 495;
    for (let m = 0; m < 18; m++) { const idx2 = T.flip[f * 18 + m] * 495 + T.sliceMove[sl * 18 + m]; fsMoveClass[cid * 18 + m] = fsClass[idx2]; fsMoveSym[cid * 18 + m] = fsSym[idx2]; }
  }
  fst = new Uint8Array(numCls * 2187).fill(255); fst[0] = 0;
  {
    const qC = new Uint16Array(1000000), qT = new Uint16Array(1000000), qD = new Uint8Array(1000000);
    qC[0] = 0; qT[0] = 0; qD[0] = 0; let qh = 0, qt = 1;
    while (qh < qt) {
      const cid = qC[qh], tw = qT[qh], d = qD[qh++], nd = d + 1, cB = cid * 18, tB = tw * 18;
      for (let m = 0; m < 18; m++) {
        const nc = fsMoveClass[cB + m], ns = fsMoveSym[cB + m], nt = twistConj[T.twist[tB + m] * 16 + ns], ni = nc * 2187 + nt;
        if (fst[ni] === 255) {
          fst[ni] = nd; if (nd < 7) { qC[qt] = nc; qT[qt] = nt; qD[qt++] = nd; }
          const sm = stabMask[nc]; if (sm !== 1) for (let s = 1; s < 16; s++) if (sm & (1 << s)) { const nt2 = twistConj[nt * 16 + s], ni2 = nc * 2187 + nt2; if (fst[ni2] === 255) { fst[ni2] = nd; if (nd < 7) { qC[qt] = nc; qT[qt] = nt2; qD[qt++] = nd; } } }
        }
      }
    }
  }
  const Ttw = T.twist;
  for (const d of [7, 8]) {
    const nd = d + 1;
    for (let cid = 0; cid < numCls; cid++) {
      const cB = cid * 18, base = cid * 2187;
      for (let tw = 0; tw < 2187; tw++) if (fst[base + tw] === d) {
        const tB = tw * 18;
        for (let m = 0; m < 18; m++) {
          const nc = fsMoveClass[cB + m], ns = fsMoveSym[cB + m], nt = twistConj[Ttw[tB + m] * 16 + ns], ni = nc * 2187 + nt;
          if (fst[ni] === 255) { fst[ni] = nd; const sm = stabMask[nc]; if (sm !== 1) for (let s = 1; s < 16; s++) if (sm & (1 << s)) { const ni2 = nc * 2187 + twistConj[nt * 16 + s]; if (fst[ni2] === 255) fst[ni2] = nd; } }
        }
      }
    }
  }
  for (let i = 0; i < fst.length; i++) if (fst[i] === 255) fst[i] = 10;

  const MAX_G1 = 3450000;
  g1Head = new Int32Array(1 << 22).fill(-1);
  g1Key = new Uint32Array(MAX_G1);
  g1Moves = new Int32Array(MAX_G1);
  g1Next = new Int32Array(MAX_G1);
  g1Bloom = new Uint32Array(1 << 19);
  let g1Cnt = 0;
  {
    const NXT_CAP = 350000;
    let curF = new Uint16Array(30000), curT = new Uint16Array(30000), curS = new Uint16Array(30000), curLF = new Int8Array(30000), curMV = new Int32Array(30000);
    let nxtF = new Uint16Array(NXT_CAP), nxtT = new Uint16Array(NXT_CAP), nxtS = new Uint16Array(NXT_CAP), nxtLF = new Int8Array(NXT_CAP), nxtMV = new Int32Array(NXT_CAP);
    curF[0] = 0; curT[0] = 0; curS[0] = 0; curLF[0] = 6; curMV[0] = 0; let curN = 1;
    for (let d = 1; d <= G1_D; d++) {
      let nxtN = 0;
      for (let i = 0; i < curN; i++) {
        const f0 = curF[i], t0 = curT[i], s0 = curS[i], lf = curLF[i], mv0 = curMV[i];
        for (let m = 0; m < 18; m++) {
          if (d === 1 && IN_MOVES2[m]) continue;
          const mf = (m / 3) | 0; if (lf !== 6 && (mf === lf || mf === lf + 3)) continue;
          const im = INV[m], nf = T.flip[f0 * 18 + im], nt = T.twist[t0 * 18 + im], ns = T.sliceMove[s0 * 18 + im], nmv = mv0 * 18 + m;
          if (d === G1_D) {
            const k = ((nf * N_TWIST + nt) * N_SLICE1 + ns) >>> 0;
            const hh = Math.imul(k ^ (k >>> 16), 0x85ebca6b) >>> 0;
            const bh = hh & G1_BLOOM_MASK;
            g1Bloom[bh >>> 5] |= (1 << (bh & 31));
            const h = hh & G1_MASK;
            g1Key[g1Cnt] = k; g1Moves[g1Cnt] = nmv; g1Next[g1Cnt] = g1Head[h]; g1Head[h] = g1Cnt++;
          } else { nxtF[nxtN] = nf; nxtT[nxtN] = nt; nxtS[nxtN] = ns; nxtLF[nxtN] = mf; nxtMV[nxtN] = nmv; nxtN++; }
        }
      }
      curN = nxtN;
      if (d < G1_D) {
        if (d === 1) { curF = nxtF; curT = nxtT; curS = nxtS; curLF = nxtLF; curMV = nxtMV; nxtF = new Uint16Array(NXT_CAP); nxtT = new Uint16Array(NXT_CAP); nxtS = new Uint16Array(NXT_CAP); nxtLF = new Int8Array(NXT_CAP); nxtMV = new Int32Array(NXT_CAP); }
        else { [curF, nxtF] = [nxtF, curF]; [curT, nxtT] = [nxtT, curT]; [curS, nxtS] = [nxtS, curS]; [curLF, nxtLF] = [nxtLF, curLF]; [curMV, nxtMV] = [nxtMV, curMV]; }
      }
    }
  }

  g2k1 = new Uint32Array(G2_SIZE).fill(0xffffffff);
  g2k2 = new Uint32Array(G2_SIZE);
  g2len = new Uint8Array(G2_SIZE);
  g2mv = new Int32Array(G2_SIZE);
  {
    const qUD = [0], qUF = [0], qFR = [0], qP = [0], qD = [0], qMV = [0], qLF = [6];
    const put = (ud, uf, fr, p, d, mv) => {
      const k1 = ((ud << 5) | fr) >>> 0, k2 = ((uf << 1) | p) >>> 0;
      let h = (Math.imul(k1 ^ k2, 0x9e3779b1) >>> 0) & G2_MASK;
      while (g2k1[h] !== 0xffffffff) { if (g2k1[h] === k1 && g2k2[h] === k2) return false; h = (h + 1) & G2_MASK; }
      g2k1[h] = k1; g2k2[h] = k2; g2len[h] = d; g2mv[h] = mv; return true;
    };
    put(0, 0, 0, 0, 0, 0); let qh = 0;
    while (qh < qUD.length) {
      const ud = qUD[qh], uf = qUF[qh], fr = qFR[qh], p = qP[qh], d = qD[qh], mv = qMV[qh], lf = qLF[qh]; qh++;
      if (d >= 5) continue;
      for (const m of MOVES2) {
        const mf = (m / 3) | 0; if (lf !== 6 && (mf === lf || mf === lf + 3)) continue;
        const im = INV[m], nud = T.URtoDF[ud * 18 + im], nuf = T.URFtoDLF[uf * 18 + im], nfr = T.FRtoBR[fr * 18 + im], np = PARITY_MOVE[p][im], nmv = mv * 18 + m;
        if (put(nud, nuf, nfr, np, d + 1, nmv)) { qUD.push(nud); qUF.push(nuf); qFR.push(nfr); qP.push(np); qD.push(d + 1); qMV.push(nmv); qLF.push(mf); }
      }
    }
  }
}

const g2Lookup = (ud, uf, fr, p) => {
  const k1 = ((ud << 5) | fr) >>> 0, k2 = ((uf << 1) | p) >>> 0;
  let h = (Math.imul(k1 ^ k2, 0x9e3779b1) >>> 0) & G2_MASK;
  while (g2k1[h] !== 0xffffffff) { if (g2k1[h] === k1 && g2k2[h] === k2) return h; h = (h + 1) & G2_MASK; }
  return -1;
};

export function solveOne(s0, totalBudget) {
  let budget = totalBudget;
  const c = Cube.fromFacelets(s0), s1 = rot(s0), s2 = rot(s1), c1 = Cube.fromFacelets(s1), c2 = Cube.fromFacelets(s2);
  const views = [
    { cube: c, unmap: ms => ms }, { cube: c1, unmap: ms => ms.map(m => UNROT1[m]) }, { cube: c2, unmap: ms => ms.map(m => UNROT2[m]) },
    { cube: invC(c), unmap: ms => invMoves(ms) }, { cube: invC(c1), unmap: ms => invMoves(ms).map(m => UNROT1[m]) }, { cube: invC(c2), unmap: ms => invMoves(ms).map(m => UNROT2[m]) },
  ];
  const V = views.map(({ cube }) => {
    const f0 = COORD.flip.get(cube), t0c = COORD.twist.get(cube), fr0 = COORD.FRtoBR.get(cube), s0v = (fr0 / 24) | 0;
    const fs = f0 * 495 + s0v, cid0 = fsClass[fs], sym0 = fsSym[fs], tw0 = twistConj[t0c * 16 + sym0];
    return {
      f0, t0c, s0v, cid0, tw0, sym0, h0: fst[cid0 * 2187 + tw0],
      frtobr0: fr0, parity0: cornerParity(cube),
      urftodlf0: COORD.URFtoDLF.get(cube), urtoul0: COORD.URtoUL.get(cube), ubtodf0: COORD.UBtoDF.get(cube),
    };
  });
  const path = new Int8Array(64);
  let best = null, bestLen = 25, spent = 0, stop = false;
  const dist2 = (u, uf, fr, p) => { const a = T.sliceURtoDFParity[(N_SLICE2 * u + fr) * 2 + p], b = T.sliceURFtoDLFParity[(N_SLICE2 * uf + fr) * 2 + p]; return a > b ? a : b; };

  for (let d1 = 0; d1 <= 15 && d1 < bestLen && !stop; d1++) {
    if (bestLen <= 15) break;
    if (bestLen === 16 && d1 >= 12) break;
    if (bestLen === 17 && d1 >= 13) break;
    const useMitm = d1 >= 12;
    const targetDepth = useMitm ? d1 - G1_D : d1;
    for (let vi = 0; vi < V.length && d1 < bestLen && !stop; vi++) {
      const v0 = V[vi];
      if (v0.h0 > d1) continue;
      function phase2(depth, togo, ud, uf, fr, p, last) {
        if (++spent > budget) { stop = true; return false; }
        if (togo <= 5) {
          const h = g2Lookup(ud, uf, fr, p);
          if (h !== -1 && g2len[h] <= togo) {
            let mv = g2mv[h], dl = g2len[h];
            for (let j = 0; j < dl; j++) { path[depth + j] = mv % 18; mv = (mv / 18) | 0; }
            best = views[vi].unmap(Array.from(path.subarray(0, depth + dl))); bestLen = depth + dl; return true;
          }
          return false;
        }
        if (dist2(ud, uf, fr, p) > togo) return false;
        const next = NEXT2[last];
        for (let k = 0; k < next.length; k++) {
          const m = next[k]; path[depth] = m;
          if (phase2(depth + 1, togo - 1, T.URtoDF[ud * 18 + m], T.URFtoDLF[uf * 18 + m], T.FRtoBR[fr * 18 + m], PARITY_MOVE[p][m], (m / 3) | 0)) return true;
          if (stop) return false;
        }
        return false;
      }
      function startPhase2(depth) {
        let uf = v0.urftodlf0, fr = v0.frtobr0, p = v0.parity0, ul = v0.urtoul0, df = v0.ubtodf0;
        for (let i = 0; i < depth; i++) { const m = path[i]; uf = T.URFtoDLF[uf * 18 + m]; fr = T.FRtoBR[fr * 18 + m]; p = PARITY_MOVE[p][m]; ul = T.URtoUL[ul * 18 + m]; df = T.UBtoDF[df * 18 + m]; }
        const ud = T.merge[ul * 336 + df], maxD2 = bestLen - 1 - depth;
        if (maxD2 <= 5) {
          const h = g2Lookup(ud, uf, fr, p);
          if (h !== -1 && g2len[h] <= maxD2) {
            let mv = g2mv[h], dl = g2len[h];
            for (let j = 0; j < dl; j++) { path[depth + j] = mv % 18; mv = (mv / 18) | 0; }
            best = views[vi].unmap(Array.from(path.subarray(0, depth + dl))); bestLen = depth + dl;
          }
          return;
        }
        const d2min = dist2(ud, uf, fr, p); if (d2min > maxD2) return;
        const last = depth === 0 ? 6 : (path[depth - 1] / 3) | 0;
        for (let d2 = Math.max(6, d2min); depth + d2 < bestLen; d2++) { if (phase2(depth, d2, ud, uf, fr, p, last)) return; if (stop) return; }
      }
      function phase1(depth, togo, cid, tw, sym, last) {
        if (togo === 0) { if (cid === 0 && tw === 0 && (depth === 0 || !IN_MOVES2[path[depth - 1]])) startPhase2(depth); return; }
        const next = NEXT1[last], smArr = symMove[sym], cB = cid * 18, tgo = togo - 1;
        for (let k = 0; k < next.length; k++) {
          if (++spent > budget) { stop = true; return; }
          const m = next[k], mr = smArr[m];
          const cid2 = fsMoveClass[cB + mr], ns = fsMoveSym[cB + mr];
          const tw2 = twistConj[T.twist[tw * 18 + mr] * 16 + ns];
          if (tgo < 10 && fst[cid2 * 2187 + tw2] > tgo) continue;
          path[depth] = m;
          phase1(depth + 1, tgo, cid2, tw2, symMul[ns][sym], (m / 3) | 0);
          if (stop || d1 >= bestLen) return;
        }
      }
      function phase1Mitm(depth, togo, cid, tw, sym, last, f, t, sl) {
        if (togo === 0) {
          const k = ((f * N_TWIST + t) * N_SLICE1 + sl) >>> 0;
          const hh = Math.imul(k ^ (k >>> 16), 0x85ebca6b) >>> 0;
          const bh = hh & G1_BLOOM_MASK;
          if (!(g1Bloom[bh >>> 5] & (1 << (bh & 31)))) return;
          const h = hh & G1_MASK;
          for (let ei = g1Head[h]; ei !== -1; ei = g1Next[ei]) {
            if (g1Key[ei] === k) {
              let mv = g1Moves[ei]; const m0 = mv % 18;
              if (depth > 0) { const mf = (m0 / 3) | 0; if (mf === last || mf === last - 3) continue; }
              for (let j = 0; j < G1_D; j++) { path[depth + j] = mv % 18; mv = (mv / 18) | 0; }
              startPhase2(d1);
              if (stop || d1 >= bestLen) return;
            }
          }
          return;
        }
        const next = NEXT1[last], smArr = symMove[sym], cB = cid * 18, tgo = togo - 1, lim = tgo + G1_D;
        for (let k = 0; k < next.length; k++) {
          if (++spent > budget) { stop = true; return; }
          const m = next[k], mr = smArr[m];
          const cid2 = fsMoveClass[cB + mr], ns = fsMoveSym[cB + mr];
          const tw2 = twistConj[T.twist[tw * 18 + mr] * 16 + ns];
          if (lim < 10 && fst[cid2 * 2187 + tw2] > lim) continue;
          path[depth] = m;
          phase1Mitm(depth + 1, tgo, cid2, tw2, symMul[ns][sym], (m / 3) | 0, T.flip[f * 18 + m], T.twist[t * 18 + m], T.sliceMove[sl * 18 + m]);
          if (stop || d1 >= bestLen) return;
        }
      }
      const oldBudget = budget;
      if (useMitm) {
        const remLeft = totalBudget - spent;
        const share = d1 === 13 ? Math.floor(remLeft * 0.7 / (V.length - vi)) : Math.floor(remLeft / (V.length - vi));
        budget = Math.min(totalBudget, spent + Math.max(500000, share));
        phase1Mitm(0, targetDepth, v0.cid0, v0.tw0, v0.sym0, 6, v0.f0, v0.t0c, v0.s0v);
      } else {
        phase1(0, targetDepth, v0.cid0, v0.tw0, v0.sym0, 6);
      }
      budget = oldBudget;
      if (spent < totalBudget) stop = false;
    }
  }
  return { moves: best ?? [], nodes: spent };
}
