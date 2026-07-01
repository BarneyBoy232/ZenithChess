import { parse } from '@mliebelt/pgn-parser';

// NAG codes to classification labels/colors (matching chess.com)
export const NAG_MAP = {
  1:  { label: 'Good',        symbol: '!',  color: '#7fa650' }, // !
  2:  { label: 'Mistake',     symbol: '?',  color: '#e58f2a' }, // ?
  3:  { label: 'Brilliant',   symbol: '!!', color: '#1bada6' }, // !!
  4:  { label: 'Blunder',     symbol: '??', color: '#ca3431' }, // ??
  5:  { label: 'Interesting', symbol: '!?', color: '#a88865' }, // !?
  6:  { label: 'Dubious',     symbol: '?!', color: '#df8a08' }, // ?!
  7:  { label: 'Best',        symbol: '⊕',  color: '#5c8fcc' }, // forced/best
  10: { label: 'Even',        symbol: '=',  color: '#888888' },
  14: { label: 'White ±',     symbol: '±',  color: '#aaaaaa' },
  15: { label: 'Black ±',     symbol: '∓',  color: '#777777' },
  16: { label: 'White +−',    symbol: '+−', color: '#ffffff' },
  17: { label: 'Black +−',    symbol: '−+', color: '#333333' },
  18: { label: 'Decisive',    symbol: '+−', color: '#ffffff' },
  19: { label: 'Decisive',    symbol: '−+', color: '#333333' },
};

// Zenith-specific custom metadata stored in comments as JSON tags
// e.g. {[%zen bestLine:true commonality:1 winrate:54.2]}
const ZEN_TAG_RE = /\[%zen\s([^\]]*)\]/;

export function parseZenMeta(comment = '') {
  const match = comment.match(ZEN_TAG_RE);
  if (!match) return {};
  const pairs = match[1].trim().split(/\s+/);
  const meta = {};
  for (const pair of pairs) {
    const [k, v] = pair.split(':');
    if (k && v !== undefined) meta[k] = v === 'true' ? true : v === 'false' ? false : isNaN(v) ? v : Number(v);
  }
  return meta;
}

export function serializeZenMeta(meta) {
  if (!meta || Object.keys(meta).length === 0) return '';
  const pairs = Object.entries(meta).map(([k, v]) => `${k}:${v}`).join(' ');
  return `[%zen ${pairs}]`;
}

export function stripZenTag(comment = '') {
  return comment.replace(ZEN_TAG_RE, '').trim();
}

// Convert parsed PGN game into our internal tree format
export function buildTree(parsedGame) {
  if (!parsedGame) return null;

  function processMove(move, depth = 0, ply = 0) {
    const nags = (move.nag || []).map(n => {
      const num = parseInt(n.replace('$', ''), 10);
      return num;
    });

    const rawComment = move.comment?.text || '';
    const zenMeta = parseZenMeta(rawComment);
    const cleanComment = stripZenTag(rawComment);

    const node = {
      id: `${ply}-${move.notation?.notation || 'start'}-${Math.random().toString(36).slice(2, 7)}`,
      san: move.notation?.notation || '',
      ply,
      color: ply % 2 === 0 ? 'b' : 'w', // ply 0 is white's first move
      nags,
      comment: cleanComment,
      zenMeta,
      variations: [],
      next: null,
    };

    // Main line continues
    if (move.next) {
      node.next = processMove(move.next, depth, ply + 1);
    }

    // Variations (alternative lines at this point)
    if (move.variations && move.variations.length > 0) {
      node.variations = move.variations.map(varLine => {
        if (varLine && varLine[0]) return processMove(varLine[0], depth + 1, ply);
        return null;
      }).filter(Boolean);
    }

    return node;
  }

  const moves = parsedGame.moves || [];
  if (moves.length === 0) return null;

  return processMove(moves[0], 0, 1);
}

// Remove chess.com-specific embedded comment tags that break the parser
// e.g. [%clk 1:30:00], [%arrow Ge2e4], [%cal Ge2e4], [%eval 0.5]
// We preserve our own [%zen ...] tags
function sanitizePGN(pgn) {
  return pgn
    .replace(/^﻿/, '')                    // strip BOM
    .replace(/\r\n/g, '\n').replace(/\r/g, '\n') // normalize line endings
    .replace(/\[%(?!zen)[^\]]*\]/g, '')        // strip chess.com tags (not zen)
    .replace(/\{\s*\}/g, '')                   // remove empty comments left behind
    .trim();
}

export function parsePGN(pgnText) {
  const clean = sanitizePGN(pgnText);
  // Try 'games' first (handles multiple games), fall back to 'game'
  for (const rule of ['games', 'game']) {
    try {
      const result = parse(clean, { startRule: rule });
      const game = rule === 'games' ? result?.[0] : result;
      if (!game) continue;
      const headers = {};
      (game.tags || []).forEach(t => { headers[t.name] = t.value; });
      const tree = buildTree(game);
      if (tree) return { headers, tree, raw: pgnText };
    } catch (e) {
      // try next rule
    }
  }
  console.error('PGN parse failed after sanitization');
  return null;
}

// Serialize our tree back to PGN
function serializeNode(node) {
  if (!node) return '';
  const moveNum = Math.ceil(node.ply / 2);
  const isWhite = node.ply % 2 === 1;
  let out = '';

  if (isWhite) out += `${moveNum}. `;
  else if (node.ply === node.ply) out += `${moveNum}... `;

  out += node.san;

  if (node.nags && node.nags.length > 0) {
    out += ' ' + node.nags.map(n => `$${n}`).join(' ');
  }

  const zenStr = serializeZenMeta(node.zenMeta);
  const fullComment = [node.comment, zenStr].filter(Boolean).join(' ');
  if (fullComment) out += ` { ${fullComment} }`;

  // Variations before main line continuation
  if (node.variations && node.variations.length > 0) {
    for (const v of node.variations) {
      out += ` ( ${serializeNode(v)} )`;
    }
  }

  if (node.next) out += ' ' + serializeNode(node.next);
  return out;
}

export function serializePGN(headers, tree) {
  let out = '';
  for (const [k, v] of Object.entries(headers)) {
    out += `[${k} "${v}"]\n`;
  }
  out += '\n';
  if (tree) out += serializeNode(tree);
  out += ' *\n';
  return out;
}

// Flatten tree to array of nodes in mainline order
export function flattenMainline(tree) {
  const nodes = [];
  let cur = tree;
  while (cur) {
    nodes.push(cur);
    cur = cur.next;
  }
  return nodes;
}

// Get path from root to a node by id
export function findNodeById(tree, id) {
  if (!tree) return null;
  if (tree.id === id) return tree;
  if (tree.next) {
    const found = findNodeById(tree.next, id);
    if (found) return found;
  }
  for (const v of (tree.variations || [])) {
    const found = findNodeById(v, id);
    if (found) return found;
  }
  return null;
}

// Update a node in the tree immutably, returns new tree
export function updateNode(tree, id, updater) {
  if (!tree) return null;
  if (tree.id === id) return updater(tree);
  return {
    ...tree,
    next: updateNode(tree.next, id, updater),
    variations: (tree.variations || []).map(v => updateNode(v, id, updater)),
  };
}
