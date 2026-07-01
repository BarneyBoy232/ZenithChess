import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { parsePGN, serializePGN, updateNode, findNodeById } from '../utils/pgn';

// Find the path (array of nodes) from root to targetId
function findPath(tree, targetId) {
  function search(node, path) {
    if (!node) return null;
    const next = [...path, node];
    if (node.id === targetId) return next;
    const fromNext = search(node.next, next);
    if (fromNext) return fromNext;
    // Variations are siblings — they share the parent path (exclude current node)
    for (const v of (node.variations || [])) {
      const found = search(v, path);
      if (found) return found;
    }
    return null;
  }
  return search(tree, []);
}

// Replay the path to get FEN
function fenForPath(path) {
  const c = new Chess();
  for (const n of path) {
    try { c.move(n.san); } catch { break; }
  }
  return c.fen();
}

export function usePGN() {
  const [headers, setHeaders] = useState({ Event: '?', White: '?', Black: '?', Result: '*' });
  const [tree, setTree]       = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [boardFen, setBoardFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [error, setError]     = useState(null);

  const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  const loadPGN = useCallback((pgnText) => {
    setError(null);
    const result = parsePGN(pgnText);
    if (!result) {
      setError('Could not parse PGN. Check the format and try again.');
      return;
    }
    setHeaders(result.headers);
    setTree(result.tree);
    setSelectedId(null);
    setBoardFen(START_FEN);
  }, []);

  const selectNodeById = useCallback((nodeId, currentTree) => {
    if (!nodeId) { setSelectedId(null); setBoardFen(START_FEN); return; }
    const path = findPath(currentTree, nodeId);
    if (!path) return;
    setSelectedId(nodeId);
    setBoardFen(fenForPath(path));
  }, []);

  // Go to next move in current line
  const goNext = useCallback((currentTree, currentId) => {
    if (!currentTree) return;
    if (!currentId) {
      // Nothing selected — start at root
      selectNodeById(currentTree.id, currentTree);
      return;
    }
    const node = findNodeById(currentTree, currentId);
    if (node?.next) selectNodeById(node.next.id, currentTree);
  }, [selectNodeById]);

  // Go to previous move (parent in path)
  const goPrev = useCallback((currentTree, currentId) => {
    if (!currentTree || !currentId) return;
    const path = findPath(currentTree, currentId);
    if (!path || path.length < 2) {
      // Already at root — go to start position
      setSelectedId(null);
      setBoardFen(START_FEN);
      return;
    }
    const parent = path[path.length - 2];
    selectNodeById(parent.id, currentTree);
  }, [selectNodeById]);

  const updateNodeData = useCallback((nodeId, updater) => {
    setTree(prev => updateNode(prev, nodeId, updater));
  }, []);

  const exportPGN = useCallback(() => serializePGN(headers, tree), [headers, tree]);

  return {
    headers, setHeaders,
    tree,
    selectedId,
    boardFen,
    error,
    loadPGN,
    selectNode:   (id)  => selectNodeById(id, tree),
    goNext:       ()    => goNext(tree, selectedId),
    goPrev:       ()    => goPrev(tree, selectedId),
    updateNodeData,
    exportPGN,
  };
}
