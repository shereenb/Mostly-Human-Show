import { useState, useEffect, useRef, useCallback } from "react";
import * as d3 from "d3";

// ─── DATA ──────────────────────────────────────────────────────────────────────

const STEPS = [
  {
    id: 0,
    title: "Start",
    description: "Empty graph. Let's build a network knowledge graph from scratch.",
    nodes: [],
    links: [],
  },
  {
    id: 1,
    title: "Step 1: Add Devices",
    description: "We start with device nodes — routers, switches, firewalls across two sites.",
    nodes: [
      { id: "core-rtr-01", label: "core-rtr-01", type: "Device", role: "core-router", site: "Boston", vendor: "Cisco", model: "ASR-1001-X" },
      { id: "core-rtr-02", label: "core-rtr-02", type: "Device", role: "core-router", site: "Boston", vendor: "Cisco", model: "ASR-1001-X" },
      { id: "dist-sw-01", label: "dist-sw-01", type: "Device", role: "distribution-switch", site: "Boston", vendor: "Cisco", model: "C9300" },
      { id: "dist-sw-02", label: "dist-sw-02", type: "Device", role: "distribution-switch", site: "Boston", vendor: "Cisco", model: "C9300" },
      { id: "dist-sw-03", label: "dist-sw-03", type: "Device", role: "distribution-switch", site: "Boston", vendor: "Cisco", model: "C9300" },
      { id: "fw-01", label: "fw-01", type: "Device", role: "firewall", site: "Boston", vendor: "Palo Alto", model: "PA-3260" },
      { id: "border-rtr-01", label: "border-rtr-01", type: "Device", role: "border-router", site: "Boston", vendor: "Cisco", model: "ASR-9001" },
      { id: "core-rtr-03", label: "core-rtr-03", type: "Device", role: "core-router", site: "Denver", vendor: "Cisco", model: "ASR-1001-X" },
      { id: "dist-sw-04", label: "dist-sw-04", type: "Device", role: "distribution-switch", site: "Denver", vendor: "Cisco", model: "C9300" },
      { id: "dist-sw-05", label: "dist-sw-05", type: "Device", role: "distribution-switch", site: "Denver", vendor: "Cisco", model: "C9300" },
    ],
    links: [],
  },
  {
    id: 2,
    title: "Step 2: Add Interfaces & Links",
    description: "Each device has interfaces. Interfaces CONNECT_TO other interfaces — that's the physical topology.",
    nodes: [
      { id: "core-rtr-01:Gi0/1", label: "Gi0/1", type: "Interface", speed: "10Gbps", parent: "core-rtr-01" },
      { id: "core-rtr-01:Gi0/2", label: "Gi0/2", type: "Interface", speed: "10Gbps", parent: "core-rtr-01" },
      { id: "core-rtr-01:Gi0/3", label: "Gi0/3", type: "Interface", speed: "10Gbps", parent: "core-rtr-01" },
      { id: "core-rtr-02:Gi0/1", label: "Gi0/1", type: "Interface", speed: "10Gbps", parent: "core-rtr-02" },
      { id: "core-rtr-02:Gi0/2", label: "Gi0/2", type: "Interface", speed: "10Gbps", parent: "core-rtr-02" },
      { id: "dist-sw-01:Gi0/24", label: "Gi0/24", type: "Interface", speed: "10Gbps", parent: "dist-sw-01" },
      { id: "dist-sw-01:Gi0/23", label: "Gi0/23", type: "Interface", speed: "10Gbps", parent: "dist-sw-01" },
      { id: "dist-sw-02:Gi0/24", label: "Gi0/24", type: "Interface", speed: "10Gbps", parent: "dist-sw-02" },
      { id: "dist-sw-03:Gi0/1", label: "Gi0/1", type: "Interface", speed: "10Gbps", parent: "dist-sw-03" },
      { id: "dist-sw-03:Gi0/2", label: "Gi0/2", type: "Interface", speed: "10Gbps", parent: "dist-sw-03" },
      { id: "fw-01:eth1", label: "eth1", type: "Interface", speed: "10Gbps", parent: "fw-01" },
      { id: "fw-01:eth2", label: "eth2", type: "Interface", speed: "10Gbps", parent: "fw-01" },
      { id: "border-rtr-01:Gi0/1", label: "Gi0/1", type: "Interface", speed: "10Gbps", parent: "border-rtr-01" },
      { id: "core-rtr-03:Gi0/1", label: "Gi0/1", type: "Interface", speed: "10Gbps", parent: "core-rtr-03" },
      { id: "dist-sw-04:Gi0/24", label: "Gi0/24", type: "Interface", speed: "10Gbps", parent: "dist-sw-04" },
      { id: "dist-sw-05:Gi0/24", label: "Gi0/24", type: "Interface", speed: "10Gbps", parent: "dist-sw-05" },
    ],
    links: [
      { source: "core-rtr-01", target: "core-rtr-01:Gi0/1", type: "HAS_INTERFACE" },
      { source: "core-rtr-01", target: "core-rtr-01:Gi0/2", type: "HAS_INTERFACE" },
      { source: "core-rtr-01", target: "core-rtr-01:Gi0/3", type: "HAS_INTERFACE" },
      { source: "core-rtr-02", target: "core-rtr-02:Gi0/1", type: "HAS_INTERFACE" },
      { source: "core-rtr-02", target: "core-rtr-02:Gi0/2", type: "HAS_INTERFACE" },
      { source: "dist-sw-01", target: "dist-sw-01:Gi0/24", type: "HAS_INTERFACE" },
      { source: "dist-sw-01", target: "dist-sw-01:Gi0/23", type: "HAS_INTERFACE" },
      { source: "dist-sw-02", target: "dist-sw-02:Gi0/24", type: "HAS_INTERFACE" },
      { source: "dist-sw-03", target: "dist-sw-03:Gi0/1", type: "HAS_INTERFACE" },
      { source: "dist-sw-03", target: "dist-sw-03:Gi0/2", type: "HAS_INTERFACE" },
      { source: "fw-01", target: "fw-01:eth1", type: "HAS_INTERFACE" },
      { source: "fw-01", target: "fw-01:eth2", type: "HAS_INTERFACE" },
      { source: "border-rtr-01", target: "border-rtr-01:Gi0/1", type: "HAS_INTERFACE" },
      { source: "core-rtr-03", target: "core-rtr-03:Gi0/1", type: "HAS_INTERFACE" },
      { source: "dist-sw-04", target: "dist-sw-04:Gi0/24", type: "HAS_INTERFACE" },
      { source: "dist-sw-05", target: "dist-sw-05:Gi0/24", type: "HAS_INTERFACE" },
      { source: "core-rtr-01:Gi0/1", target: "dist-sw-01:Gi0/24", type: "CONNECTS_TO" },
      { source: "core-rtr-01:Gi0/2", target: "dist-sw-02:Gi0/24", type: "CONNECTS_TO" },
      { source: "core-rtr-01:Gi0/3", target: "dist-sw-03:Gi0/1", type: "CONNECTS_TO" },
      { source: "core-rtr-02:Gi0/1", target: "dist-sw-01:Gi0/23", type: "CONNECTS_TO" },
      { source: "core-rtr-02:Gi0/2", target: "dist-sw-03:Gi0/2", type: "CONNECTS_TO" },
      { source: "fw-01:eth1", target: "border-rtr-01:Gi0/1", type: "CONNECTS_TO" },
      { source: "fw-01:eth2", target: "core-rtr-01:Gi0/1", type: "CONNECTS_TO" },
      { source: "core-rtr-03:Gi0/1", target: "dist-sw-04:Gi0/24", type: "CONNECTS_TO" },
      { source: "core-rtr-03:Gi0/1", target: "dist-sw-05:Gi0/24", type: "CONNECTS_TO" },
    ],
  },
  {
    id: 3,
    title: "Step 3: Add VLANs & Subnets",
    description: "VLANs and subnets are conceptual nodes. Interfaces are MEMBER_OF VLANs. VLANs MAP_TO subnets.",
    nodes: [
      { id: "VLAN-100", label: "VLAN 100", type: "VLAN", name: "Management", vlan_id: 100 },
      { id: "VLAN-200", label: "VLAN 200", type: "VLAN", name: "User Traffic", vlan_id: 200 },
      { id: "VLAN-300", label: "VLAN 300", type: "VLAN", name: "Voice", vlan_id: 300 },
      { id: "VLAN-400", label: "VLAN 400", type: "VLAN", name: "Server", vlan_id: 400 },
      { id: "10.1.1.0/24", label: "10.1.1.0/24", type: "Subnet" },
      { id: "10.1.2.0/24", label: "10.1.2.0/24", type: "Subnet" },
      { id: "10.1.3.0/24", label: "10.1.3.0/24", type: "Subnet" },
      { id: "10.1.4.0/24", label: "10.1.4.0/24", type: "Subnet" },
    ],
    links: [
      { source: "dist-sw-01:Gi0/24", target: "VLAN-200", type: "MEMBER_OF" },
      { source: "dist-sw-01:Gi0/23", target: "VLAN-200", type: "MEMBER_OF" },
      { source: "dist-sw-02:Gi0/24", target: "VLAN-200", type: "MEMBER_OF" },
      { source: "dist-sw-02:Gi0/24", target: "VLAN-300", type: "MEMBER_OF" },
      { source: "dist-sw-03:Gi0/1", target: "VLAN-100", type: "MEMBER_OF" },
      { source: "dist-sw-03:Gi0/1", target: "VLAN-200", type: "MEMBER_OF" },
      { source: "dist-sw-03:Gi0/2", target: "VLAN-400", type: "MEMBER_OF" },
      { source: "VLAN-100", target: "10.1.1.0/24", type: "MAPS_TO" },
      { source: "VLAN-200", target: "10.1.2.0/24", type: "MAPS_TO" },
      { source: "VLAN-300", target: "10.1.3.0/24", type: "MAPS_TO" },
      { source: "VLAN-400", target: "10.1.4.0/24", type: "MAPS_TO" },
      { source: "10.1.1.0/24", target: "core-rtr-01", type: "ROUTED_BY" },
      { source: "10.1.2.0/24", target: "core-rtr-01", type: "ROUTED_BY" },
      { source: "10.1.2.0/24", target: "core-rtr-02", type: "ROUTED_BY" },
      { source: "10.1.3.0/24", target: "core-rtr-02", type: "ROUTED_BY" },
      { source: "10.1.4.0/24", target: "core-rtr-01", type: "ROUTED_BY" },
    ],
  },
  {
    id: 4,
    title: "Step 4: Add Sites & Applications",
    description: "Sites group devices by location. Applications map to subnets they use. The full picture emerges.",
    nodes: [
      { id: "Site-Boston", label: "Site-Boston", type: "Site" },
      { id: "Site-Denver", label: "Site-Denver", type: "Site" },
      { id: "Payment-App", label: "Payment App", type: "Application" },
      { id: "VoIP-Service", label: "VoIP Service", type: "Application" },
      { id: "Wireless-Network", label: "Wireless Network", type: "Application" },
    ],
    links: [
      { source: "core-rtr-01", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "core-rtr-02", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "dist-sw-01", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "dist-sw-02", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "dist-sw-03", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "fw-01", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "border-rtr-01", target: "Site-Boston", type: "LOCATED_AT" },
      { source: "core-rtr-03", target: "Site-Denver", type: "LOCATED_AT" },
      { source: "dist-sw-04", target: "Site-Denver", type: "LOCATED_AT" },
      { source: "dist-sw-05", target: "Site-Denver", type: "LOCATED_AT" },
      { source: "Payment-App", target: "10.1.4.0/24", type: "USES" },
      { source: "VoIP-Service", target: "10.1.3.0/24", type: "USES" },
      { source: "Wireless-Network", target: "10.1.2.0/24", type: "USES" },
    ],
  },
];

const QUERIES = [
  {
    id: "blast",
    title: "Blast Radius",
    question: "If core-rtr-01 goes down, what's affected?",
    cypher: `MATCH (d:Device {hostname: 'core-rtr-01'})-[*1..4]-(affected)\nRETURN DISTINCT labels(affected), affected`,
    highlightNodes: [
      "core-rtr-01", "core-rtr-01:Gi0/1", "core-rtr-01:Gi0/2", "core-rtr-01:Gi0/3",
      "dist-sw-01:Gi0/24", "dist-sw-02:Gi0/24", "dist-sw-03:Gi0/1",
      "dist-sw-01", "dist-sw-02", "dist-sw-03",
      "VLAN-100", "VLAN-200", "VLAN-400",
      "10.1.1.0/24", "10.1.2.0/24", "10.1.4.0/24",
      "Payment-App", "Wireless-Network", "Site-Boston"
    ],
    result: "13 nodes affected: 3 distribution switches, 3 VLANs, 3 subnets, 2 applications (Payment App, Wireless Network), Site-Boston"
  },
  {
    id: "vlan200",
    title: "VLAN 200 Membership",
    question: "Which devices participate in VLAN 200?",
    cypher: `MATCH (d:Device)-[:HAS_INTERFACE]->(i:Interface)\n      -[:MEMBER_OF]->(v:VLAN {vlan_id: 200})\nRETURN d.hostname, i.name`,
    highlightNodes: [
      "VLAN-200", "dist-sw-01:Gi0/24", "dist-sw-01:Gi0/23", "dist-sw-02:Gi0/24",
      "dist-sw-03:Gi0/1", "dist-sw-01", "dist-sw-02", "dist-sw-03"
    ],
    result: "3 devices: dist-sw-01 (Gi0/24, Gi0/23), dist-sw-02 (Gi0/24), dist-sw-03 (Gi0/1)"
  },
  {
    id: "change",
    title: "Change Impact",
    question: "Maintenance on VLAN 200 — what apps are affected?",
    cypher: `MATCH (app:Application)-[:USES]->(:Subnet)\n      -[:MAPS_TO]->(v:VLAN {vlan_id: 200})\nRETURN app.name`,
    highlightNodes: [
      "VLAN-200", "10.1.2.0/24", "Wireless-Network"
    ],
    result: "1 application affected: Wireless Network"
  },
  {
    id: "redundancy",
    title: "Redundancy Check",
    question: "Does Payment App have a redundant path?",
    cypher: `MATCH paths = allShortestPaths(\n  (app:Application {name:'Payment App'})\n  -[*]-(core:Device {role:'core-router'})\n)\nRETURN paths`,
    highlightNodes: [
      "Payment-App", "10.1.4.0/24", "core-rtr-01",
      "VLAN-400", "dist-sw-03:Gi0/2", "dist-sw-03",
      "core-rtr-01:Gi0/3", "dist-sw-03:Gi0/1"
    ],
    result: "Single path through core-rtr-01 only. No redundant path detected — single point of failure."
  },
];

const TYPE_COLORS = {
  Device: "#3b82f6",
  Interface: "#64748b",
  VLAN: "#a855f7",
  Subnet: "#f59e0b",
  Site: "#10b981",
  Application: "#ef4444",
};

const TYPE_SIZES = {
  Device: 18,
  Interface: 8,
  VLAN: 14,
  Subnet: 14,
  Site: 20,
  Application: 16,
};

// ─── GRAPH COMPONENT ───────────────────────────────────────────────────────────

function GraphVisualization({ nodes, links, highlightedNodes }) {
  const svgRef = useRef(null);
  const simRef = useRef(null);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    svg.selectAll("*").remove();

    const defs = svg.append("defs");
    const glow = defs.append("filter").attr("id", "glow");
    glow.append("feGaussianBlur").attr("stdDeviation", "3").attr("result", "blur");
    glow.append("feMerge").selectAll("feMergeNode")
      .data(["blur", "SourceGraphic"]).join("feMergeNode")
      .attr("in", d => d);

    const container = svg.append("g");

    const zoom = d3.zoom()
      .scaleExtent([0.2, 4])
      .on("zoom", (e) => container.attr("transform", e.transform));
    svg.call(zoom);

    const simNodes = nodes.map(d => ({ ...d }));
    const simLinks = links.map(d => ({
      source: simNodes.find(n => n.id === (typeof d.source === "string" ? d.source : d.source.id)) || d.source,
      target: simNodes.find(n => n.id === (typeof d.target === "string" ? d.target : d.target.id)) || d.target,
      type: d.type,
    })).filter(d => d.source && d.target);

    const sim = d3.forceSimulation(simNodes)
      .force("link", d3.forceLink(simLinks).id(d => d.id).distance(d => d.type === "HAS_INTERFACE" ? 35 : 80))
      .force("charge", d3.forceManyBody().strength(d => d.type === "Interface" ? -40 : -200))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(d => (TYPE_SIZES[d.type] || 12) + 8));

    simRef.current = sim;

    const link = container.append("g")
      .selectAll("line")
      .data(simLinks)
      .join("line")
      .attr("stroke", d => {
        if (d.type === "HAS_INTERFACE") return "#334155";
        if (d.type === "CONNECTS_TO") return "#475569";
        return "#374151";
      })
      .attr("stroke-width", d => d.type === "CONNECTS_TO" ? 2 : 1)
      .attr("stroke-dasharray", d => (d.type === "MEMBER_OF" || d.type === "MAPS_TO" || d.type === "USES") ? "4,3" : null)
      .attr("opacity", 0.6);

    const node = container.append("g")
      .selectAll("g")
      .data(simNodes)
      .join("g")
      .call(d3.drag()
        .on("start", (e, d) => { if (!e.active) sim.alphaTarget(0.3).restart(); d.fx = d.x; d.fy = d.y; })
        .on("drag", (e, d) => { d.fx = e.x; d.fy = e.y; })
        .on("end", (e, d) => { if (!e.active) sim.alphaTarget(0); d.fx = null; d.fy = null; })
      );

    node.append("circle")
      .attr("r", d => TYPE_SIZES[d.type] || 12)
      .attr("fill", d => TYPE_COLORS[d.type] || "#6b7280")
      .attr("stroke", d => highlightedNodes.has(d.id) ? "#fbbf24" : "rgba(255,255,255,0.15)")
      .attr("stroke-width", d => highlightedNodes.has(d.id) ? 3 : 1)
      .attr("filter", d => highlightedNodes.has(d.id) ? "url(#glow)" : null)
      .attr("opacity", d => highlightedNodes.size === 0 ? 0.9 : highlightedNodes.has(d.id) ? 1 : 0.2);

    node.filter(d => d.type !== "Interface")
      .append("text")
      .text(d => d.label)
      .attr("text-anchor", "middle")
      .attr("dy", d => (TYPE_SIZES[d.type] || 12) + 14)
      .attr("fill", d => highlightedNodes.size === 0 ? "#cbd5e1" : highlightedNodes.has(d.id) ? "#fbbf24" : "#475569")
      .style("font-size", "10px")
      .style("font-family", "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace")
      .style("pointer-events", "none");

    sim.on("tick", () => {
      link
        .attr("x1", d => d.source.x)
        .attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x)
        .attr("y2", d => d.target.y);
      node.attr("transform", d => `translate(${d.x},${d.y})`);
    });

    svg.call(zoom.transform, d3.zoomIdentity.translate(0, 0).scale(0.85));

    return () => sim.stop();
  }, [nodes, links, highlightedNodes]);

  if (nodes.length === 0) {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ color: "#475569", fontFamily: "'JetBrains Mono', monospace", fontSize: 14 }}>
          Graph is empty. Click "Next Step" to begin building.
        </p>
      </div>
    );
  }

  return <svg ref={svgRef} style={{ width: "100%", height: "100%" }} />;
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────────

export default function NetworkKnowledgeGraphDemo() {
  const [currentStep, setCurrentStep] = useState(0);
  const [activeQuery, setActiveQuery] = useState(null);
  const [queryResult, setQueryResult] = useState(null);
  const [allNodes, setAllNodes] = useState([]);
  const [allLinks, setAllLinks] = useState([]);
  const [highlightedNodes, setHighlightedNodes] = useState(new Set());

  useEffect(() => {
    let nodes = [];
    let links = [];
    for (let i = 0; i <= currentStep; i++) {
      nodes = [...nodes, ...STEPS[i].nodes];
      links = [...links, ...STEPS[i].links];
    }
    setAllNodes(nodes);
    setAllLinks(links);
    setActiveQuery(null);
    setQueryResult(null);
    setHighlightedNodes(new Set());
  }, [currentStep]);

  const runQuery = useCallback((query) => {
    setActiveQuery(query);
    setHighlightedNodes(new Set(query.highlightNodes));
    setTimeout(() => setQueryResult(query.result), 600);
  }, []);

  const clearQuery = useCallback(() => {
    setActiveQuery(null);
    setQueryResult(null);
    setHighlightedNodes(new Set());
  }, []);

  const nodeCount = allNodes.length;
  const linkCount = allLinks.length;
  const typeCounts = {};
  allNodes.forEach(n => { typeCounts[n.type] = (typeCounts[n.type] || 0) + 1; });

  return (
    <div style={{
      width: "100vw", height: "100vh", background: "#0a0f1a",
      display: "flex", flexDirection: "column", overflow: "hidden",
      fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
    }}>
      {/* Header */}
      <div style={{
        padding: "12px 20px", borderBottom: "1px solid #1e293b",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "linear-gradient(180deg, #0f172a 0%, #0a0f1a 100%)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#3b82f6", boxShadow: "0 0 8px #3b82f6" }} />
            <span style={{ color: "#e2e8f0", fontSize: 14, fontWeight: 600, letterSpacing: "0.05em" }}>
              THE MOSTLY HUMAN SHOW
            </span>
          </div>
          <span style={{ color: "#475569", fontSize: 12 }}>S2 EP2 — KNOWLEDGE GRAPH BUILDER</span>
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 11, color: "#64748b" }}>
          <span><span style={{ color: "#3b82f6" }}>{nodeCount}</span> nodes</span>
          <span><span style={{ color: "#475569" }}>{linkCount}</span> edges</span>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Left Panel */}
        <div style={{
          width: 320, borderRight: "1px solid #1e293b", display: "flex", flexDirection: "column",
          background: "#0d1321",
        }}>
          {/* Step Controls */}
          <div style={{ padding: 16, borderBottom: "1px solid #1e293b" }}>
            <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
              Build Progress
            </div>
            <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
              {STEPS.map((s, i) => (
                <div key={i} style={{
                  flex: 1, height: 3, borderRadius: 2,
                  background: i <= currentStep ? "#3b82f6" : "#1e293b",
                  transition: "background 0.3s",
                }} />
              ))}
            </div>
            <div style={{ fontSize: 13, color: "#e2e8f0", fontWeight: 600, marginBottom: 4 }}>
              {STEPS[currentStep].title}
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5 }}>
              {STEPS[currentStep].description}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                style={{
                  flex: 1, padding: "8px 0", border: "1px solid #1e293b", borderRadius: 6,
                  background: "transparent", color: currentStep === 0 ? "#334155" : "#94a3b8",
                  fontSize: 11, cursor: currentStep === 0 ? "default" : "pointer",
                }}
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(Math.min(STEPS.length - 1, currentStep + 1))}
                disabled={currentStep === STEPS.length - 1}
                style={{
                  flex: 1, padding: "8px 0", border: "none", borderRadius: 6,
                  background: currentStep === STEPS.length - 1 ? "#1e293b" : "#3b82f6",
                  color: currentStep === STEPS.length - 1 ? "#475569" : "#fff",
                  fontSize: 11, fontWeight: 600, cursor: currentStep === STEPS.length - 1 ? "default" : "pointer",
                }}
              >
                Next Step
              </button>
            </div>
          </div>

          {/* Legend */}
          <div style={{ padding: 16, borderBottom: "1px solid #1e293b" }}>
            <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
              Node Types
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {Object.entries(TYPE_COLORS).map(([type, color]) => (
                <div key={type} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
                  <span style={{ fontSize: 10, color: typeCounts[type] ? "#94a3b8" : "#334155" }}>
                    {type} {typeCounts[type] ? `(${typeCounts[type]})` : ""}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Queries */}
          <div style={{ flex: 1, padding: 16, overflowY: "auto" }}>
            <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 10 }}>
              Queries {currentStep < 4 && <span style={{ color: "#334155" }}>(complete build first)</span>}
            </div>
            {QUERIES.map(q => (
              <button
                key={q.id}
                onClick={() => currentStep >= 4 && (activeQuery?.id === q.id ? clearQuery() : runQuery(q))}
                disabled={currentStep < 4}
                style={{
                  width: "100%", textAlign: "left", padding: 10, marginBottom: 6,
                  border: activeQuery?.id === q.id ? "1px solid #3b82f6" : "1px solid #1e293b",
                  borderRadius: 6, background: activeQuery?.id === q.id ? "rgba(59,130,246,0.08)" : "transparent",
                  cursor: currentStep < 4 ? "default" : "pointer",
                  opacity: currentStep < 4 ? 0.3 : 1,
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontSize: 11, color: "#e2e8f0", fontWeight: 600, marginBottom: 3 }}>{q.title}</div>
                <div style={{ fontSize: 10, color: "#64748b" }}>{q.question}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Graph Area */}
        <div style={{ flex: 1, position: "relative" }}>
          <GraphVisualization nodes={allNodes} links={allLinks} highlightedNodes={highlightedNodes} />

          {/* Query Overlay */}
          {activeQuery && (
            <div style={{
              position: "absolute", bottom: 16, left: 16, right: 16,
              background: "rgba(13,19,33,0.95)", border: "1px solid #1e293b",
              borderRadius: 10, padding: 16, backdropFilter: "blur(12px)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div style={{ fontSize: 12, color: "#3b82f6", fontWeight: 600 }}>{activeQuery.title}</div>
                <button onClick={clearQuery} style={{
                  background: "none", border: "none", color: "#475569", cursor: "pointer", fontSize: 14, padding: 0,
                }}>
                  ✕
                </button>
              </div>
              <pre style={{
                fontSize: 10, color: "#a855f7", background: "#0a0f1a", padding: 10, borderRadius: 6,
                margin: "0 0 8px", whiteSpace: "pre-wrap", border: "1px solid #1e293b",
              }}>
                {activeQuery.cypher}
              </pre>
              {queryResult && (
                <div style={{
                  fontSize: 11, color: "#10b981", background: "rgba(16,185,129,0.06)",
                  padding: 10, borderRadius: 6, border: "1px solid rgba(16,185,129,0.15)",
                  lineHeight: 1.5,
                }}>
                  <span style={{ color: "#64748b", fontSize: 10 }}>RESULT → </span>{queryResult}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
