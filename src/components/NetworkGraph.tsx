import React, { useMemo, useState, useEffect, useRef } from 'react';
import CytoscapeComponent from 'react-cytoscapejs';
import cytoscape from 'cytoscape';
import fcose from 'cytoscape-fcose';
import { SCPEntry } from '../types';
import { Search, Filter, Maximize2, Minimize2, Activity, Users, Shield, Database, Info, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import _ from 'lodash';

// Register layout
cytoscape.use(fcose);

interface NetworkGraphProps {
  data: SCPEntry[];
}

interface NodeData {
  id: string;
  label: string;
  type: 'scp' | 'personnel' | 'department' | 'mtf' | 'staff';
  subType?: string;
  degree?: number;
}

interface EdgeData {
  id: string;
  source: string;
  target: string;
  label?: string;
}

const NODE_COLORS = {
  scp: '#b91c1c',       // Deep Crimson (Anomalous)
  personnel: '#2563eb', // Intelligence Blue (Agents)
  department: '#4b5563', // Slate Grey (Bureaucracy)
  mtf: '#166534',       // Tactical Green (Special Ops)
  staff: '#d97706',     // Amber (Administrative)
};

const EXCLUDED_VALUES = [
  'none', 'n/a', 'unknown', '[redacted]', '[data expunged]', 
  'not in source', 'missing', 'not mentioned', 'null', 'undefined'
];

export const NetworkGraph: React.FC<NetworkGraphProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showHubs, setShowHubs] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [showPulse, setShowPulse] = useState(true);
  const [hubCount, setHubCount] = useState(3);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const elementsHash = useRef<string>('');

  const graphData = useMemo(() => {
    const nodes: Record<string, NodeData> = {};
    const edges: EdgeData[] = [];

    const normalizeId = (id: string, type: NodeData['type']) => {
      let clean = id.trim();
      if (type === 'scp') {
        // Normalize SCP designations: "173", "SCP 173", "scp-173" -> "SCP-173"
        let upper = clean.toUpperCase();
        if (/^\d+$/.test(upper)) return `SCP-${upper}`;
        if (upper.startsWith('SCP')) {
          const parts = upper.split(/[\s-]/).filter(Boolean);
          if (parts.length > 1) {
            const numPart = parts.slice(1).join('-');
            return `SCP-${numPart}`;
          }
          // Handle "SCP173"
          const numMatch = upper.match(/^SCP(\d+.*)$/);
          if (numMatch) return `SCP-${numMatch[1]}`;
        }
        return upper;
      }
      return clean;
    };

    const addNode = (id: string, label: string, type: NodeData['type'], subType?: string) => {
      const normalizedId = normalizeId(id, type);
      if (!normalizedId || EXCLUDED_VALUES.includes(normalizedId.toLowerCase())) return null;
      
      if (!nodes[normalizedId]) {
        nodes[normalizedId] = { id: normalizedId, label: label.trim(), type, subType };
      }
      return normalizedId;
    };

    const addEdge = (source: string, target: string, label?: string) => {
      if (!source || !target || source === target) return;
      const id = `${source}-${target}`;
      const reverseId = `${target}-${source}`;
      
      if (!edges.find(e => e.id === id || e.id === reverseId)) {
        edges.push({ id, source, target, label });
      }
    };

    const parseMultiValue = (val: string) => {
      if (!val) return [];
      return val.split(/[;,]/).map(v => {
        const trimmed = v.trim();
        const clean = trimmed.replace(/\s*\(.*?\)\s*/g, '').trim();
        const metadata = trimmed.match(/\((.*?)\)/)?.[1];
        return { clean, metadata };
      }).filter(v => v.clean && !EXCLUDED_VALUES.includes(v.clean.toLowerCase()));
    };

    data.forEach(scp => {
      const scpId = addNode(scp.scp_designation, scp.scp_designation, 'scp');
      if (!scpId) return;

      parseMultiValue(scp.related_scps).forEach(rel => {
        const relId = addNode(rel.clean, rel.clean, 'scp');
        if (relId) addEdge(scpId, relId, rel.metadata);
      });

      parseMultiValue(scp.respective_department).forEach(dept => {
        const deptId = addNode(dept.clean, dept.clean, 'department');
        if (deptId) addEdge(scpId, deptId, dept.metadata);
      });

      const personnelFields: { field: keyof SCPEntry, subType: string }[] = [
        { field: 'involved_doctors', subType: 'Doctor' },
        { field: 'involved_researchers', subType: 'Researcher' },
        { field: 'involved_agents', subType: 'Agent' },
        { field: 'involved_directors', subType: 'Director' }
      ];

      personnelFields.forEach(({ field, subType }) => {
        parseMultiValue(scp[field] as string).forEach(p => {
          const pId = addNode(p.clean, p.clean, 'personnel', subType);
          if (pId) addEdge(scpId, pId, p.metadata);
        });
      });

      parseMultiValue(scp.involved_mobile_task_force).forEach(mtf => {
        const mtfId = addNode(mtf.clean, mtf.clean, 'mtf');
        if (mtfId) addEdge(scpId, mtfId, mtf.metadata);
      });

      parseMultiValue(scp.other_involved_staff).forEach(staff => {
        const staffId = addNode(staff.clean, staff.clean, 'staff');
        if (staffId) addEdge(scpId, staffId, staff.metadata);
      });
    });

    const degreeMap: Record<string, number> = {};
    edges.forEach(e => {
      degreeMap[e.source] = (degreeMap[e.source] || 0) + 1;
      degreeMap[e.target] = (degreeMap[e.target] || 0) + 1;
    });

    Object.keys(nodes).forEach(id => {
      nodes[id].degree = degreeMap[id] || 0;
    });

    return {
      nodes: Object.values(nodes).map(n => ({ data: n })),
      edges: edges.map(e => ({ data: e }))
    };
  }, [data]);

  const elements = useMemo(() => {
    let result: any[] = [];
    
    if (focusMode && selectedNode) {
      const centerId = selectedNode.id;
      const relevantEdges = graphData.edges.filter(e => e.data.source === centerId || e.data.target === centerId);
      const relevantNodeIds = new Set([centerId, ...relevantEdges.map(e => e.data.source === centerId ? e.data.target : e.data.source)]);
      
      result = [
        ...graphData.nodes.filter(n => relevantNodeIds.has(n.data.id)),
        ...relevantEdges
      ];
    } else {
      let filteredNodes = graphData.nodes;
      
      // Apply basic filters
      if (filterType) filteredNodes = filteredNodes.filter(n => n.data.type === filterType);
      if (searchTerm) filteredNodes = filteredNodes.filter(n => n.data.label.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // ALWAYS sort by degree to ensure important nodes are prioritized in any view
      filteredNodes = _.sortBy(filteredNodes, n => -(n.data.degree || 0));

      // If showHubs is active, we want to see the most connected nodes within our filtered set
      if (showHubs && !searchTerm) {
        filteredNodes = filteredNodes.slice(0, 75); // Increased limit for hubs
      }

      // Default limit to prevent performance issues, but now it takes the top 150 by degree
      if (!searchTerm && !filterType && !showHubs && !focusMode) {
        filteredNodes = filteredNodes.slice(0, 150);
      }

      const nodeIds = new Set(filteredNodes.map(n => n.data.id));
      
      if (searchTerm || (showHubs && !filterType)) {
        // Expand to neighbors to show context
        const filteredEdges = graphData.edges.filter(e => nodeIds.has(e.data.source) || nodeIds.has(e.data.target));
        const neighborIds = new Set<string>();
        filteredEdges.forEach(e => {
          neighborIds.add(e.data.source);
          neighborIds.add(e.data.target);
        });
        const finalNodes = graphData.nodes.filter(n => neighborIds.has(n.data.id));
        result = [...finalNodes, ...filteredEdges];
      } else {
        // Strict filtering: only show nodes that match the criteria and edges between them
        const filteredEdges = graphData.edges.filter(e => nodeIds.has(e.data.source) && nodeIds.has(e.data.target));
        result = [...filteredNodes, ...filteredEdges];
      }
    }

    // Identify Top Hubs in the current view based on VISIBLE connections
    const visibleNodes = result.filter(e => !e.data.source);
    const visibleEdges = result.filter(e => e.data.source);
    
    // Calculate degree based ONLY on visible edges in this specific view
    const viewDegrees: Record<string, number> = {};
    visibleEdges.forEach(e => {
      const sourceId = e.data.source;
      const targetId = e.data.target;
      viewDegrees[sourceId] = (viewDegrees[sourceId] || 0) + 1;
      viewDegrees[targetId] = (viewDegrees[targetId] || 0) + 1;
    });

    // Sort visible nodes by their view degree to find the most important ones currently on screen
    const sortedVisibleNodes = _.sortBy(visibleNodes, n => -(viewDegrees[n.data.id] || 0));
    const topHubs = sortedVisibleNodes.slice(0, hubCount);
    const topHubIds = new Set(topHubs.map(n => n.data.id));

    // Create "Wire" and "Pulse" layers for each edge to simulate energy surges inside wires
    const finalElements: any[] = [];
    
    // Add Nodes first
    visibleNodes.forEach(n => {
      const isTopHub = topHubIds.has(n.data.id);
      const vDegree = viewDegrees[n.data.id] || 0;
      finalElements.push({ 
        ...n, 
        data: { ...n.data, viewDegree: vDegree },
        classes: isTopHub ? 'top-hub' : (vDegree > 5 ? 'minor-hub' : '') 
      });
    });

    // Add Edges (split into wire and pulse)
    visibleEdges.forEach(e => {
      const isTopHubEdge = topHubIds.has(e.data.source) || topHubIds.has(e.data.target);
      
      // The "Wire" - solid dark base
      finalElements.push({
        data: { ...e.data, id: `${e.data.id}-wire` },
        classes: isTopHubEdge ? 'wire top-hub-wire' : 'wire'
      });
      
      // The "Pulse" - dashed bright energy surge
      finalElements.push({
        data: { ...e.data, id: `${e.data.id}-pulse` },
        classes: isTopHubEdge ? 'pulse top-hub-pulse' : 'pulse'
      });
    });

    return finalElements;
  }, [graphData, searchTerm, filterType, showHubs, focusMode, selectedNode, hubCount]);

  const stylesheet: any[] = [
    {
      selector: 'node',
      style: {
        'label': 'data(label)',
        'background-color': (ele: any) => {
          const type = ele.data('type');
          return (NODE_COLORS as any)[type] || '#ffffff';
        },
        'width': (ele: any) => {
          const d = ele.data('viewDegree');
          const degree = (typeof d === 'number') ? d : 0;
          return Math.min(100, 30 + degree * 5);
        },
        'height': (ele: any) => {
          const d = ele.data('viewDegree');
          const degree = (typeof d === 'number') ? d : 0;
          return Math.min(100, 30 + degree * 5);
        },
        'font-size': '10px',
        'color': '#ffffff',
        'text-valign': 'center',
        'text-halign': 'center',
        'text-outline-color': '#000000',
        'text-outline-width': '2px',
        'overlay-padding': '10px',
        'z-index': 10,
        'transition-property': 'background-color, line-color, target-arrow-color, width, height',
        'transition-duration': 300
      }
    },
    {
      selector: 'node[type="scp"]',
      style: {
        'shape': 'hexagon',
        'border-width': '2px',
        'border-color': '#ffffff'
      }
    },
    {
      selector: '.wire',
      style: {
        'width': 3,
        'line-color': '#2a2a2a', // Slightly lighter for better contrast when zoomed out
        'curve-style': 'bezier',
        'control-point-step-size': 0, // Force overlap with pulse
        'opacity': 0.9,
        'target-arrow-shape': 'none',
        'z-index': 1
      }
    },
    {
      selector: '.pulse',
      style: {
        'width': 3,
        'line-color': '#f8fafc', // Paper White Pulse
        'curve-style': 'bezier',
        'control-point-step-size': 0, // Force overlap with wire
        'line-style': 'dashed',
        'line-dash-pattern': [12, 48], // Adjusted for better visibility
        'line-dash-offset': 0,
        'opacity': 1,
        'target-arrow-shape': 'triangle',
        'target-arrow-color': '#f8fafc',
        'z-index': 2
      }
    },
    {
      selector: '.top-hub-wire',
      style: {
        'width': 6,
        'line-color': '#111111',
        'opacity': 1
      }
    },
    {
      selector: '.top-hub-pulse',
      style: {
        'width': 8,
        'line-color': '#ef4444', // Critical Red Surge
        'line-dash-pattern': [40, 60],
        'opacity': 1,
        'target-arrow-color': '#ef4444',
        'z-index': 3
      }
    },
    {
      selector: '.top-hub',
      style: {
        'border-width': '6px',
        'border-color': '#ef4444',
        'border-style': 'double',
        'z-index': 50
      }
    },
    {
      selector: ':selected',
      style: {
        'background-color': '#ffffff',
        'line-color': '#ffffff',
        'target-arrow-color': '#ffffff',
        'text-outline-color': '#ffffff',
        'width': (ele: any) => {
          if (ele.isNode()) {
            const d = ele.data('viewDegree');
            const degree = (typeof d === 'number') ? d : 0;
            return Math.min(110, 35 + degree * 5);
          }
          return 4;
        },
        'height': (ele: any) => {
          if (ele.isNode()) {
            const d = ele.data('viewDegree');
            const degree = (typeof d === 'number') ? d : 0;
            return Math.min(110, 35 + degree * 5);
          }
          return 4;
        },
      }
    },
    {
      selector: '.highlighted',
      style: {
        'background-color': '#ffffff',
        'line-color': '#ffffff',
        'target-arrow-color': '#ffffff',
        'opacity': 1,
        'z-index': 100,
        'width': (ele: any) => {
          if (ele.isEdge()) return 4;
          const d = ele.data('viewDegree');
          const degree = (typeof d === 'number') ? d : 0;
          return Math.min(100, 30 + degree * 5);
        },
        'line-style': 'solid',
      }
    },
    {
      selector: '.faded',
      style: {
        'opacity': 0.05,
        'text-opacity': 0
      }
    }
  ];

  const layoutOptions = useMemo(() => ({
    name: 'fcose',
    animate: true,
    animationDuration: 500,
    randomize: false, // Disable randomization to prevent jumping
    fit: true,
    padding: 50,
    nodeDimensionsIncludeLabels: true,
    uniformNodeDimensions: false,
    packComponents: true,
    nodeRepulsion: 6500,
    idealEdgeLength: 150,
    gravity: 0.2,
    numIter: 2500,
    tiled: true,
  }), []);

  // Pulse animation effect
  useEffect(() => {
    let animationFrame: number;
    let offset = 0;

    const animate = () => {
      if (cyRef.current && showPulse) {
        offset -= 1.5;
        // Apply base pulse to standard energy surges
        cyRef.current.edges('.pulse').style('line-dash-offset', offset);
        // Apply faster, more intense pulse to top hub surges
        cyRef.current.edges('.top-hub-pulse').style('line-dash-offset', offset * 2.5);
      }
      animationFrame = requestAnimationFrame(animate);
    };

    if (showPulse) {
      animationFrame = requestAnimationFrame(animate);
    }

    return () => cancelAnimationFrame(animationFrame);
  }, [showPulse]);

  // Handle layout and events
  useEffect(() => {
    if (cyRef.current) {
      const cy = cyRef.current;
      
      // Only re-run layout if the elements set has actually changed topology
      const currentHash = JSON.stringify(elements.map(e => e.data.id).sort());
      if (currentHash !== elementsHash.current) {
        elementsHash.current = currentHash;
        const l = cy.layout(layoutOptions);
        l.run();
      }

      cy.on('tap', 'node', (evt) => {
        const node = evt.target;
        setSelectedNode(node.data());
        
        cy.elements().removeClass('highlighted').addClass('faded');
        node.removeClass('faded').addClass('highlighted');
        node.neighborhood().removeClass('faded').addClass('highlighted');
      });

      cy.on('tap', (evt) => {
        if (evt.target === cy) {
          setSelectedNode(null);
          cy.elements().removeClass('highlighted').removeClass('faded');
        }
      });

      if (showHubs) {
        cy.nodes().forEach(n => {
          if (n.data('degree') > 5) n.addClass('hub');
          else n.removeClass('hub');
        });
      } else {
        cy.nodes().removeClass('hub');
      }

      return () => {
        cy.off('tap');
      };
    }
  }, [elements, showHubs, layoutOptions]);

  return (
    <div className={`flex flex-col gap-4 ${isFullScreen ? 'fixed inset-0 z-[100] bg-black p-6' : 'h-[800px]'}`}>
      <div className="flex flex-wrap items-center justify-between gap-4 bg-black/40 p-4 border border-white/10 rounded-lg backdrop-blur-md">
        <div className="flex items-center gap-4 flex-1 min-w-[300px]">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foundation-muted" />
            <input 
              type="text"
              placeholder="Search anomalous nodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-md py-2 pl-10 pr-4 text-sm font-mono focus:border-foundation-accent outline-none transition-colors"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-foundation-muted" />
            <select 
              value={filterType || ''}
              onChange={(e) => setFilterType(e.target.value || null)}
              className="bg-black/60 border border-white/10 rounded-md py-2 px-3 text-sm font-mono focus:border-foundation-accent outline-none"
            >
              <option value="">All Entities</option>
              <option value="scp">SCPs</option>
              <option value="personnel">Personnel</option>
              <option value="department">Departments</option>
              <option value="mtf">MTFs</option>
              <option value="staff">Other Staff</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded px-2 py-1">
            <span className="text-[10px] font-mono text-foundation-muted uppercase mr-1">Emphasis:</span>
            {[1, 2, 3, 4, 5].map(num => (
              <button
                key={num}
                onClick={() => setHubCount(num)}
                className={`w-5 h-5 flex items-center justify-center text-[10px] font-mono rounded transition-all ${hubCount === num ? 'bg-foundation-accent text-white shadow-[0_0_8px_rgba(185,28,28,0.5)]' : 'text-foundation-muted hover:text-white hover:bg-white/5'}`}
              >
                {num}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setShowPulse(!showPulse)}
            className={`p-2 rounded-md transition-colors ${showPulse ? 'bg-foundation-accent/20 text-foundation-accent' : 'text-foundation-muted hover:bg-white/5'}`}
            title="Toggle Neural Pulse"
          >
            <Activity className={`w-5 h-5 ${showPulse ? 'animate-pulse' : ''}`} />
          </button>
          <button 
            onClick={() => setShowHubs(!showHubs)}
            className={`p-2 rounded-md transition-colors ${showHubs ? 'bg-foundation-accent text-white' : 'text-foundation-muted hover:text-foundation-accent hover:bg-white/5'}`}
            title="Filter to Top 50 Global Hubs"
          >
            <Zap className={`w-5 h-5 ${showHubs ? 'animate-pulse' : ''}`} />
          </button>
          <button 
            onClick={() => {
              if (cyRef.current) {
                const l = cyRef.current.layout({ ...layoutOptions, randomize: true } as any);
                l.run();
              }
            }}
            className="p-2 hover:bg-white/5 rounded-md transition-colors text-foundation-muted hover:text-foundation-accent"
            title="Re-run Global Layout"
          >
            <Activity className="w-5 h-5" />
          </button>
          <button 
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="p-2 hover:bg-white/5 rounded-md transition-colors text-foundation-muted hover:text-foundation-accent"
          >
            {isFullScreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <div className="flex-1 relative border border-white/10 rounded-lg overflow-hidden starfield-bg">
        <CytoscapeComponent 
          elements={elements} 
          style={{ width: '100%', height: '100%' }}
          stylesheet={stylesheet}
          layout={layoutOptions}
          cy={(cy) => { cyRef.current = cy; }}
          className="cursor-crosshair"
        />

        {/* Legend */}
        <div className="absolute bottom-4 left-4 p-3 bg-black/80 border border-white/10 rounded-md backdrop-blur-md space-y-2 z-10">
          <p className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest mb-2">Entity Legend</p>
          {Object.entries(NODE_COLORS).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[10px] font-mono text-white uppercase">{type}</span>
            </div>
          ))}
        </div>

        {/* Node Info Panel */}
        <AnimatePresence>
          {selectedNode && (
            <motion.div 
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="absolute top-4 right-4 w-72 bg-black/90 border border-foundation-accent/30 rounded-lg backdrop-blur-xl shadow-2xl z-20 p-5 overflow-y-auto max-h-[calc(100%-2rem)]"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: NODE_COLORS[selectedNode.type as keyof typeof NODE_COLORS] }} />
                  <span className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest">{selectedNode.type}</span>
                </div>
                <button onClick={() => setSelectedNode(null)} className="text-foundation-muted hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <h4 className="text-lg font-bold terminal-text mb-2">{selectedNode.label}</h4>
              {selectedNode.subType && (
                <p className="text-xs font-mono text-foundation-accent uppercase mb-4">{selectedNode.subType}</p>
              )}

              <div className="space-y-4">
                <div className="p-3 bg-white/5 rounded border border-white/5">
                  <p className="text-[10px] font-mono text-foundation-muted uppercase mb-1">Local Connectivity</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-foundation-accent" 
                        style={{ width: `${Math.min(100, (selectedNode.viewDegree / 10) * 100)}%` }} 
                      />
                    </div>
                    <span className="text-xs font-mono text-white">{selectedNode.viewDegree}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => setFocusMode(!focusMode)}
                    className={`flex-1 py-2 border rounded text-[10px] font-mono uppercase tracking-widest transition-all ${focusMode ? 'bg-foundation-accent text-white border-foundation-accent' : 'bg-white/5 text-foundation-muted border-white/10 hover:border-foundation-accent hover:text-foundation-accent'}`}
                  >
                    {focusMode ? 'Exit Focus' : 'Focus Network'}
                  </button>
                  {selectedNode.type === 'scp' && (
                    <button 
                      onClick={() => window.location.href = `/scp/${selectedNode.id}`}
                      className="flex-1 py-2 bg-foundation-accent/20 hover:bg-foundation-accent/40 border border-foundation-accent/40 rounded text-[10px] font-mono text-foundation-accent uppercase tracking-widest transition-all"
                    >
                      Dossier
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-[10px] font-mono text-foundation-muted uppercase mb-3">Local Connections</p>
                <div className="space-y-2">
                  {elements
                    .filter(e => 'source' in e.data && (e.data.source === selectedNode.id || e.data.target === selectedNode.id))
                    .map((e: any) => {
                      const otherId = e.data.source === selectedNode.id ? e.data.target : e.data.source;
                      return (
                        <div key={e.data.id} className="flex items-center justify-between text-[10px] font-mono text-white/60 p-2 hover:bg-white/5 rounded transition-colors">
                          <span className="truncate mr-2">{otherId}</span>
                          {e.data.label && <span className="text-foundation-muted italic shrink-0">({e.data.label})</span>}
                        </div>
                      );
                    })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
