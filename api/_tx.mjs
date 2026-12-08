// THE SMALL TOOLS of the trade office (api/line.mjs) · 4 Dec 2026
//
// What is here: how a list of instructions becomes the bytes a wallet is asked to sign, and how those bytes
// are tried on the chain before anyone is asked. Nothing in this file signs, sends or holds a key of anyone's:
// the signature slots of every transaction made here are zeros, and the only thing sent to the chain's node
// is a question (a balance, a blockhash, a simulation with signature checks off).
//
//   b58enc, b58dec, isKey   Solana's own alphabet, both ways, and "is this a 32-byte address"
//   plain                   one instruction in one shape, whoever built it (Phoenix's REST builders say
//                           programId / keys / data; Phoenix's SDK says programAddress / accounts / data)
//   compile                 instructions + fee payer + blockhash → an unsigned legacy transaction's wire bytes
//   split                   the same instructions in as few transactions as fit (1232 bytes each), in order
//   rpc, fresh, simulate, landed   the chain's node, through the key the office keeps (HELIUS_API_KEY)
//   ready                   compile, simulate, and say what happened
//
// A legacy message is used because the venue publishes no address lookup table (its exchange keys carry none,
// and neither does its SDK: read 4 Dec 2026). A transaction that does not fit is split, never squeezed.

const A58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
export const LIMIT = 1232;
const BUDGET = 'ComputeBudget111111111111111111111111111111';

export const b58dec = (str) => {
  let n = 0n;
  for (const c of String(str)) { const i = A58.indexOf(c); if (i < 0) throw new Error('not base58'); n = n * 58n + BigInt(i); }
  let hex = n.toString(16); if (hex.length % 2) hex = '0' + hex;
  const body = n === 0n ? [] : hex.match(/../g).map((h) => parseInt(h, 16));
  let zeros = 0; for (const c of String(str)) { if (c === '1') zeros++; else break; }
  return Uint8Array.from([...new Array(zeros).fill(0), ...body]);
};
export const b58enc = (bytes) => {
  let n = 0n; for (const b of bytes) n = (n << 8n) | BigInt(b);
  let s = ''; while (n > 0n) { s = A58[Number(n % 58n)] + s; n /= 58n; }
  for (const b of bytes) { if (b === 0) s = '1' + s; else break; }
  return s;
};
export const isKey = (s) => { if (typeof s !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return false; try { return b58dec(s).length === 32; } catch (e) { return false; } };
export const isSig = (s) => { if (typeof s !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(s)) return false; try { return b58dec(s).length === 64; } catch (e) { return false; } };

/* One instruction in one shape. The SDK's roles are the chain library's: 0 read, 1 write, 2 read and sign, 3 write and sign. */
export const plain = (ix) => {
  if (ix && ix.program && ix.keys && ix.data instanceof Uint8Array) return ix;
  if (ix && ix.programId) return { program: String(ix.programId), keys: (ix.keys || []).map((k) => ({ key: String(k.pubkey), signer: !!k.isSigner, writable: !!k.isWritable })), data: Uint8Array.from(ix.data || []) };
  if (ix && ix.programAddress) return { program: String(ix.programAddress), keys: (ix.accounts || []).map((a) => ({ key: String(a.address), signer: a.role >= 2, writable: a.role === 1 || a.role === 3 })), data: Uint8Array.from(ix.data || []) };
  throw new Error('an instruction in a shape the office does not know');
};

const shortvec = (n) => { const out = []; for (;;) { const b = n & 0x7f; n >>= 7; if (n) out.push(b | 0x80); else { out.push(b); break; } } return out; };

/* THE COMPILER. The order of the accounts is the chain's rule: who signs and may be written (the fee payer first),
   who signs and is only read, who is written, who is only read. A program is an account that is only read unless
   an instruction says more of it. Every signature slot is left as zeros: the wallet fills its own. */
export const compile = (ixs, payer, blockhash) => {
  const list = ixs.map(plain), metas = new Map();
  const touch = (key, signer, writable) => { const m = metas.get(key) || { key, signer: false, writable: false }; m.signer = m.signer || signer; m.writable = m.writable || writable; metas.set(key, m); };
  touch(payer, true, true);
  for (const ix of list) for (const k of ix.keys) touch(k.key, k.signer, k.writable);
  for (const ix of list) touch(ix.program, false, false);
  const first = metas.get(payer), rank = (m) => (m.signer ? 0 : 2) + (m.writable ? 0 : 1);
  const keys = [first, ...[...metas.values()].filter((m) => m !== first).sort((a, b) => rank(a) - rank(b))];
  if (keys.length > 255) throw new Error('more accounts than a transaction can name');
  const signers = keys.filter((m) => m.signer), at = new Map(keys.map((m, i) => [m.key, i]));
  const msg = [signers.length, signers.filter((m) => !m.writable).length, keys.filter((m) => !m.signer && !m.writable).length, ...shortvec(keys.length)];
  for (const m of keys) msg.push(...b58dec(m.key));
  msg.push(...b58dec(blockhash), ...shortvec(list.length));
  for (const ix of list) msg.push(at.get(ix.program), ...shortvec(ix.keys.length), ...ix.keys.map((k) => at.get(k.key)), ...shortvec(ix.data.length), ...ix.data);
  const wire = Uint8Array.from([...shortvec(signers.length), ...new Array(64 * signers.length).fill(0), ...msg]);
  return { wire, size: wire.length, fits: wire.length <= LIMIT, signers: signers.map((m) => m.key), accounts: keys.length, instructions: list.length };
};

/* As few transactions as fit, in the order given. One instruction too big for a transaction by itself is an error, not a split. */
export const split = (ixs, payer, blockhash) => {
  const list = ixs.map(plain), groups = []; let cur = [];
  for (const ix of list) {
    if (compile([...cur, ix], payer, blockhash).fits) { cur.push(ix); continue; }
    if (!cur.length) throw new Error('one instruction is larger than a transaction');
    groups.push(cur); cur = [ix];
    if (!compile(cur, payer, blockhash).fits) throw new Error('one instruction is larger than a transaction');
  }
  if (cur.length) groups.push(cur);
  return groups;
};

/* THE CHAIN'S NODE. The key is read from the office's own environment and is in no answer and no error:
   an error made here names the method and the node's own words, never the address that was asked. */
const node = () => { const key = process.env.HELIUS_API_KEY; if (!key) { const e = new Error('the office has no key for the chain'); e.status = 503; throw e; } return 'https://mainnet.helius-rpc.com/?api-key=' + key; };
export const rpcUrl = () => node();
export const scrub = (text) => { const key = process.env.HELIUS_API_KEY; return key ? String(text).split(key).join('…') : String(text); };
export const rpc = async (method, params, ms = 9000) => {
  const url = node(); let last = null;
  /* a question that got no answer, or a busy one, is asked once more after a breath: a node drops a connection now and then, and nothing asked here changes anything */
  for (let go = 0; go < 2; go++) {
    if (go) await new Promise((r) => setTimeout(r, 350));
    const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
    try {
      let r; try { r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: c.signal }); }
      catch (x) { last = new Error('the chain did not answer ' + method); last.status = 502; continue; }
      if (r.status === 429 || r.status >= 500) { last = new Error('the chain answered ' + r.status + ' to ' + method); last.status = r.status === 429 ? 429 : 502; continue; }
      if (!r.ok) { const e = new Error('the chain answered ' + r.status + ' to ' + method); e.status = 502; throw e; }
      const j = await r.json();
      if (j.error) { const e = new Error(method + ': ' + scrub(j.error.message || 'refused')); e.status = 502; throw e; }
      return j.result;
    } finally { clearTimeout(t); }
  }
  throw last;
};
export const fresh = async () => { const r = await rpc('getLatestBlockhash', [{ commitment: 'confirmed' }]); return { blockhash: r.value.blockhash, lastValid: r.value.lastValidBlockHeight }; };

/* THE REHEARSAL. The chain runs the transaction against its present state and says what would happen; nothing is
   written and nobody has signed (signature checks are off for the question, which is why zeros will do). */
export const simulate = async (wire) => {
  const r = await rpc('simulateTransaction', [Buffer.from(wire).toString('base64'), { encoding: 'base64', sigVerify: false, replaceRecentBlockhash: true, commitment: 'confirmed' }], 12000);
  const v = (r && r.value) || {}, logs = v.logs || [];
  return { ok: !v.err, err: v.err ? (typeof v.err === 'string' ? v.err : JSON.stringify(v.err)) : null, units: v.unitsConsumed || 0, logs: logs.slice(-6).map((l) => String(l).slice(0, 220)) };
};
export const landed = async (sig) => {
  const r = await rpc('getSignatureStatuses', [[sig], { searchTransactionHistory: true }]), s = r && r.value && r.value[0];
  return s ? { seen: true, ok: !s.err, err: s.err ? JSON.stringify(s.err) : null, depth: s.confirmationStatus || null, slot: s.slot || null } : { seen: false };
};

const unitLimit = (units) => ({ program: BUDGET, keys: [], data: Uint8Array.from([2, units & 255, (units >> 8) & 255, (units >> 16) & 255, (units >>> 24) & 255]) });
const outOfBudget = (sim) => /ComputationalBudgetExceeded|exceeded CUs meter|Computational budget exceeded/i.test((sim.err || '') + ' ' + sim.logs.join(' '));

/* READY: one transaction, compiled and rehearsed. If the only trouble is the chain's default allowance of compute,
   the transaction asks for what the rehearsal used and a fifth more, and is rehearsed again. No fee is set here:
   what the transaction pays for its place is the wallet's to add, as wallets do. */
export const ready = async (ixs, payer, hash) => {
  const h = hash || await fresh(); let list = ixs.map(plain), t = compile(list, payer, h.blockhash);
  if (!t.fits) return { fits: false, size: t.size, accounts: t.accounts, instructions: t.instructions };
  let sim = await simulate(t.wire);
  if (!sim.ok && outOfBudget(sim) && !list.some((ix) => ix.program === BUDGET)) {
    const tall = [unitLimit(1400000), ...list], tt = compile(tall, payer, h.blockhash);
    if (tt.fits) { const again = await simulate(tt.wire); if (again.ok) { list = [unitLimit(Math.min(1400000, Math.ceil(again.units * 1.2) + 5000)), ...list]; t = compile(list, payer, h.blockhash); sim = again; } }
  }
  return { fits: true, tx: Buffer.from(t.wire).toString('base64'), size: t.size, accounts: t.accounts, instructions: t.instructions, signers: t.signers, lastValid: h.lastValid, sim };
};
