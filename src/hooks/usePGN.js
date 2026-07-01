import { useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import { parsePGN, serializePGN, updateNode, findNodeById, flattenMainline } from '../utils/pgn';

export function usePGN() {
  const [headers, setHeaders] = useState({ Event: '?', White: '?', Black: '?', Result: '*' });
  const [tree, setTree] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [boardFen, setBoardFen] = useState('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [error, setError] = useState(null);

  // Compute FEN for a given node by replaying moves to that point
  const getFenForNode = useCallback((targetId, rootTree) => {
    const chess = new Chess();
    function traverse(node) {
      if (!node) return false;
      chess.move(node.san);
      if (node.id === targetId) return true;
      // Try main line
      if (node.next && traverse(node.next)) return true;
      // Undo and try variations
      chess.undo();
      for (const v of (node.variations || [])) {
        chess.move(node.san); // re-apply this node's move before variation
        // Actually variations branch BEFORE this move - re-think
        // Variations in PGN are alternatives TO this move, not after
        chess.undo();
        const chess2 = new Chess();
        // We need a fresh replay - use the path approach instead
        return false;
      }
      return false;
    }
    // Simple approach: BFS to find path to node, replay path
    function findPath(node, targetId, path = []) {
      if (!node) return null;
      const newPath = [...path, node];
      if (node.id === targetId) return newPath;
      // Main line
      if (node.next) {
        const found = findPath(node.next, targetId, newPath);
        if (found) return found;
      }
      // Variations (these are siblings, not children - they branch from parent)
      for (const v of (node.variations || [])) {
        const found = findPath(v, targetId, path); // variations share same parent path (exclude current node)
        if (found) return found;
      }
      return null;
    }

    const path = findPath(rootTree, targetId);
    if (!path) return null;
    const c = new Chess();
    for (const n of path) {
      try { c.move(n.san); } catch { break; }
    }
    return c.fen();
  }, []);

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
    setBoardFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  }, []);

  const selectNode = useCallback((nodeId, currentTree) => {
    setSelectedId(nodeId);
    const fen = getFenForNode(nodeId, currentTree);
    if (fen) setBoardFen(fen);
  }, [getFenForNode]);

  const updateNodeData = useCallback((nodeId, updater) => {
    setTree(prev => {
      const newTree = updateNode(prev, nodeId, updater);
      return newTree;
    });
  }, []);

  const exportPGN = useCallback(() => {
    return serializePGN(headers, tree);
  }, [headers, tree]);

  return {
    headers, setHeaders,
    tree, setTree,
    selectedId,
    boardFen,
    error,
    loadPGN,
    selectNode: (id) => selectNode(id, tree),
    updateNodeData,
    exportPGN,
  };
}
