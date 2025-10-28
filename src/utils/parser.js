// src/utils/parser.js
import dagre from "dagre";

let idCounter = 0;
const getId = () => `node-${idCounter++}`;

// Recursive traversal to build nodes and edges
function traverse(value, path = "$", parentId = null, nodes = [], edges = []) {
  const id = getId();
  const nodeType = Array.isArray(value)
    ? "array"
    : value && typeof value === "object"
    ? "object"
    : "primitive";

  // Push current node
  nodes.push({
    id,
    data: {
      label: path.split(".").slice(-1)[0] || "$",
      type: nodeType,
      path,
      value,
    },
    position: { x: 0, y: 0 },
  });

  // Add edge if has a parent
  if (parentId) {
    edges.push({
      id: `edge-${parentId}-${id}`,
      source: parentId,
      target: id,
    });
  }

  // Recurse into objects / arrays
  if (nodeType === "object") {
    Object.keys(value).forEach((key) => {
      traverse(value[key], `${path}.${key}`, id, nodes, edges);
    });
  } else if (nodeType === "array") {
    value.forEach((v, i) => {
      traverse(v, `${path}[${i}]`, id, nodes, edges);
    });
  }

  return { nodes, edges };
}

// Arrange nodes with Dagre layout
export function buildNodesAndEdges(obj) {
  idCounter = 0;
  const { nodes, edges } = traverse(obj);

  const g = new dagre.graphlib.Graph();
  g.setGraph({ rankdir: "TB", nodesep: 80, ranksep: 100 });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((n) => g.setNode(n.id, { width: 150, height: 50 }));
  edges.forEach((e) => g.setEdge(e.source, e.target));

  dagre.layout(g);

  nodes.forEach((n) => {
    const pos = g.node(n.id);
    n.position = { x: pos.x, y: pos.y };
  });

  return { nodes, edges };
}

export function findNodeByPath(nodes, pathStr) {
  if (!pathStr) return null;
  const normalized = pathStr.trim().replace(/^\$\./, "").replace(/^\$/, "");
  return (
    nodes.find((n) => n.data.path.endsWith(normalized)) ||
    nodes.find((n) => n.data.path === normalized)
  );
}
