// NAG codes → classification labels/colours (matching chess.com)
export const NAG_MAP = {
  1:  { label: 'Good',        symbol: '!',  color: '#7fa650' },
  2:  { label: 'Mistake',     symbol: '?',  color: '#e58f2a' },
  3:  { label: 'Brilliant',   symbol: '!!', color: '#1bada6' },
  4:  { label: 'Blunder',     symbol: '??', color: '#ca3431' },
  5:  { label: 'Interesting', symbol: '!?', color: '#a88865' },
  6:  { label: 'Dubious',     symbol: '?!', color: '#df8a08' },
};

// ─── Zen metadata (stored in PGN comments as [%zen key:val ...]) ──────────────

const ZEN_TAG_RE = /\[%zen\s([^\]]*)\]/;

export function parseZenMeta(comment = '') {
  const m = comment.match(ZEN_TAG_RE);
  if (!m) return {};
  const meta = {};
  for (const pair of m[1].trim().split(/\s+/)) {
    const [k, v] = pair.split(':');
    if (k && v !== undefined)
      meta[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : Number(v);
  }
  return meta;
}

export function serializeZenMeta(meta) {
  if (!meta || !Object.keys(meta).length) return '';
  return `[%zen ${Object.entries(meta).map(([k,v]) => `${k}:${v}`).join(' ')}]`;
}

export function stripZenTag(comment = '') {
  return comment.replace(ZEN_TAG_RE, '').trim();
}

// ─── Tokeniser ────────────────────────────────────────────────────────────────

const INLINE_NAGS = { '!!': 3, '??': 4, '!?': 5, '?!': 6, '!': 1, '?': 2 };
const RESULTS = new Set(['1-0', '0-1', '1/2-1/2', '*']);

function tokenize(pgn) {
  // Strip BOM, normalise line endings, remove chess.com embedded tags except our own
  pgn = pgn
    .replace(/^﻿/, '')
    .replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    .replace(/\[%(?!zen)[^\]]*\]/g, '')   // strip [%clk...], [%eval...], [%arrow...] etc.
    .replace(/\{\s*\}/g, '');             // remove empty comments left over

  const tokens = [];
  let i = 0;

  while (i < pgn.length) {
    const ch = pgn[i];

    // Whitespace
    if (/\s/.test(ch)) { i++; continue; }

    // Header tag [Key "Value"]
    if (ch === '[') {
      const end = pgn.indexOf(']', i);
      if (end === -1) { i++; continue; }
      const inner = pgn.slice(i + 1, end);
      const m = inner.match(/^(\w+)\s+"(.*)"\s*$/);
      if (m) tokens.push({ type: 'header', name: m[1], value: m[2] });
      i = end + 1;
      continue;
    }

    // Comment { ... }
    if (ch === '{') {
      const end = pgn.indexOf('}', i);
      if (end === -1) { i++; continue; }
      tokens.push({ type: 'comment', value: pgn.slice(i + 1, end).trim() });
      i = end + 1;
      continue;
    }

    // Variation delimiters
    if (ch === '(') { tokens.push({ type: 'varstart' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'varend' });   i++; continue; }

    // NAG  $N
    if (ch === '$') {
      let j = i + 1;
      while (j < pgn.length && /\d/.test(pgn[j])) j++;
      tokens.push({ type: 'nag', value: parseInt(pgn.slice(i + 1, j), 10) });
      i = j;
      continue;
    }

    // Inline annotation symbols  !! ?? !? ?! ! ?
    let matched = false;
    for (const sym of ['!!', '??', '!?', '?!', '!', '?']) {
      if (pgn.startsWith(sym, i)) {
        tokens.push({ type: 'nag', value: INLINE_NAGS[sym] });
        i += sym.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    // Result tokens  1-0  0-1  1/2-1/2  *
    let result = null;
    if (pgn.startsWith('1/2-1/2', i)) { result = '1/2-1/2'; }
    else if (pgn.startsWith('1-0', i)) { result = '1-0'; }
    else if (pgn.startsWith('0-1', i)) { result = '0-1'; }
    else if (ch === '*') { result = '*'; }
    if (result) {
      tokens.push({ type: 'result', value: result });
      i += result.length;
      continue;
    }

    // Move number  1.  1...  12.
    if (/\d/.test(ch)) {
      let j = i;
      while (j < pgn.length && /\d/.test(pgn[j])) j++;
      while (j < pgn.length && pgn[j] === '.') j++;
      i = j;
      continue; // move numbers are not stored — ply is tracked by counter
    }

    // SAN move token — reads until whitespace or special char
    if (/[a-zA-Z]/.test(ch)) {
      let j = i;
      while (j < pgn.length && !/[\s{}()\[\]$!?]/.test(pgn[j])) j++;
      const word = pgn.slice(i, j);
      // Skip bare result words that weren't caught above (shouldn't happen but safety)
      if (!RESULTS.has(word)) tokens.push({ type: 'move', san: word });
      i = j;
      continue;
    }

    // Anything else (punctuation etc.) — skip
    i++;
  }

  return tokens;
}

// ─── Parser ───────────────────────────────────────────────────────────────────

let _uid = 0;

function parseLine(tokens, pos, ply) {
  // Returns { node | null, pos }
  if (pos >= tokens.length || tokens[pos].type !== 'move') return { node: null, pos };

  const tok = tokens[pos++];
  const node = {
    id: `n${++_uid}`,
    san: tok.san,
    ply,
    color: ply % 2 === 1 ? 'w' : 'b',
    nags: [],
    comment: '',
    zenMeta: {},
    variations: [],
    next: null,
  };

  // Collect NAGs, comments, and inline variations that decorate THIS move
  while (pos < tokens.length) {
    const t = tokens[pos];
    if (t.type === 'nag') {
      node.nags.push(t.value); pos++;
    } else if (t.type === 'comment') {
      node.comment = stripZenTag(t.value);
      node.zenMeta = parseZenMeta(t.value);
      pos++;
    } else if (t.type === 'varstart') {
      pos++; // consume (
      // Variation is an alternative at the same ply as this node
      const r = parseLine(tokens, pos, ply);
      if (r.node) node.variations.push(r.node);
      pos = r.pos;
      if (pos < tokens.length && tokens[pos].type === 'varend') pos++; // consume )
    } else {
      break;
    }
  }

  // Continue main line
  const r = parseLine(tokens, pos, ply + 1);
  node.next = r.node;
  pos = r.pos;

  return { node, pos };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function parsePGN(pgnText) {
  try {
    _uid = 0;
    const tokens = tokenize(pgnText);

    // Extract headers
    const headers = {};
    let i = 0;
    while (i < tokens.length && tokens[i].type === 'header') {
      headers[tokens[i].name] = tokens[i].value;
      i++;
    }

    // Parse moves starting from first move token
    const { node } = parseLine(tokens, i, 1);
    if (!node) return null;

    return { headers, tree: node, raw: pgnText };
  } catch (e) {
    console.error('PGN parse error:', e);
    return null;
  }
}

// ─── Serialiser ───────────────────────────────────────────────────────────────

function serializeNode(node) {
  if (!node) return '';
  const moveNum = Math.ceil(node.ply / 2);
  const isWhite = node.ply % 2 === 1;
  let out = isWhite ? `${moveNum}. ` : `${moveNum}... `;

  out += node.san;

  if (node.nags?.length) out += ' ' + node.nags.map(n => `$${n}`).join(' ');

  const zenStr = serializeZenMeta(node.zenMeta);
  const fullComment = [node.comment, zenStr].filter(Boolean).join(' ');
  if (fullComment) out += ` { ${fullComment} }`;

  for (const v of (node.variations || [])) {
    out += ` ( ${serializeNode(v)} )`;
  }

  if (node.next) out += ' ' + serializeNode(node.next);
  return out;
}

export function serializePGN(headers, tree) {
  let out = '';
  for (const [k, v] of Object.entries(headers)) out += `[${k} "${v}"]\n`;
  out += '\n';
  if (tree) out += serializeNode(tree);
  out += ' *\n';
  return out;
}

// ─── Utilities ────────────────────────────────────────────────────────────────

export function findNodeById(tree, id) {
  if (!tree) return null;
  if (tree.id === id) return tree;
  const fromNext = findNodeById(tree.next, id);
  if (fromNext) return fromNext;
  for (const v of (tree.variations || [])) {
    const found = findNodeById(v, id);
    if (found) return found;
  }
  return null;
}

export function updateNode(tree, id, updater) {
  if (!tree) return null;
  if (tree.id === id) return updater(tree);
  return {
    ...tree,
    next: updateNode(tree.next, id, updater),
    variations: (tree.variations || []).map(v => updateNode(v, id, updater)),
  };
}

export function flattenMainline(tree) {
  const nodes = [];
  let cur = tree;
  while (cur) { nodes.push(cur); cur = cur.next; }
  return nodes;
}
