import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  applyEdgeChanges,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import { buildNodesAndEdges, findNodeByPath } from "../utils/parser";

const CustomNode = ({ data }) => {
  const val = data?.value;
  const bgColor =
    data?.type === "object"
      ? "#e0e7ff"
      : data?.type === "array"
      ? "#dcfce7"
      : "#fef3c7";
  const borderColor =
    data?.type === "object"
      ? "#4f46e5"
      : data?.type === "array"
      ? "#16a34a"
      : "#f59e0b";

  return (
    <div
      style={{
        border: `2px solid ${borderColor}`,
        background: bgColor,
        borderRadius: 8,
        padding: "6px 10px",
        minWidth: 120,
        fontSize: 13,
        boxShadow: data.highlight
          ? "0 0 10px 2px rgba(79,70,229,0.4)"
          : "0 2px 4px rgba(0,0,0,0.1)",
        cursor: "pointer",
        textAlign: "center",
      }}
      title={`${data.path}: ${JSON.stringify(val)}`}
    >
      <strong>{data.label}</strong>
      <div style={{ color: "#6b7280", fontSize: 12, marginTop: 4 }}>
        {typeof val === "object"
          ? Array.isArray(val)
            ? "Array"
            : "Object"
          : String(val)}
      </div>
    </div>
  );
};

const nodeTypes = { custom: CustomNode };

const TreeVisualizer = forwardRef(({ data }, ref) => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const reactFlowWrapper = useRef(null);
  const reactFlowInstanceRef = useRef(null);

  useEffect(() => {
    if (!data) {
      setNodes([]);
      setEdges([]);
      setMessage("");
      return;
    }
    const { nodes: builtNodes, edges: builtEdges } = buildNodesAndEdges(data);
    const enriched = builtNodes.map((n) => ({
      ...n,
      type: "custom",
    }));

    setNodes(enriched);
    setEdges(
      builtEdges.map((e) => ({
        ...e,
        type: "smoothstep",
        animated: false,
        style: { stroke: "#9ca3af", strokeWidth: 1.8 },
      }))
    );
    setMessage(`Tree generated: ${enriched.length} nodes`);

    // Auto-fit the layout
    setTimeout(() => {
      if (reactFlowInstanceRef.current) {
        reactFlowInstanceRef.current.fitView({ duration: 600 });
      }
    }, 300);
  }, [data]);

  React.useImperativeHandle(ref, () => ({
    clear: () => {
      setNodes([]);
      setEdges([]);
      setSearch("");
      setMessage("");
    },
  }));

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onInit = useCallback((rfi) => {
    reactFlowInstanceRef.current = rfi;
  }, []);

  const handleSearch = () => {
    if (!search || nodes.length === 0) {
      setMessage("No nodes to search");
      return;
    }
    const found = findNodeByPath(nodes, search);
    if (!found) {
      setMessage("No match found");
      return;
    }
    setMessage("Match found");
    setNodes((nds) =>
      nds.map((n) =>
        n.id === found.id
          ? { ...n, data: { ...n.data, highlight: true } }
          : { ...n, data: { ...n.data, highlight: false } }
      )
    );
    const rf = reactFlowInstanceRef.current;
    if (rf)
      rf.setCenter(found.position.x, found.position.y, {
        duration: 400,
        zoom: 1.2,
      });
  };

  const clearHighlights = () => {
    setNodes((nds) =>
      nds.map((n) => ({ ...n, data: { ...n.data, highlight: false } }))
    );
    setMessage("");
    setSearch("");
  };

  const handleNodeClick = useCallback((_, node) => {
    const path = node.data?.path || "";
    navigator.clipboard
      .writeText(path)
      .then(() => alert("Copied path: " + path))
      .catch(() => alert("Copy failed"));
  }, []);

  return (
    <div className="visualizer">
      <div className="viz-toolbar">
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input
            className="search-input"
            placeholder="Search by path (e.g. $.user.address.city or items[0].name)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn" onClick={handleSearch}>
            Search
          </button>
          <button className="btn" onClick={clearHighlights}>
            Clear
          </button>
        </div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>
          Tip: Click any node to copy its path
        </div>
      </div>

      <div className="reactflow-wrapper" ref={reactFlowWrapper}>
        <ReactFlow
          nodes={nodes}
          edges={edges.map((e) => ({
  ...e,
  type: "smoothstep",
  animated: false,
  style: { stroke: "#6b7280", strokeWidth: 1.5 },
}))}

          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          onInit={onInit}
          nodesDraggable={false}
          nodesConnectable={false}
          panOnDrag
          nodeTypes={nodeTypes}
          onNodeClick={handleNodeClick}
        >
          <Background gap={16} color="#ccc" />
          <Controls showInteractive={true} />
          <MiniMap
            nodeStrokeColor={(n) =>
              n.data?.type === "object"
                ? "#4f46e5"
                : n.data?.type === "array"
                ? "#16a34a"
                : "#f59e0b"
            }
          />
        </ReactFlow>
      </div>

      <div className="status">
        <small>{message}</small>
      </div>
    </div>
  );
});

export default TreeVisualizer;
