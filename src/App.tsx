import React, { useState, useMemo, useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  useNavigate, 
  useParams, 
  Link, 
  NavLink,
  useLocation
} from 'react-router-dom';
import { 
  Shield, 
  Upload, 
  Search, 
  Filter, 
  BarChart3, 
  Database, 
  AlertTriangle, 
  Eye, 
  FileText,
  ChevronRight,
  ChevronLeft,
  Info,
  Activity,
  Skull,
  Lock,
  UserCheck,
  Music,
  Terminal,
  LogOut,
  Zap,
  Users,
  LinkIcon,
  X,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { SCPData, ObjectClass, ThreatLevel, SCPEntry } from './types';
import { supabase } from './lib/supabase';
import { scpService } from './services/scpService';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { NetworkGraph } from './components/NetworkGraph';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

// --- Utilities ---

const STANDARD_CATEGORIES = {
  ontological_category: [
    'Entity (living being)', 'Object / Artifact', 'Location / Structure', 
    'Phenomenon', 'Event', 'Concept / Abstract', 'Collective / System',
    'Digital', 'Pathogen', 'Record'
  ],
  anomaly_type: [
    'Biological', 'Mechanical / Technological', 'Chemical', 'Memetic', 
    'Antimemetic', 'Cognitohazard', 'Infohazard', 'Temporal', 'Spatial', 
    'Reality-Bending', 'Probability / Causality', 'Narrative / Meta', 
    'Thaumaturgic / Occult', 'Psionic', 'Dimensional / Extradimensional',
    'Mathematical', 'Transmutative', 'Energetic', 'Existential'
  ],
  morphology: [
    'Humanoid', 'Non-Humanoid', 'Botanical', '2D', 'Gargantuan', 'Amorphous', 
    'Metamorphic', 'Swarm', 'Distributed', 'Microscopic / Nanoscopic', 
    'Intangible', 'Natural Materials', 'Environmental', 'Geometric', 
    'Machine', 'Spatial', 'Biomechanical', 'Mineral', 'Multi-Dimensional'
  ],
  object_containment_class: [
    'Safe', 'Euclid', 'Keter', 'Thaumiel', 'Apollyon', 'Archon', 
    'Cernunnos', 'Ticonderoga', 'Explained', 'Neutralized', 
    'Decommissioned', 'Pending', 'Uncontained'
  ],
  disruption_class: [
    'Dark – Class 3', 'Vlam – Class 4', 'Keneq – Class 5', 
    'Ekhi – Class 6', 'Amida – Class 7'
  ],
  risk_class: [
    'Notice', 'Caution', 'Warning', 'Danger', 'Critical'
  ],
  sapience_level: [
    'Non-Sapient', 'Animal Level', 'Semi-Sapient', 'Emulated Personality', 
    'Alien Logic', 'Sapient', 'Superintelligent', 'Collective Hive Mind', 
    'Autonomous', 'Predictive / Prescient', 'Reactive Only'
  ],
  security_clearance_level: [
    'Level 1 – UR', 'Level 2 – RS', 'Level 3 – CF', 
    'Level 4 – SC', 'Level 5 – TS', 'Level 6 – CTS'
  ],
  emotional_tone: [
    'Terrifying', 'Eerie', 'Awe-Inspiring', 'Humorous', 
    'Tragic', 'Wholesome', 'Gross', 'Confusing'
  ],
  discovery_method: [
    'Civilian Incident', 'Law Enforcement or Military', 'Intelligence Agency Transfer', 
    'Scientific or Academic Research', 'Medical or Public Health Case', 
    'Archaeological or Historical Find', 'Field Exploration', 
    'Anomalous Event or Disaster', 'Information Leak or Media', 
    'Digital or Network Monitoring', 'Remote Sensing or Surveillance', 
    'Internal Foundation Activity', 'Cross-SCP Interaction', 
    'Temporal or Dimensional Event', 'Memetic or Infohazard Outbreak', 
    'Unknown or Classified'
  ],
  origin_type: [
    'Natural Anomaly', 'Human Made', 'Engineered or Experimental', 
    'Thaumaturgic or Ritual', 'Foundation Created or Modified', 
    'Extraterrestrial or Nonhuman', 'Extradimensional or Interdimensional', 
    'Temporal or Future Origin', 'Archaeological or Ancient', 
    'AI or Conceptual Emergence', 'Unknown or Conflicted'
  ],
  containment_facility_type: [
    'Armed', 'Biological', 'Containment', 'Dimensional', 'Humanoid', 
    'Exclusionary', 'Extrasolar', 'Lunar', 'Protected', 'Provisional', 
    'Reliquary', 'Research', 'Storage', 'Surveillance'
  ],
  containment_status: [
    'Active', 'Contained', 'Breached', 'Neutralized', 'Terminated', 
    'Pending Classification', 'Explained / Decommissioned'
  ],
  challenges_to_containment_type: [
    'Physical Threat', 'Regenerative or Adaptive', 'Self-Replication or Spread', 
    'Mobility or Escape', 'Information Hazard', 'Psychological or Cognitive Hazard', 
    'Reality or Causality Instability', 'Non-Physical or Abstract', 
    'Inherently Uncontainable', 'Ethical or Human Constraints', 
    'Resource Intensity', 'Unknown Variables'
  ],
  normal_behaviour_type: [
    'Passive', 'Conditional Aggression', 'Always Hostile', 'Predatory', 
    'Defensive', 'Ritual Dependent', 'Cyclical / Periodic', 'Escalatory'
  ],
  triggered_behaviour_type: [
    'Passive', 'Conditional Aggression', 'Always Hostile', 'Predatory', 
    'Defensive', 'Ritual Dependent', 'Cyclical / Periodic', 'Escalatory'
  ],
  respective_department: [
    'Scientific Department', 'Mobile Task Forces', 'Security Department', 
    'Medical Department', 'Engineering & Technical Service', 'Ethics Committee', 
    'Internal Security Department', 'RAISA', 'Antimemetics Division', 
    'Pataphysics Department', 'AIAD', 'Temporal Anomalies Department', 
    'Tactical Theology', 'Excursionary Department'
  ],
  affected_natural_laws: [
    'Thermal', 'Electromagnetic', 'Acoustic', 'Molecular', 'Radioactive', 
    'Gravitational', 'Light / Shadow', 'Biological Tissue', 'Probability', 
    'Quantum', 'Space-Time'
  ],
  interaction_type: [
    'Visual', 'Auditory', 'Tactile', 'Olfactory', 'Gustatory', 
    'Ingestion', 'Respiration', 'Telepathic', 'Linguistic', 'Symbolic', 
    'Subconscious', 'Cognitive / Knowledge-Based', 
    'Emotional / Psychological', 'Proximity-Based'
  ],
  spread_mechanism: [
    'None', 'Biological Infection', 'Memetic Transmission', 
    'Technological Replication', 'Environmental Contamination', 
    'Self-Replication', 'Assimilation', 'Infohazardous', 
    'Human-Mediated', 'Conceptual Spread', 'Spatio-Temporal Expansion'
  ],
  related_k_class_scenarios: [
    'AK-Class End-of-the-World Scenario', 'XK-Class End-of-Humanity Scenario', 
    'CK-Class Reality Restructuring Scenario', 'SK-Class Dominance Shift Scenario', 
    'ZK-Class Reality Failure Scenario', 'NK-Class Civilization Collapse Scenario', 
    'LK-Class Mass Casualty Scenario', 'HK-Class Narrative Collapse Scenario', 
    'FK-Class Containment Failure Scenario'
  ]
};

const normalizeValue = (val: string | null | undefined, category?: string): string => {
  if (!val) return 'Unknown';
  
  const raw = val.toLowerCase().trim();
  
  // Specific normalization for facilities (Site 19 vs Site-19)
  if (category === 'containment_facility') {
    let normalized = val.trim();
    // Match any sequence of words followed by space or dash and then digits at the end
    const match = normalized.match(/^(.+?)[\s-]+(\d+)$/i);
    if (match) {
      let prefix = match[1].trim();
      // Capitalize each word and join with dash
      prefix = prefix.split(/[\s-]+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('-');
      return `${prefix}-${match[2]}`;
    }
    // Handle cases where it's just "Site-19" already but maybe lowercase
    if (normalized.includes('-')) {
       return normalized.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('-');
    }
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  // Specific normalization for locations
  if (raw === 'usa' || raw === 'u.s.a.' || raw === 'united states of america' || raw === 'united states') return 'United States';
  if (raw === 'uk' || raw === 'u.k.' || raw === 'united kingdom') return 'United Kingdom';
  
  // If we have a specific standard list for this category, try to find a match
  if (category && (STANDARD_CATEGORIES as any)[category]) {
    const standards = (STANDARD_CATEGORIES as any)[category];
    
    // 1. Try exact match (case insensitive)
    const exactMatch = standards.find(s => s.toLowerCase() === raw);
    if (exactMatch) return exactMatch;
    
    // 2. Try keyword match (if the raw string contains a standard keyword)
    const keywordMatch = standards.find(s => {
      // Split standard into keywords (e.g., "Object / Artifact" -> ["object", "artifact"])
      const keywords = s.toLowerCase().split(/[^a-z0-9]+/).filter(k => k.length > 3);
      return keywords.some(k => raw.includes(k));
    });
    if (keywordMatch) return keywordMatch;
  }

  // Fallback to general normalization for other fields (Classes, etc.)
  let normalized = val.split(/[(\[/]/)[0].trim();
  normalized = normalized.replace(/\s*-?class$/i, '');
  
  if (!normalized) return 'Unknown';
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

// --- Components ---

const COUNTRY_COORDS: Record<string, [number, number]> = {
  'United States': [-95.7129, 37.0902],
  'Canada': [-106.3468, 56.1304],
  'Russia': [105.3188, 61.5240],
  'China': [104.1954, 35.8617],
  'Brazil': [-51.9253, -14.2350],
  'Australia': [133.7751, -25.2744],
  'India': [78.9629, 20.5937],
  'United Kingdom': [-3.4360, 55.3781],
  'Germany': [10.4515, 51.1657],
  'France': [2.2137, 46.2276],
  'Japan': [138.2529, 36.2048],
  'South Korea': [127.7669, 35.9078],
  'Italy': [12.5674, 41.8719],
  'Mexico': [-102.5528, 23.6345],
  'Egypt': [30.8025, 26.8206],
  'South Africa': [24.0594, -30.5595],
  'Argentina': [-63.6167, -38.4161],
  'Norway': [8.4689, 60.4720],
  'Sweden': [18.6435, 60.1282],
  'Finland': [25.7482, 61.9241],
  'Poland': [19.1451, 51.9194],
  'Spain': [-3.7492, 40.4637],
  'Portugal': [-8.2245, 39.3999],
  'Greece': [21.8243, 39.0742],
  'Turkey': [35.2433, 38.9637],
  'Iran': [53.6880, 32.4279],
  'Iraq': [43.6793, 33.2232],
  'Saudi Arabia': [45.0792, 23.8859],
  'Israel': [34.8516, 31.0461],
  'Ukraine': [31.1656, 48.3794],
  'Vietnam': [108.2772, 14.0583],
  'Thailand': [100.9925, 15.8700],
  'Indonesia': [113.9213, -0.7893],
  'Philippines': [121.7740, 12.8797],
  'Malaysia': [101.9758, 4.2105],
  'Singapore': [103.8198, 1.3521],
  'New Zealand': [174.8860, -40.9006],
  'Switzerland': [8.2275, 46.8182],
  'Austria': [14.5501, 47.5162],
  'Netherlands': [5.2913, 52.1326],
  'Belgium': [4.4699, 50.5039],
  'Denmark': [9.5018, 56.2639],
  'Ireland': [-8.2439, 53.4129],
  'Iceland': [-19.0208, 64.9631],
  'Chile': [-71.5430, -35.6751],
  'Colombia': [-74.2973, 4.5709],
  'Peru': [-75.0152, -9.1900],
  'Venezuela': [-66.5897, 6.4238],
  'Nigeria': [8.6753, 9.0820],
  'Kenya': [37.9062, -0.0236],
  'Ethiopia': [39.1225, 9.1450],
  'Morocco': [-7.0926, 31.7917],
  'Algeria': [1.6596, 28.0339],
};

const SpyMap = ({ data }: { data: { name: string, value: number }[] }) => {
  const svgRef = React.useRef<SVGSVGElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<{ name: string, value: number, x: number, y: number, id: string } | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 400;

    svg.selectAll("*").remove();

    // Create a group for the map content to allow for zooming/panning effects
    const g = svg.append("g").attr("class", "map-content");

    const projection = d3.geoMercator()
      .scale(130)
      .translate([width / 2, height / 1.4]);

    const path = d3.geoPath().projection(projection);

    // Fetch world map data for continent outlines
    d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/world.geojson").then((worldData: any) => {
      // Draw continents
      g.append("g")
        .selectAll("path")
        .data(worldData.features)
        .enter()
        .append("path")
        .attr("d", path as any)
        .attr("fill", "#0a0a0a")
        .attr("stroke", "#666")
        .attr("stroke-width", 0.5);

      // Subtle background grid
      const graticule = d3.geoGraticule();
      g.append("path")
        .datum(graticule())
        .attr("d", path as any)
        .attr("fill", "none")
        .attr("stroke", "#ffffff08")
        .attr("stroke-width", 0.5);

      // Draw markers
      const markers = g.append("g").attr("class", "markers");
      
      const sortedData = [...data].sort((a, b) => b.value - a.value);
      const topN = 12; 

      const labelPositions: { x: number, y: number, width: number, height: number }[] = [];

      sortedData.forEach((d, i) => {
        const coords = COUNTRY_COORDS[d.name];
        if (coords) {
          const projected = projection(coords);
          if (!projected) return;
          
          const x = projected[0];
          const y = projected[1];
          
          const radius = Math.min(10, 2 + Math.sqrt(d.value) * 1.5);
          const markerId = `marker-${d.name.replace(/\s+/g, '-')}`;
          
          const markerGroup = markers.append("g")
            .attr("class", "marker-group")
            .attr("id", markerId)
            .style("cursor", "pointer")
            .on("mouseenter", (event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const containerRect = containerRef.current?.getBoundingClientRect();
              if (containerRect) {
                const centerX = rect.left + rect.width / 2 - containerRect.left;
                const centerY = rect.top + rect.height / 2 - containerRect.top;
                setHovered({ name: d.name, value: d.value, x: centerX, y: centerY, id: markerId });
              }
              
              // Zoom effect on hover - Scale around the marker's position to keep it under the cursor
              const scale = 3.0;
              const tx = x * (1 - scale);
              const ty = y * (1 - scale);
              
              g.transition()
                .duration(400)
                .attr("transform", `translate(${tx}, ${ty}) scale(${scale})`);
            })
            .on("mousemove", (event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const containerRect = containerRef.current?.getBoundingClientRect();
              if (containerRect) {
                const centerX = rect.left + rect.width / 2 - containerRect.left;
                const centerY = rect.top + rect.height / 2 - containerRect.top;
                setHovered(prev => prev ? { ...prev, x: centerX, y: centerY } : null);
              }
            })
            .on("mouseleave", () => {
              setHovered(null);
              // Reset zoom
              g.transition()
                .duration(400)
                .attr("transform", "translate(0,0) scale(1)");
            });

          // Outer glow
          markerGroup.append("circle")
            .attr("cx", x)
            .attr("cy", y)
            .attr("r", radius * 2.5)
            .attr("fill", "#f59e0b")
            .attr("opacity", 0.05);

          // Core
          markerGroup.append("circle")
            .attr("cx", x)
            .attr("cy", y)
            .attr("r", radius)
            .attr("fill", "#f59e0b")
            .attr("opacity", 0.6)
            .attr("stroke", "#f59e0b")
            .attr("stroke-width", 1);

          // Pulsing ring for top locations
          if (i < 5) {
            markerGroup.append("circle")
              .attr("cx", x)
              .attr("cy", y)
              .attr("r", radius)
              .attr("fill", "none")
              .attr("stroke", "#f59e0b")
              .attr("stroke-width", 1)
              .attr("opacity", 0.8)
              .append("animate")
              .attr("attributeName", "r")
              .attr("from", radius)
              .attr("to", radius * 4)
              .attr("dur", "3s")
              .attr("repeatCount", "indefinite");
            
            markerGroup.select("circle:last-child")
              .append("animate")
              .attr("attributeName", "opacity")
              .attr("from", 0.8)
              .attr("to", 0)
              .attr("dur", "3s")
              .attr("repeatCount", "indefinite");
          }

          if (i < topN) {
            const labelText = d.name;
            const labelWidth = labelText.length * 5;
            const labelHeight = 10;
            
            const bestPos = [x, y - radius - 6];
            
            markerGroup.append("text")
              .attr("x", bestPos[0])
              .attr("y", bestPos[1])
              .attr("text-anchor", "middle")
              .attr("fill", "#f59e0b")
              .attr("font-size", 7)
              .attr("font-family", "monospace")
              .attr("font-weight", "bold")
              .style("pointer-events", "none")
              .style("text-shadow", "0 0 3px rgba(0,0,0,1)")
              .text(labelText);
          }
        }
      });
    });
  }, [data]);

  return (
    <div className="relative w-full h-full group" ref={containerRef}>
      <div className="w-full h-full bg-black/60 rounded-sm overflow-hidden border border-white/10 relative">
        <svg 
          ref={svgRef} 
          viewBox="0 0 800 400" 
          className="w-full h-full transition-transform duration-700"
        />
        
        {/* HUD Overlays */}
        <div className="absolute inset-0 pointer-events-none border border-foundation-accent/10 m-2" />
        <div className="absolute top-4 left-4 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-foundation-accent rounded-full animate-pulse" />
            <span className="text-[9px] font-mono text-foundation-accent uppercase tracking-[0.3em] font-bold">Global Anomaly Grid</span>
          </div>
          <span className="text-[7px] font-mono text-foundation-muted uppercase tracking-widest">Scanning for spatial inconsistencies...</span>
        </div>

        <div className="absolute bottom-4 right-4 flex flex-col items-end gap-1">
          <span className="text-[7px] font-mono text-foundation-muted uppercase tracking-widest">Coordinates: 37.0902° N, 95.7129° W</span>
          <span className="text-[7px] font-mono text-foundation-muted uppercase tracking-widest">Status: Site-19 Uplink Established</span>
        </div>
      </div>
      
      {hovered && (
        <div 
          className="absolute z-[100] pointer-events-none bg-black/95 border border-foundation-accent/50 p-3 rounded shadow-2xl font-mono backdrop-blur-xl transition-all duration-75"
          style={{ 
            left: hovered.x, 
            top: hovered.y,
            transform: `translate(${hovered.x < 100 ? '0%' : hovered.x > (containerRef.current?.clientWidth || 800) - 100 ? '-100%' : '-50%'}, ${hovered.y < 100 ? '20%' : '-120%'})`
          }}
        >
          <div className="flex items-center gap-2 mb-2 border-b border-white/10 pb-1">
            <div className="w-2 h-2 bg-foundation-accent rounded-full" />
            <p className="text-[10px] text-foundation-accent uppercase font-bold tracking-widest">{hovered.name}</p>
          </div>
          <div className="flex items-baseline gap-2">
            <p className="text-xl text-white font-black">{hovered.value}</p>
            <p className="text-[9px] text-foundation-muted uppercase">Verified Discoveries</p>
          </div>
          <div className="mt-2 pt-2 border-t border-white/5">
            <p className="text-[7px] text-foundation-muted uppercase tracking-tighter">Classification: High Priority Discovery Zone</p>
          </div>
        </div>
      )}
    </div>
  );
};

const Header = ({ isAdmin, onLogout }: { isAdmin: boolean, onLogout: () => void }) => (
  <header className="border-b border-foundation-border p-6 flex justify-between items-center bg-black/40 backdrop-blur-md sticky top-0 z-50">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 border-2 border-foundation-accent rounded-full flex items-center justify-center animate-pulse">
        <Shield className="text-foundation-accent w-6 h-6" />
      </div>
      <div>
        <Link to="/">
          <h1 className="text-2xl font-bold tracking-tighter terminal-text uppercase relative group">
            S.C.P. Foundation
            <span className="absolute top-0 left-0 -ml-1 text-red-500 opacity-0 group-hover:opacity-50 group-hover:animate-pulse pointer-events-none">S.C.P. Foundation</span>
            <span className="absolute top-0 left-0 ml-1 text-blue-500 opacity-0 group-hover:opacity-50 group-hover:animate-pulse pointer-events-none">S.C.P. Foundation</span>
          </h1>
        </Link>
        <p className="text-xs text-foundation-muted font-mono uppercase tracking-widest">Secure, Contain, Protect // Internal Directory v4.0.2</p>
      </div>
    </div>
    <div className="flex items-center gap-6 text-xs font-mono text-foundation-muted">
      <div className="hidden md:flex flex-col items-end">
        <span>SECURITY CLEARANCE: <span className="text-foundation-accent">{isAdmin ? 'LEVEL 5 (ADMIN)' : 'LEVEL 4'}</span></span>
        <span>TERMINAL ID: <span className="text-foundation-terminal">SITE-19-A</span></span>
      </div>
      <div className="h-8 w-px bg-foundation-border hidden md:block" />
      <div className="flex items-center gap-4">
        {isAdmin ? (
          <button 
            onClick={onLogout}
            className="flex items-center gap-2 text-foundation-accent hover:text-white transition-colors uppercase tracking-widest"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        ) : (
          <Link 
            to="/login"
            className="flex items-center gap-2 text-foundation-muted hover:text-foundation-accent transition-colors uppercase tracking-widest"
          >
            <Terminal className="w-4 h-4" />
            <span className="hidden sm:inline">Admin Access</span>
          </Link>
        )}
      </div>
    </div>
  </header>
);

const SCPCard = ({ scp, onClick }: { scp: SCPEntry, onClick: () => void }) => {
  const [imgError, setImgError] = useState(false);
  
  const getObjectClassColor = (cls: string) => {
    switch (cls?.toLowerCase()) {
      case 'safe': return 'text-emerald-500 border-emerald-500/30 bg-emerald-500/5';
      case 'euclid': return 'text-yellow-500 border-yellow-500/30 bg-yellow-500/5';
      case 'keter': return 'text-red-500 border-red-500/30 bg-red-500/5';
      case 'thaumiel': return 'text-purple-500 border-purple-500/30 bg-purple-500/5';
      default: return 'text-foundation-muted border-foundation-border bg-white/5';
    }
  };

  return (
    <Link to={`/scp/${scp.scp_designation}`}>
      <motion.div 
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        whileHover={{ scale: 1.02, y: -2 }}
        transition={{ 
          layout: { type: "spring", stiffness: 200, damping: 25, mass: 0.5 },
          opacity: { duration: 0.3 }
        }}
        className="glass-panel p-4 cursor-pointer scp-card-hover group border-l-4 border-l-transparent hover:border-l-foundation-accent flex flex-col h-full"
      >
      <div className="flex justify-between items-start mb-3">
        <span className="text-xs font-mono text-foundation-muted tracking-widest uppercase">Designation</span>
        <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getObjectClassColor(scp.object_containment_class)}`}>
          {scp.object_containment_class}
        </div>
      </div>

      <div className="flex gap-4 flex-1 items-center">
        <div className="flex-1 min-w-0">
          <h3 className="text-xl font-bold terminal-text mb-1 truncate">{scp.scp_designation}</h3>
          <p className="text-xs italic text-foundation-ink mb-4 line-clamp-2">{scp.code_name || 'No alternate designation'}</p>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[10px] uppercase font-mono text-foundation-muted">
              <AlertTriangle className="w-3 h-3" />
              <span>Risk: <span className="text-foundation-ink">{scp.risk_class || 'Unknown'}</span></span>
            </div>
            <div className="flex items-center gap-2 text-[10px] uppercase font-mono text-foundation-muted">
              <Skull className="w-3 h-3" />
              <span>Disruption: <span className="text-foundation-ink">{scp.disruption_class || 'Unknown'}</span></span>
            </div>
          </div>
        </div>

        {scp.scp_image_url && !imgError && (
          <div className="w-32 h-32 rounded border border-white/10 overflow-hidden shrink-0 bg-black/60 flex items-center justify-center p-1 group-hover:border-foundation-accent/30 transition-colors shadow-inner">
            <img 
              src={scp.scp_image_url} 
              alt="" 
              className="max-w-full max-h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500"
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
            />
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-foundation-border flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex gap-2">
          {scp.scp_audio_url && <Music className="w-3 h-3 text-foundation-terminal" />}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[10px] font-mono text-foundation-accent uppercase">Access File</span>
          <ChevronRight className="w-4 h-4 text-foundation-accent" />
        </div>
      </div>
    </motion.div>
    </Link>
  );
};

const RelatedAnomalies = ({ currentScp, allScps, onSelect }: { currentScp: SCPEntry, allScps: SCPEntry[], onSelect?: (scp: SCPEntry) => void }) => {
  const navigate = useNavigate();
  
  const similarScps = useMemo(() => {
    if (!allScps || allScps.length === 0) return [];
    
    return allScps
      .filter(scp => scp.scp_designation !== currentScp.scp_designation)
      .map(scp => {
        let score = 0;
        const matches: { label: string, value: string }[] = [];

        const checkMatch = (field: keyof SCPEntry, weight: number, label: string) => {
          if (!scp[field] || !currentScp[field]) return false;
          
          const scpValues = String(scp[field]).toLowerCase().split(',').map(v => v.trim()).filter(v => v);
          const currentValues = String(currentScp[field]).toLowerCase().split(',').map(v => v.trim()).filter(v => v);
          
          const intersection = scpValues.filter(v => currentValues.includes(v));
          
          if (intersection.length > 0) {
            score += weight;
            matches.push({ label, value: intersection.join(', ') });
            return true;
          }
          return false;
        };

        // Strict requirements: must match all 4
        const matchesMorphology = checkMatch('morphology', 40, 'morphology');
        const matchesOntological = checkMatch('ontological_category', 40, 'ontological category');
        const matchesAnomalyType = checkMatch('anomaly_type', 40, 'anomaly type');
        const matchesNaturalLaws = checkMatch('affected_natural_laws', 40, 'affected natural laws');

        if (!matchesMorphology || !matchesOntological || !matchesAnomalyType || !matchesNaturalLaws) {
          return { scp, score: 0, reason: "" };
        }

        let finalReason = "";
        if (matches.length === 4) {
          finalReason = `Critical match: Both are ${matches[0].value} (${matches[0].label}), exhibit ${matches[1].value} ${matches[1].label}, share ${matches[2].value} ${matches[2].label} signatures, and affect ${matches[3].value} ${matches[3].label}.`;
        } else if (matches.length === 3) {
          finalReason = `High correlation: Shared ${matches[0].value} ${matches[0].label}, ${matches[1].value} ${matches[1].label}, and ${matches[2].value} ${matches[2].label} profiles.`;
        } else if (matches.length === 2) {
          finalReason = `Related ${matches[0].value} ${matches[0].label} and ${matches[1].value} ${matches[1].label} detected.`;
        } else {
          finalReason = "Anomalous signature match.";
        }

        return { scp, score, reason: finalReason };
      })
      .filter(item => item.score > 0) 
      .sort((a, b) => b.score - a.score)
      .slice(0, 8);
  }, [currentScp, allScps]);

  const handleSelect = (scp: SCPEntry) => {
    const scrollContainers = document.querySelectorAll('.overflow-y-auto');
    scrollContainers.forEach(container => {
      container.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (onSelect) {
      onSelect(scp);
    } else {
      navigate(`/scp/${scp.scp_designation}`);
    }
  };

  return (
    <div className="space-y-6 pt-12 border-t border-white/5">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-mono text-foundation-muted uppercase tracking-[0.3em] flex items-center gap-2">
          <Activity className="w-4 h-4 text-foundation-accent" /> Related Anomalies
        </h3>
        <span className="text-[8px] font-mono text-foundation-muted uppercase">Cross-Reference Active</span>
      </div>
      
      {similarScps.length === 0 ? (
        <div className="p-8 border border-dashed border-white/10 rounded-lg text-center">
          <p className="text-xs font-mono text-foundation-muted uppercase tracking-widest">
            No related anomalous signatures detected in current database scope.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {similarScps.map(({ scp, reason }) => (
            <motion.div
              key={scp.id}
              whileHover={{ y: -5, zIndex: 50 }}
              onClick={() => handleSelect(scp)}
              className="glass-panel p-5 space-y-4 cursor-pointer group hover:border-foundation-accent/50 transition-all flex flex-col relative"
            >
              <div className="aspect-video bg-black/40 rounded overflow-hidden relative border border-white/5">
                {scp.scp_image_url ? (
                  <img 
                    src={scp.scp_image_url} 
                    alt={scp.scp_designation} 
                    className="w-full h-full object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-foundation-muted/20">
                    <Eye className="w-10 h-10" />
                  </div>
                )}
                <div className="absolute top-3 right-3 px-2 py-1 bg-black/80 border border-white/10 rounded text-[10px] font-mono text-white uppercase tracking-wider">
                  {scp.object_containment_class}
                </div>
              </div>
              
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-foundation-accent font-bold tracking-widest truncate">{scp.scp_designation}</span>
                  <ChevronRight className="w-4 h-4 flex-shrink-0 text-foundation-muted group-hover:text-foundation-accent transition-colors" />
                </div>
                <h5 className="text-xs font-mono text-white uppercase leading-tight font-bold line-clamp-2 break-words">{scp.code_name || 'Classified'}</h5>
                <div className="relative group/reason">
                  <p className="text-[10px] font-mono text-foundation-muted leading-relaxed italic border-l-2 border-foundation-accent/20 pl-3 py-1 line-clamp-3 break-words overflow-hidden">
                    {reason}
                  </p>
                  {/* Tooltip on hover */}
                  <div className="absolute left-0 bottom-full mb-2 w-64 p-3 bg-black border border-foundation-accent/30 rounded shadow-2xl z-50 opacity-0 group-hover/reason:opacity-100 pointer-events-none transition-opacity text-[10px] font-mono text-white leading-relaxed">
                    <div className="text-foundation-accent mb-1 uppercase tracking-tighter font-bold">Similarity Analysis:</div>
                    {reason}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

const YouTubeEmbed = ({ url }: { url: string }) => {
  const getYouTubeID = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoId = getYouTubeID(url);

  if (!videoId) return null;

  return (
    <div className="aspect-video w-full bg-black rounded overflow-hidden border border-white/10 shadow-2xl">
      <iframe
        width="100%"
        height="100%"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="YouTube video player"
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="opacity-90 hover:opacity-100 transition-opacity"
      ></iframe>
    </div>
  );
};

const SCPDetailView = ({ scp, onBack, allScps, onScpSelect }: { scp: SCPEntry, onBack?: () => void, allScps?: SCPEntry[], onScpSelect?: (scp: SCPEntry) => void }) => {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  
  const seoTitle = `${scp.scp_designation} - ${scp.code_name || 'Classified'} | SCP Foundation Directory`;
  const seoDescription = `Access classified data on ${scp.scp_designation}. Class: ${scp.object_containment_class}. ${scp.description?.substring(0, 150)}...`;

  const images = useMemo(() => {
    const list = [];
    const isValidUrl = (url: string | null | undefined) => {
      if (!url || typeof url !== 'string') return false;
      const trimmed = url.trim().toLowerCase();
      if (trimmed === '' || trimmed === 'null' || trimmed === 'undefined' || trimmed === 'not in source' || trimmed === 'missing' || trimmed === 'not mentioned') return false;
      return true;
    };

    if (isValidUrl(scp.scp_image_url) && !imgError) {
      list.push({ url: scp.scp_image_url!, label: 'Primary Imaging', source: scp.image_source });
    }
    if (isValidUrl(scp.scp_image2_url)) {
      list.push({ url: scp.scp_image2_url!, label: 'Secondary Visual Data', source: scp.image2_source });
    }
    
    // Add additional images from image_urls array
    if (scp.image_urls && Array.isArray(scp.image_urls)) {
      scp.image_urls.forEach((url, index) => {
        if (isValidUrl(url)) {
          const source = scp.image_sources && scp.image_sources[index] ? scp.image_sources[index] : '';
          list.push({ url: url, label: `Extended Visual Data ${index + 1}`, source: source });
        }
      });
    }
    
    return list;
  }, [scp.scp_image_url, scp.scp_image2_url, scp.image_source, scp.image2_source, scp.image_urls, imgError]);

  const [currentImgIndex, setCurrentImgIndex] = useState(0);

  // Safety: Ensure index is always within bounds if images array changes
  useEffect(() => {
    if (images.length > 0 && currentImgIndex >= images.length) {
      setCurrentImgIndex(0);
    }
  }, [images.length, currentImgIndex]);

  // Reset state when SCP changes
  useEffect(() => {
    setImgError(false);
    setCurrentImgIndex(0);
  }, [scp.id]);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/');
    }
  };

  const DetailSection = ({ title, children, icon: Icon }: { title: string; children: React.ReactNode; icon?: any }) => (
    <div className="space-y-4">
      <h4 className="text-xs font-mono text-foundation-accent uppercase tracking-[0.2em] flex items-center gap-2 border-b border-foundation-accent/20 pb-2">
        {Icon && <Icon className="w-3 h-3" />} {title}
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
        {children}
      </div>
    </div>
  );

  const DetailItem = ({ label, value, fullWidth = false }: { label: string; value: string | number | null | undefined; fullWidth?: boolean }) => {
    const isMissing = !value && value !== 0;
    const stringValue = typeof value === 'string' ? value.toLowerCase().trim() : '';
    const isRedactedValue = stringValue === 'not in source' || stringValue === 'not mentioned' || stringValue === 'missing';
    const displayValue = (isMissing || isRedactedValue) ? "[REDACTED]" : value;
    const isUrl = typeof value === 'string' && value.startsWith('http');
    
    return (
      <div className={`space-y-1 ${fullWidth ? 'md:col-span-2' : ''}`}>
        <span className="text-[9px] font-mono text-foundation-muted uppercase tracking-wider block">{label.replace(/_/g, ' ')}</span>
        <div className={`text-xs ${label.includes('description') || label.includes('behaviour') || label.includes('protocol') || label.includes('effects') ? 'font-serif leading-relaxed text-foundation-ink whitespace-pre-wrap' : 'font-mono text-white'}`}>
          {isUrl ? (
            <a 
              href={value as string} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-foundation-accent hover:underline flex items-center gap-1"
            >
              <ExternalLink className="w-3 h-3" /> {value}
            </a>
          ) : displayValue}
        </div>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-12 pb-20 scanline-container"
    >
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        {images.length > 0 && <meta property="og:image" content={images[0].url} />}
        <meta property="twitter:title" content={seoTitle} />
        <meta property="twitter:description" content={seoDescription} />
        {images.length > 0 && <meta property="twitter:image" content={images[0].url} />}
      </Helmet>
      <div className="scanline" />
      <div className="flex justify-between items-center">
        <button 
          onClick={handleBack}
          className="flex items-center gap-2 text-xs font-mono text-foundation-muted hover:text-foundation-accent transition-colors uppercase tracking-widest"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Back to Database
        </button>
        <div className="flex items-center gap-2 text-[10px] font-mono text-foundation-muted uppercase">
          <Lock className="w-3 h-3" />
          <span>Encrypted Session: {Math.random().toString(36).substring(7).toUpperCase()}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Top Section: Header & Image */}
        <div className="lg:col-span-12">
          <header className="relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="absolute -top-10 -left-10 text-[12rem] font-black opacity-5 pointer-events-none select-none font-mono">
              {scp.scp_designation.split('-')[1] || '000'}
            </div>
            
            <div className="lg:col-span-8 relative z-10">
              <div className="flex items-center gap-4 mb-4">
                <div className={`px-3 py-1 rounded-sm text-[10px] font-bold uppercase border ${
                  scp.object_containment_class?.toLowerCase() === 'keter' ? 'bg-red-500 text-white border-red-600' : 
                  scp.object_containment_class?.toLowerCase() === 'euclid' ? 'bg-yellow-500 text-black border-yellow-600' :
                  'bg-emerald-500 text-white border-emerald-600'
                }`}>
                  {scp.object_containment_class}
                </div>
                <div className="h-px flex-1 bg-foundation-border" />
              </div>
              <h2 className="text-7xl md:text-8xl font-black terminal-text leading-none mb-4 tracking-tighter">
                {scp.scp_designation}
              </h2>
              <p className="text-2xl font-serif italic text-foundation-accent/80 max-w-2xl leading-tight">
                {scp.code_name || 'Classified Designation'}
              </p>
            </div>

            <div className="lg:col-span-4 space-y-6">
              {images.length > 0 ? (
                <div className="glass-panel overflow-hidden group relative bg-black max-w-sm mx-auto lg:mx-0">
                  <div className="aspect-square relative flex items-center justify-center">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={images[currentImgIndex].url}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.3 }}
                        src={images[currentImgIndex].url}
                        alt={images[currentImgIndex].label}
                        className="w-full h-full object-contain p-2"
                        onError={() => setImgError(true)}
                        referrerPolicy="no-referrer"
                      />
                    </AnimatePresence>
                    
                    {images.length > 1 && (
                      <>
                        <button 
                          onClick={() => setCurrentImgIndex(prev => (prev - 1 + images.length) % images.length)}
                          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 z-10"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => setCurrentImgIndex(prev => (prev + 1) % images.length)}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition-all opacity-0 group-hover:opacity-100 z-10"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                          {images.map((_, i) => (
                            <button 
                              key={i}
                              onClick={() => setCurrentImgIndex(i)}
                              className={`w-1.5 h-1.5 rounded-full transition-all ${i === currentImgIndex ? 'bg-foundation-accent w-4' : 'bg-white/20 hover:bg-white/40'}`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                    <div className="absolute inset-0 pointer-events-none border-[20px] border-black/20 mix-blend-overlay" />
                  </div>
                  <div className="p-3 border-t border-white/10 bg-black/40 backdrop-blur-sm flex justify-between items-center">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[8px] font-mono text-foundation-muted uppercase tracking-tighter">
                        {images[currentImgIndex].label} {images.length > 1 && `(${currentImgIndex + 1}/${images.length})`}
                      </span>
                      {images[currentImgIndex].source && images[currentImgIndex].source.startsWith('http') && (
                        <a 
                          href={images[currentImgIndex].source} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[7px] font-mono text-foundation-accent/60 hover:text-foundation-accent flex items-center gap-1 transition-colors uppercase tracking-widest"
                        >
                          <ExternalLink className="w-2 h-2" /> Source Data
                        </a>
                      )}
                    </div>
                    <span className="text-[8px] font-mono text-foundation-accent uppercase tracking-widest">Classified Record</span>
                  </div>
                </div>
              ) : (
                <div className="glass-panel overflow-hidden group relative bg-black max-w-sm mx-auto lg:mx-0">
                  <div className="aspect-square relative flex flex-col items-center justify-center gap-6 text-foundation-muted p-12 text-center">
                    <div className="w-20 h-20 border border-foundation-muted/20 rounded-full flex items-center justify-center animate-pulse">
                      <Eye className="w-10 h-10 opacity-20" />
                    </div>
                    <div className="space-y-2">
                      <span className="text-xs uppercase font-mono block tracking-widest">Visual Data Corrupted</span>
                    </div>
                    <div className="absolute inset-0 pointer-events-none border-[20px] border-black/20 mix-blend-overlay" />
                  </div>
                  <div className="p-3 border-t border-white/10 bg-black/40 backdrop-blur-sm flex justify-between items-center">
                    <span className="text-[8px] font-mono text-foundation-muted uppercase tracking-tighter">Imaging Dept</span>
                    <span className="text-[8px] font-mono text-foundation-accent uppercase">Classified Record</span>
                  </div>
                </div>
              )}
            </div>
          </header>
        </div>

        {/* Main Content Column */}
        <div className="lg:col-span-8 space-y-12">
          <div className="glass-panel p-8 space-y-12 border-white/5">
            <DetailSection title="Core Classification" icon={Shield}>
              <DetailItem label="Containment Class" value={scp.object_containment_class} />
              <DetailItem label="Disruption Class" value={scp.disruption_class} />
              <DetailItem label="Risk Class" value={scp.risk_class} />
              <DetailItem label="Rating" value={scp.rating} />
              <DetailItem label="Security Clearance" value={scp.security_clearance_level} />
              <DetailItem label="Sapience Level" value={scp.sapience_level} />
              <DetailItem label="Ontological Category" value={scp.ontological_category} />
              <DetailItem label="Morphology" value={scp.morphology} />
              <DetailItem label="Anomaly Type" value={scp.anomaly_type} />
              <DetailItem label="Emotional Tone" value={scp.emotional_tone} />
            </DetailSection>

            <DetailSection title="Discovery & Origin" icon={Search}>
              <DetailItem label="Year Discovered" value={scp.year_discovered} />
              <DetailItem label="Date Discovered" value={scp.date_discovered} />
              <DetailItem label="Country of Discovery" value={scp.country_of_discovery} />
              <DetailItem label="City/Location Details" value={scp.city_location_details} />
              <DetailItem label="Discovery Method" value={scp.discovery_method} />
              <DetailItem label="Origin Type" value={scp.origin_type} />
              <DetailItem label="Origin Detail" value={scp.origin_detail} fullWidth />
              <DetailItem label="Discovery Details" value={scp.discovery_details} fullWidth />
              <DetailItem label="Author" value={scp.original_scp_article_author} />
              <DetailItem label="Real World Associations" value={scp.historical_real_world_associations} fullWidth />
            </DetailSection>

            <DetailSection title="Containment Protocol" icon={Lock}>
              <DetailItem label="Facility" value={scp.containment_facility} />
              <DetailItem label="Facility Type" value={scp.containment_facility_type} />
              <DetailItem label="Containment Status" value={scp.containment_status} />
              <DetailItem label="Department" value={scp.respective_department} />
              <DetailItem label="Challenge Type" value={scp.challenges_to_containment_type} />
              <DetailItem label="Challenges Detail" value={scp.challenges_to_containment_detail} fullWidth />
              <DetailItem label="Protocol" value={scp.special_containment_protocol} fullWidth />
              <DetailItem label="Termination Attempts" value={scp.termination_attempts} fullWidth />
            </DetailSection>

            <DetailSection title="Anomalous Properties" icon={Zap}>
              <DetailItem label="Description" value={scp.description} fullWidth />
              <DetailItem label="Anomalous Effects" value={scp.anomalous_effects} fullWidth />
              <DetailItem label="Secondary Manifestations" value={scp.anomalous_secondary_manifestations} fullWidth />
              <DetailItem label="Affected Natural Laws" value={scp.affected_natural_laws} fullWidth />
              <DetailItem label="Abilities" value={scp.ability_names} fullWidth />
              <DetailItem label="Interaction Type" value={scp.interaction_type} />
              <DetailItem label="Spread Mechanism" value={scp.spread_mechanism} />
              <DetailItem label="Weaknesses" value={scp.weaknesses} />
              <DetailItem label="Resistances" value={scp.resistances} />
              <DetailItem label="Physical Attributes" value={scp.physical_attributes} fullWidth />
              <DetailItem label="Psychological Traits" value={scp.psychological_traits} fullWidth />
            </DetailSection>

            <DetailSection title="Behavioral Analysis" icon={Activity}>
              <DetailItem label="Trigger Detail" value={scp.trigger_detail} fullWidth />
              <DetailItem label="Fatality Rate" value={scp.fatality_rate} />
              <DetailItem label="Range of Effects" value={scp.range_of_effects} />
              <DetailItem label="Speed of Pursuit" value={scp.speed_of_pursuit} />
              <DetailItem label="Time Till Effect" value={scp.time_till_effect} />
              <DetailItem label="Casualty Records" value={scp.casualty_records} fullWidth />
              <DetailItem label="Normal Behaviour Type" value={scp.normal_behaviour_type} />
              <DetailItem label="Normal Behaviour Detail" value={scp.normal_behaviour_detail} fullWidth />
              <DetailItem label="Triggered Behaviour Type" value={scp.triggered_behaviour_type} />
              <DetailItem label="Triggered Behaviour Detail" value={scp.triggered_behaviour_detail} fullWidth />
            </DetailSection>

            <DetailSection title="Personnel & Groups" icon={Users}>
              <DetailItem label="Doctors" value={scp.involved_doctors} />
              <DetailItem label="Researchers" value={scp.involved_researchers} />
              <DetailItem label="Agents" value={scp.involved_agents} />
              <DetailItem label="Directors" value={scp.involved_directors} />
              <DetailItem label="Other Staff" value={scp.other_involved_staff} />
              <DetailItem label="MTF" value={scp.involved_mobile_task_force} />
              <DetailItem label="MTF Codename" value={scp.involved_mobile_task_force_codename} />
              <DetailItem label="Related Groups" value={scp.related_groups} />
              <DetailItem label="Groups of Interest" value={scp.groups_of_interest} />
              <DetailItem label="O5 Involvement" value={scp.o5_or_administrator_involvement} fullWidth />
            </DetailSection>

            <DetailSection title="Logs & Reports" icon={FileText}>
              <DetailItem label="Incident Reports" value={scp.incident_reports} fullWidth />
              <DetailItem label="Experiment Logs" value={scp.experiment_logs} fullWidth />
              <DetailItem label="Exploration Logs" value={scp.exploration_logs} fullWidth />
              <DetailItem label="Interviews" value={scp.interviews} fullWidth />
              <DetailItem label="Witness Records" value={scp.witness_disposition_records} fullWidth />
              <DetailItem label="Associated Artifacts" value={scp.associated_artifacts} fullWidth />
              <DetailItem label="Associated Documents" value={scp.associated_documents} fullWidth />
            </DetailSection>

            <DetailSection title="Related Data" icon={LinkIcon}>
              <DetailItem label="Related SCPs" value={scp.related_scps} />
              <DetailItem label="K-Class Scenarios" value={scp.related_k_class_scenarios} />
              <DetailItem label="Locations of Interest" value={scp.locations_of_interest} />
              <DetailItem label="LOI Types" value={scp.locations_of_interest_types} />
              <DetailItem label="Persons of Interest" value={scp.persons_of_interest} />
              <DetailItem label="Anomalous Entities" value={scp.total_number_of_anomalous_entities} />
              <DetailItem label="Anomalies Spawned" value={scp.anomalies_spawned} />
              <DetailItem label="Source Link" value={scp.source_link} fullWidth />
            </DetailSection>
          </div>

          {allScps && (
            <RelatedAnomalies 
              currentScp={scp} 
              allScps={allScps} 
              onSelect={onScpSelect} 
            />
          )}
        </div>

        {/* Right Column: Audio & Meta */}
        <div className="lg:col-span-4 space-y-8">
              {/* Primary Audio */}
              {scp.scp_audio_url && scp.scp_audio_url.trim() !== '' && (
                <section className="space-y-4">
                  <h4 className="text-xs font-mono text-foundation-terminal uppercase tracking-[0.2em] flex items-center gap-2 border-b border-foundation-terminal/20 pb-2">
                    <Music className="w-4 h-4" /> Primary Audio Log
                  </h4>
                  <div className="bg-black/40 p-4 rounded border border-white/10 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] font-mono text-foundation-muted uppercase">Main Frequency</span>
                      {scp.audio_source && (
                        scp.audio_source.startsWith('http') ? (
                          <a 
                            href={scp.audio_source} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[7px] font-mono text-foundation-terminal hover:text-white flex items-center gap-1 transition-colors uppercase tracking-widest"
                          >
                            <ExternalLink className="w-2 h-2" /> Source Data
                          </a>
                        ) : (
                          <span className="text-[7px] font-mono text-foundation-terminal italic uppercase truncate max-w-[200px]">
                            Source: {scp.audio_source}
                          </span>
                        )
                      )}
                    </div>
                    <audio 
                      key={scp.id}
                      controls 
                      src={scp.scp_audio_url}
                      className="w-full h-8 filter invert opacity-80"
                    >
                      Your browser does not support the audio element.
                    </audio>
                  </div>
                </section>
              )}

              {/* Extended Audio Logs */}
              {scp.audio_urls && scp.audio_urls.length > 0 && (
                <section className="space-y-4">
                  <h4 className="text-xs font-mono text-foundation-terminal uppercase tracking-[0.2em] flex items-center gap-2 border-b border-foundation-terminal/20 pb-2">
                    <Music className="w-4 h-4" /> Extended Audio Logs
                  </h4>
                  <div className="space-y-3">
                    {scp.audio_urls.map((url, index) => (
                      <div key={index} className="bg-black/40 p-3 rounded border border-white/10 space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] font-mono text-foundation-muted uppercase">Log #{index + 1}</span>
                          {scp.audio_sources && scp.audio_sources[index] && (
                            scp.audio_sources[index].startsWith('http') ? (
                              <a 
                                href={scp.audio_sources[index]} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-[7px] font-mono text-foundation-terminal hover:text-white flex items-center gap-1 transition-colors uppercase tracking-widest"
                              >
                                <ExternalLink className="w-2 h-2" /> Source Data
                              </a>
                            ) : (
                              <span className="text-[7px] font-mono text-foundation-terminal italic uppercase truncate max-w-[200px]">
                                Source: {scp.audio_sources[index]}
                              </span>
                            )
                          )}
                        </div>
                        <audio 
                          controls 
                          src={url}
                          className="w-full h-6 filter invert opacity-60 hover:opacity-90 transition-opacity"
                        >
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Video Integrations */}
              {scp.video_urls && scp.video_urls.length > 0 && (
                <section className="space-y-4">
                  <h4 className="text-xs font-mono text-foundation-accent uppercase tracking-[0.2em] flex items-center gap-2 border-b border-foundation-accent/20 pb-2">
                    <ExternalLink className="w-4 h-4" /> Visual Surveillance
                  </h4>
                  <div className="space-y-6">
                    {scp.video_urls.map((url, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] font-mono text-foundation-muted uppercase">Feed Alpha-{index + 1}</span>
                          {scp.video_sources && scp.video_sources[index] && (
                            scp.video_sources[index].startsWith('http') ? (
                              <a 
                                href={scp.video_sources[index]} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-[7px] font-mono text-foundation-accent/60 hover:text-foundation-accent flex items-center gap-1 transition-colors uppercase tracking-widest"
                              >
                                <ExternalLink className="w-2 h-2" /> Source Data
                              </a>
                            ) : (
                              <span className="text-[7px] font-mono text-foundation-accent/60 italic uppercase truncate max-w-[200px]">
                                Source: {scp.video_sources[index]}
                              </span>
                            )
                          )}
                        </div>
                        <YouTubeEmbed url={url} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

          <div className="glass-panel p-6 space-y-4 border-white/5">
            <h4 className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest">External Resources</h4>
            <div className="space-y-3">
              <DetailItem label="Official Cover Story" value={scp.official_cover_story} />
              {scp.source_link && scp.source_link.startsWith('http') ? (
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-foundation-muted uppercase tracking-wider block">Source Link</span>
                  <a 
                    href={scp.source_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-foundation-accent/10 border border-foundation-accent/30 rounded text-[10px] font-mono text-foundation-accent hover:bg-foundation-accent/20 transition-all uppercase tracking-widest group"
                  >
                    <ExternalLink className="w-3 h-3 group-hover:scale-110 transition-transform" />
                    Access Original Record
                  </a>
                </div>
              ) : (
                <DetailItem label="Source Link" value={scp.source_link} />
              )}
              <div className="space-y-1">
                <span className="text-[9px] font-mono text-foundation-muted uppercase tracking-wider block">Tags</span>
                <div className="flex flex-wrap gap-2">
                  {scp.tag_list?.split(',').map((tag, i) => (
                    <span key={i} className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-foundation-muted uppercase">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const CollapsibleFilter = ({ label, children, defaultOpen = false }: { label: string, children: React.ReactNode, defaultOpen?: boolean }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/5 pb-4">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-2 text-[10px] font-mono text-foundation-ink/80 uppercase tracking-widest hover:text-white transition-colors"
      >
        <span>{label}</span>
        <ChevronRight className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
      </button>
      {isOpen && (
        <motion.div 
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="pt-2"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
};

const FilterGroup = ({ label, options, current, onChange }: { label: string, options: string[], current: string, onChange: (val: string) => void }) => (
  <div className="space-y-2 mb-4">
    <label className="text-[8px] font-mono text-foundation-muted uppercase tracking-widest block opacity-80">{label}</label>
    <div className="flex flex-wrap gap-1">
      {options.map((opt, idx) => (
        <button
          key={`${label}-${opt}-${idx}`}
          onClick={() => onChange(opt)}
          className={`px-1.5 py-0.5 rounded-sm text-[8px] font-mono uppercase border transition-all ${current === opt ? 'bg-foundation-accent/20 border-foundation-accent text-foundation-accent' : 'bg-white/5 border-foundation-border text-foundation-muted hover:border-foundation-muted'}`}
        >
          {opt}
        </button>
      ))}
    </div>
  </div>
);

const SafeResponsiveContainer = ({ children, ...props }: any) => {
  const [isMounted, setIsMounted] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasSize, setHasSize] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    
    if (!containerRef.current) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setHasSize(true);
        }
      }
    });

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full min-w-0 min-h-0">
      {isMounted && hasSize ? (
        <ResponsiveContainer {...props} minWidth={0} minHeight={0}>
          {children}
        </ResponsiveContainer>
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-4 h-4 border-2 border-foundation-accent border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
};

const AnalyticsView = ({ data, onSelect }: { data: SCPEntry[], onSelect?: (scp: SCPEntry) => void }) => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState<'charts' | 'graph'>('charts');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [valueThreshold, setValueThreshold] = useState(0);

  const getDynamicHeight = (dataLength: number, itemHeight: number = 35) => {
    if (dataLength === 0) return '200px';
    return `${Math.max(200, dataLength * itemHeight + 60)}px`;
  };
  
  const EXCLUDED_VALUES = ['not in source', 'not found in sources', 'not mentioned', '[redacted]', '[data expunged]', 'n/a', 'none', 'unknown', 'pending', 'missing', 'null', 'NULL', 'unknown author', 'site redacted'];

  const filteredData = useMemo(() => {
    return data.filter(item => {
      // Basic category filters
      const matchesCategories = Object.entries(activeFilters).every(([key, value]) => {
        const itemVal = item[key as keyof SCPEntry];
        if (!itemVal) return false;
        return normalizeValue(itemVal as string, key as any).toLowerCase() === value.toLowerCase();
      });

      return matchesCategories;
    });
  }, [data, activeFilters]);

  const toggleFilter = (key: string, value: string) => {
    setActiveFilters(prev => {
      const newFilters = { ...prev };
      if (newFilters[key] === value) {
        delete newFilters[key];
      } else {
        newFilters[key] = value;
      }
      return newFilters;
    });
  };

  const getStats = (key: keyof SCPEntry, limit = 10, groupOther = true) => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      const rawVal = (item[key] as string);
      if (!rawVal) return;

      const values = rawVal.split(',').map(v => v.trim());
      
      values.forEach(v => {
        const val = normalizeValue(v, key as any);
        // Exclude if normalized value is in EXCLUDED_VALUES or contains block characters (redacted symbols)
        if (val && !EXCLUDED_VALUES.includes(val.toLowerCase()) && !val.includes('█')) {
          counts[val] = (counts[val] || 0) + 1;
        }
      });
    });

    let sorted = Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value >= valueThreshold) // Apply value threshold
      .sort((a, b) => b.value - a.value);

    if (limit > 0 && sorted.length > limit && groupOther) {
      const top = sorted.slice(0, limit - 1);
      const otherValue = sorted.slice(limit - 1).reduce((acc, curr) => acc + curr.value, 0);
      return [...top, { name: 'Other', value: otherValue }];
    }
    return limit > 0 ? sorted.slice(0, limit) : sorted;
  };

  const objectClassStats = useMemo(() => getStats('object_containment_class', 8), [filteredData, valueThreshold]);
  const disruptionClassStats = useMemo(() => getStats('disruption_class', 8), [filteredData, valueThreshold]);
  const riskClassStats = useMemo(() => getStats('risk_class', 8), [filteredData, valueThreshold]);
  const ontologicalStats = useMemo(() => getStats('ontological_category', 8), [filteredData, valueThreshold]);
  const anomalyTypeStats = useMemo(() => getStats('anomaly_type', 10), [filteredData, valueThreshold]);
  const morphologyStats = useMemo(() => getStats('morphology', 10), [filteredData, valueThreshold]);
  const toneStats = useMemo(() => getStats('emotional_tone', 6), [filteredData, valueThreshold]);
  const clearanceStats = useMemo(() => getStats('security_clearance_level', 6), [filteredData, valueThreshold]);
  const sapienceStats = useMemo(() => getStats('sapience_level', 6), [filteredData, valueThreshold]);
  const statusStats = useMemo(() => getStats('containment_status', 6), [filteredData, valueThreshold]);
  const discoveryStats = useMemo(() => getStats('discovery_method', 8), [filteredData, valueThreshold]);
  const departmentStats = useMemo(() => getStats('respective_department', 8), [filteredData, valueThreshold]);
  const facilityStats = useMemo(() => getStats('containment_facility', 8), [filteredData, valueThreshold]);
  const authorStats = useMemo(() => getStats('original_scp_article_author', 10), [filteredData, valueThreshold]);

  const getMultiValueStats = (key: keyof SCPEntry, limit = 10, groupOther = true) => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      const val = item[key] as string;
      if (val) {
        val.split(',').forEach(s => {
          const trimmed = s.trim();
          if (trimmed && !EXCLUDED_VALUES.includes(trimmed.toLowerCase()) && !trimmed.includes('█')) {
            counts[trimmed] = (counts[trimmed] || 0) + 1;
          }
        });
      }
    });
    let sorted = Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value >= valueThreshold)
      .sort((a, b) => b.value - a.value);

    if (limit > 0 && sorted.length > limit && groupOther) {
      const top = sorted.slice(0, limit - 1);
      const otherValue = sorted.slice(limit - 1).reduce((acc, curr) => acc + curr.value, 0);
      return [...top, { name: 'Other', value: otherValue }];
    }
    return limit > 0 ? sorted.slice(0, limit) : sorted;
  };

  const doctorWorkload = useMemo(() => getMultiValueStats('involved_doctors'), [filteredData, valueThreshold]);
  const researcherWorkload = useMemo(() => getMultiValueStats('involved_researchers'), [filteredData, valueThreshold]);
  const agentWorkload = useMemo(() => getMultiValueStats('involved_agents'), [filteredData, valueThreshold]);
  const mtfWorkload = useMemo(() => getMultiValueStats('involved_mobile_task_force'), [filteredData, valueThreshold]);

  const timelineStats = useMemo(() => {
    const counts: Record<string, number> = {};
    const years: number[] = [];
    
    filteredData.forEach(item => {
      const yearStr = `${item.year_discovered || ''} ${item.date_discovered || ''}`;
      const yearMatch = yearStr.match(/\b\d{4}\b/);
      
      if (yearMatch) {
        const year = yearMatch[0];
        counts[year] = (counts[year] || 0) + 1;
        years.push(parseInt(year));
      }
    });

    if (years.length === 0) return [];

    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    const result = [];

    // Fill gaps for better line chart visualization
    for (let y = minYear; y <= maxYear; y++) {
      result.push({
        name: y.toString(),
        value: counts[y.toString()] || 0
      });
    }

    return result;
  }, [filteredData]);

  const allLocationStats = useMemo(() => {
    const counts: Record<string, number> = {};
    
    filteredData.forEach(item => {
      if (item.country_of_discovery) {
        const locs = item.country_of_discovery.split(',').map(l => l.trim());
        locs.forEach(rawLoc => {
          const loc = normalizeValue(rawLoc, 'country_of_discovery');
          if (loc && !EXCLUDED_VALUES.includes(loc.toLowerCase())) {
            counts[loc] = (counts[loc] || 0) + 1;
          }
        });
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value >= valueThreshold)
      .sort((a, b) => b.value - a.value);
  }, [filteredData, valueThreshold]);

  const locationStats = useMemo(() => {
    const limit = 10;
    if (allLocationStats.length > limit) {
      const top = allLocationStats.slice(0, limit - 1);
      const otherValue = allLocationStats.slice(limit - 1).reduce((acc, curr) => acc + curr.value, 0);
      return [...top, { name: 'Other Regions', value: otherValue }];
    }
    return allLocationStats;
  }, [allLocationStats]);

  const kClassStats = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      if (item.related_k_class_scenarios) {
        item.related_k_class_scenarios.split(',').forEach(s => {
          const trimmed = s.trim();
          if (trimmed && !EXCLUDED_VALUES.includes(trimmed.toLowerCase())) {
            counts[trimmed] = (counts[trimmed] || 0) + 1;
          }
        });
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value >= valueThreshold)
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filteredData, valueThreshold]);

  const tagStats = useMemo(() => {
    const counts: Record<string, number> = {};
    const containmentClasses = ['safe', 'euclid', 'keter', 'thaumiel', 'apollyon', 'archon', 'neutralized', 'explained', 'ticonderoga', 'cernunnos', 'decommissioned', 'pending', 'uncontained'];
    
    filteredData.forEach(item => {
      if (item.tag_list) {
        item.tag_list.split(',').forEach(t => {
          const trimmed = t.trim();
          const lower = trimmed.toLowerCase();
          if (trimmed && !EXCLUDED_VALUES.includes(lower) && !containmentClasses.includes(lower)) {
            counts[trimmed] = (counts[trimmed] || 0) + 1;
          }
        });
      }
    });
    const sorted = Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value >= valueThreshold)
      .sort((a, b) => b.value - a.value);

    const limit = 10;
    if (sorted.length > limit) {
      const top = sorted.slice(0, limit - 1);
      const otherValue = sorted.slice(limit - 1).reduce((acc, curr) => acc + curr.value, 0);
      return [...top, { name: 'Other Tags', value: otherValue }];
    }
    return sorted;
  }, [filteredData, valueThreshold]);

  const originStats = useMemo(() => getStats('origin_type'), [filteredData, valueThreshold]);
  const interactionStats = useMemo(() => getStats('interaction_type'), [filteredData, valueThreshold]);
  const naturalLawStats = useMemo(() => getMultiValueStats('affected_natural_laws', 8), [filteredData, valueThreshold]);
  const spreadStats = useMemo(() => getMultiValueStats('spread_mechanism', 8), [filteredData, valueThreshold]);
  
  const terminationStats = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredData.forEach(item => {
      const hasAttempts = item.termination_attempts && 
                         item.termination_attempts.toLowerCase() !== 'none' && 
                         item.termination_attempts.toLowerCase() !== 'missing' &&
                         item.termination_attempts.toLowerCase() !== 'not in source' &&
                         item.termination_attempts.toLowerCase() !== '[redacted]';
      if (hasAttempts) {
        const cls = normalizeValue(item.object_containment_class);
        counts[cls] = (counts[cls] || 0) + 1;
      }
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .filter(item => item.value >= valueThreshold)
      .sort((a, b) => b.value - a.value);
  }, [filteredData, valueThreshold]);

  const topRated = useMemo(() => {
    return filteredData
      .filter(item => {
        const r = item.rating?.toLowerCase().trim();
        return r && !EXCLUDED_VALUES.includes(r);
      })
      .sort((a, b) => {
        const rA = parseInt(a.rating?.replace(/[^0-9-]/g, '') || '0');
        const rB = parseInt(b.rating?.replace(/[^0-9-]/g, '') || '0');
        return rB - rA;
      })
      .slice(0, 5);
  }, [filteredData]);

  const bottomRated = useMemo(() => {
    return filteredData
      .filter(item => {
        const r = item.rating?.toLowerCase().trim();
        return r && !EXCLUDED_VALUES.includes(r);
      })
      .sort((a, b) => {
        const rA = parseInt(a.rating?.replace(/[^0-9-]/g, '') || '0');
        const rB = parseInt(b.rating?.replace(/[^0-9-]/g, '') || '0');
        return rA - rB;
      })
      .slice(0, 5);
  }, [filteredData]);

  const COLORS = ['#b91c1c', '#f59e0b', '#2563eb', '#166534', '#4b5563', '#92400e', '#7c3aed', '#0891b2'];

  const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null;

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-[8px] font-mono font-bold"
        style={{ textShadow: '0 0 4px rgba(0,0,0,0.8)' }}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  const ChartCard = ({ title, icon: Icon, children, className = "", minHeight = "320px" }: { title: string, icon: any, children: React.ReactNode, className?: string, minHeight?: string }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass-panel p-6 flex flex-col h-full min-w-0 ${className}`}
    >
      <h3 className="text-[11px] font-mono text-foundation-accent uppercase tracking-[0.2em] mb-8 flex items-center gap-3 border-b border-white/5 pb-4">
        <Icon className="w-4 h-4" /> {title}
      </h3>
      <div className="flex-1 w-full relative" style={{ minHeight }}>
        {children}
      </div>
    </motion.div>
  );

  const SectionHeader = ({ title, icon: Icon }: { title: string, icon: any }) => (
    <div className="col-span-full border-b border-foundation-border pb-4 mb-4 mt-12 first:mt-0">
      <h2 className="text-xl font-black terminal-text uppercase tracking-tighter flex items-center gap-3">
        <Icon className="w-6 h-6 text-foundation-accent" /> {title}
      </h2>
    </div>
  );

  const CustomPieTooltip = ({ active, payload, total }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percent = total ? ((data.value / total) * 100).toFixed(1) : null;
      return (
        <div className="bg-black/90 border border-white/10 p-3 rounded shadow-2xl font-mono backdrop-blur-md">
          <p className="text-[10px] text-foundation-accent uppercase mb-1 tracking-widest">{data.name}</p>
          <div className="flex items-baseline gap-2">
            <p className="text-lg text-white font-bold">{data.value}</p>
            {percent && <p className="text-[10px] text-foundation-muted font-medium">{percent}%</p>}
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-black/90 border border-white/10 p-3 rounded shadow-2xl font-mono backdrop-blur-md">
          <p className="text-[10px] text-foundation-accent uppercase mb-1 tracking-widest">{data.name}</p>
          <p className="text-lg text-white font-bold">{data.value}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col gap-6 border-b border-foundation-border pb-6">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-black terminal-text uppercase tracking-tighter">Research Analytics</h2>
            <p className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest mt-1">
              {filteredData.length} of {data.length} records matching current parameters
            </p>
          </div>
          <div className="flex items-center gap-4">
            {Object.keys(activeFilters).length > 0 && (
              <button 
                onClick={() => setActiveFilters({})}
                className="flex items-center gap-2 px-3 py-1.5 border border-foundation-accent/30 text-foundation-accent text-[10px] font-mono uppercase tracking-widest hover:bg-foundation-accent hover:text-white transition-all rounded"
              >
                <X className="w-3 h-3" /> Reset Filters
              </button>
            )}
            <div className="flex bg-black/40 border border-white/10 rounded p-1">
              <button 
                onClick={() => setActiveView('charts')}
                className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-widest transition-all rounded ${activeView === 'charts' ? 'bg-foundation-accent text-white' : 'text-foundation-muted hover:text-white'}`}
              >
                Statistical Charts
              </button>
              <button 
                onClick={() => setActiveView('graph')}
                className={`px-4 py-1.5 text-[10px] font-mono uppercase tracking-widest transition-all rounded ${activeView === 'graph' ? 'bg-foundation-accent text-white' : 'text-foundation-muted hover:text-white'}`}
              >
                Network Mapping
              </button>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono text-foundation-muted uppercase tracking-widest">Min Value</label>
              <input 
                type="number" 
                value={valueThreshold} 
                onChange={(e) => setValueThreshold(parseInt(e.target.value) || 0)}
                className="bg-black border border-foundation-border px-2 py-1 text-[10px] font-mono text-foundation-accent w-20 focus:outline-none focus:border-foundation-accent"
              />
            </div>
            {Object.keys(activeFilters).length > 0 && (
              <button 
                onClick={() => setActiveFilters({})}
                className="px-4 py-2 border border-foundation-accent/50 text-foundation-accent text-[10px] font-mono uppercase tracking-widest hover:bg-foundation-accent hover:text-white transition-all rounded-sm self-end"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {Object.keys(activeFilters).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(activeFilters).map(([key, value]) => (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                key={key}
                className="flex items-center gap-2 px-3 py-1.5 bg-foundation-accent/10 border border-foundation-accent/30 rounded-full"
              >
                <span className="text-[9px] font-mono text-foundation-muted uppercase">{key.replace(/_/g, ' ')}:</span>
                <span className="text-[10px] font-black text-foundation-accent uppercase">{value}</span>
                <button 
                  onClick={() => toggleFilter(key as any, value)}
                  className="p-0.5 hover:bg-foundation-accent/20 rounded-full transition-colors"
                >
                  <X className="w-3 h-3 text-foundation-accent" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {activeView === 'graph' ? (
        <div className="space-y-6">
          <SectionHeader title="Anomalous Network Mapping" icon={Database} />
          <div className="glass-panel p-6">
            <div className="mb-6 p-4 bg-foundation-accent/5 border border-foundation-accent/20 rounded">
              <p className="text-xs font-mono text-foundation-muted leading-relaxed uppercase">
                <Info className="w-3 h-3 inline mr-2 text-foundation-accent" />
                Interactive neural mapping of anomalous connections. Nodes represent SCPs, personnel, and departments. 
                Drag to explore, scroll to zoom. Click nodes to isolate local networks and view classified metadata.
              </p>
            </div>
            <NetworkGraph data={filteredData} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SectionHeader title="Strategic Overview" icon={Shield} />
        <ChartCard title="Object Containment Class" icon={Shield} minHeight={getDynamicHeight(objectClassStats.length, 40)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={objectClassStats} 
              layout="vertical" 
              margin={{ left: 10, right: 40, top: 10, bottom: 10 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('object_containment_class', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 2']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={85}
                tick={{ fill: activeFilters['object_containment_class'] ? '#ff4400' : '#888' }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ff4400" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ff4400', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={20}
                stroke="none"
              >
                {objectClassStats.map((entry, index) => (
                  <Cell 
                    key={`cell-obj-${index}`} 
                    fill="#ff4400"
                    fillOpacity={activeFilters['object_containment_class'] && activeFilters['object_containment_class'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Disruption Class Distribution" icon={Activity}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie
                  data={disruptionClassStats}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={85}
                  paddingAngle={5} dataKey="value"
                  onClick={(e) => toggleFilter('disruption_class', e.name)}
                  className="cursor-pointer"
                  stroke="none"
                >
                  {disruptionClassStats.map((entry, index) => (
                    <Cell 
                      key={`cell-disruption-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      fillOpacity={activeFilters['disruption_class'] && activeFilters['disruption_class'] !== entry.name ? 0.35 : 1}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  content={<CustomPieTooltip total={disruptionClassStats.reduce((a, b) => a + b.value, 0)} />} 
                  isAnimationActive={false} 
                />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-6 pt-6 border-t border-white/5">
            {disruptionClassStats.map((entry, index) => {
              const total = disruptionClassStats.reduce((a, b) => a + b.value, 0);
              const percent = ((entry.value / total) * 100).toFixed(1);
              return (
                <button 
                  key={`legend-disruption-${index}`} 
                  onClick={() => toggleFilter('disruption_class', entry.name)}
                  className={`flex items-center justify-between gap-2 p-1.5 rounded hover:bg-white/5 transition-all ${activeFilters['disruption_class'] && activeFilters['disruption_class'] !== entry.name ? 'opacity-30' : 'opacity-100'}`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-[9px] font-mono text-foundation-muted uppercase truncate">
                      {entry.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-white/60 font-bold">{percent}%</span>
                </button>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard title="Risk Class Analysis" icon={AlertTriangle}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie
                  data={riskClassStats}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={85}
                  paddingAngle={5} dataKey="value"
                  onClick={(e) => toggleFilter('risk_class', e.name)}
                  className="cursor-pointer"
                  stroke="none"
                >
                  {riskClassStats.map((entry, index) => (
                    <Cell 
                      key={`cell-risk-${index}`} 
                      fill={COLORS[(index + 2) % COLORS.length]} 
                      fillOpacity={activeFilters['risk_class'] && activeFilters['risk_class'] !== entry.name ? 0.35 : 1}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  content={<CustomPieTooltip total={riskClassStats.reduce((a, b) => a + b.value, 0)} />} 
                  isAnimationActive={false} 
                />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-6 pt-6 border-t border-white/5">
            {riskClassStats.map((entry, index) => {
              const total = riskClassStats.reduce((a, b) => a + b.value, 0);
              const percent = ((entry.value / total) * 100).toFixed(1);
              return (
                <button 
                  key={`legend-risk-${index}`} 
                  onClick={() => toggleFilter('risk_class', entry.name)}
                  className={`flex items-center justify-between gap-2 p-1.5 rounded hover:bg-white/5 transition-all ${activeFilters['risk_class'] && activeFilters['risk_class'] !== entry.name ? 'opacity-30' : 'opacity-100'}`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[(index + 2) % COLORS.length] }} />
                    <span className="text-[9px] font-mono text-foundation-muted uppercase truncate">
                      {entry.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-white/60 font-bold">{percent}%</span>
                </button>
              );
            })}
          </div>
        </ChartCard>

        <SectionHeader title="Anomalous Profile" icon={Zap} />
        <ChartCard title="Ontological Categories" icon={Database} className="lg:col-span-2" minHeight={getDynamicHeight(ontologicalStats.length, 40)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={ontologicalStats} 
              layout="vertical"
              margin={{ left: 10, right: 40, top: 10, bottom: 10 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('ontological_category', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 2']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={100}
                tick={{ fill: activeFilters['ontological_category'] ? '#ff4400' : '#888' }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ff4400" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ff4400', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={24}
                stroke="none"
              >
                {ontologicalStats.map((entry, index) => (
                  <Cell 
                    key={`cell-ont-${index}`} 
                    fill="#ff4400"
                    fillOpacity={activeFilters['ontological_category'] && activeFilters['ontological_category'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Anomaly Types" icon={Zap} minHeight={getDynamicHeight(anomalyTypeStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={anomalyTypeStats} 
              layout="vertical" 
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('anomaly_type', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={130}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['anomaly_type'] ? '#00e5ff' : '#888'} fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#00e5ff" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#00e5ff', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={16}
                stroke="none"
              >
                {anomalyTypeStats.map((entry, index) => (
                  <Cell 
                    key={`cell-type-${index}`} 
                    fill="#00e5ff"
                    fillOpacity={activeFilters['anomaly_type'] && activeFilters['anomaly_type'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Morphology Distribution" icon={Eye} className="lg:col-span-2" minHeight={getDynamicHeight(morphologyStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={morphologyStats} 
              layout="vertical"
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('morphology', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={130}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['morphology'] ? '#ff00ff' : '#888'} fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ff00ff" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ff00ff', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={16}
                stroke="none"
              >
                {morphologyStats.map((entry, index) => (
                  <Cell 
                    key={`cell-morph-${index}`} 
                    fill="#ff00ff"
                    fillOpacity={activeFilters['morphology'] && activeFilters['morphology'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sapience Level Analysis" icon={Activity}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie 
                  data={sapienceStats} 
                  cx="50%" cy="50%" 
                  innerRadius={60} outerRadius={85} 
                  paddingAngle={5} dataKey="value"
                  onClick={(e) => toggleFilter('sapience_level', e.name)}
                  className="cursor-pointer"
                >
                  {sapienceStats.map((entry, index) => (
                    <Cell 
                      key={`cell-sapience-${index}`} 
                      fill={COLORS[(index + 3) % COLORS.length]} 
                      fillOpacity={activeFilters['sapience_level'] && activeFilters['sapience_level'] !== entry.name ? 0.35 : 1}
                      stroke={activeFilters['sapience_level'] === entry.name ? '#fff' : 'none'}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} isAnimationActive={false} />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 px-4">
            {sapienceStats.slice(0, 6).map((entry, index) => (
              <button 
                key={`legend-sapience-${index}`} 
                onClick={() => toggleFilter('sapience_level', entry.name)}
                className={`flex items-center gap-2 transition-opacity ${activeFilters['sapience_level'] && activeFilters['sapience_level'] !== entry.name ? 'opacity-30' : 'opacity-100'}`}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[(index + 3) % COLORS.length] }} />
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-[9px] font-mono text-foundation-muted uppercase truncate w-full">{entry.name}</span>
                  <span className="text-[10px] font-mono text-white">{((entry.value / sapienceStats.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(1)}%</span>
                </div>
              </button>
            ))}
          </div>
        </ChartCard>

        <SectionHeader title="Containment & Logistics" icon={Lock} />
        <ChartCard title="Containment Status" icon={Shield}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie 
                  data={statusStats} 
                  cx="50%" cy="50%" 
                  innerRadius={60} outerRadius={85} 
                  paddingAngle={5} dataKey="value"
                  onClick={(e) => toggleFilter('containment_status', e.name)}
                  className="cursor-pointer"
                >
                  {statusStats.map((entry, index) => (
                    <Cell 
                      key={`cell-status-${index}`} 
                      fill={COLORS[index % COLORS.length]} 
                      fillOpacity={activeFilters['containment_status'] && activeFilters['containment_status'] !== entry.name ? 0.35 : 1}
                      stroke={activeFilters['containment_status'] === entry.name ? '#fff' : 'none'}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} isAnimationActive={false} />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 px-4">
            {statusStats.slice(0, 6).map((entry, index) => (
              <button 
                key={`legend-status-${index}`} 
                onClick={() => toggleFilter('containment_status', entry.name)}
                className={`flex items-center gap-2 transition-opacity ${activeFilters['containment_status'] && activeFilters['containment_status'] !== entry.name ? 'opacity-30' : 'opacity-100'}`}
              >
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-[9px] font-mono text-foundation-muted uppercase truncate w-full">{entry.name}</span>
                  <span className="text-[10px] font-mono text-white">{((entry.value / statusStats.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(1)}%</span>
                </div>
              </button>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Facility Distribution" icon={Database} minHeight={getDynamicHeight(facilityStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={facilityStats} 
              layout="vertical"
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('containment_facility', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={130}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['containment_facility'] ? '#ff4400' : '#888'} fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ff4400" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ff4400', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={16}
                stroke="none"
              >
                {facilityStats.map((entry, index) => (
                  <Cell 
                    key={`cell-fac-${index}`} 
                    fill="#ff4400"
                    fillOpacity={activeFilters['containment_facility'] && activeFilters['containment_facility'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Departmental Workload" icon={Users} minHeight={getDynamicHeight(departmentStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={departmentStats} 
              layout="vertical" 
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('respective_department', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={130} 
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['respective_department'] ? '#ffff00' : '#888'} fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ffff00" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ffff00', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={16}
                stroke="none"
              >
                {departmentStats.map((entry, index) => (
                  <Cell 
                    key={`cell-dept-${index}`} 
                    fill="#ffff00"
                    fillOpacity={activeFilters['respective_department'] && activeFilters['respective_department'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Security Clearance Distribution" icon={Lock} className="lg:col-span-3" minHeight={getDynamicHeight(clearanceStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={clearanceStats} 
              layout="vertical"
              margin={{ top: 5, right: 30, left: 10, bottom: 5 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('security_clearance_level', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={130}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['security_clearance_level'] ? '#7c4dff' : '#888'} fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#7c4dff" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#7c4dff', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={16}
                stroke="none"
              >
                {clearanceStats.map((entry, index) => (
                  <Cell 
                    key={`cell-clear-${index}`} 
                    fill="#7c4dff"
                    fillOpacity={activeFilters['security_clearance_level'] && activeFilters['security_clearance_level'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <SectionHeader title="Historical & Field Data" icon={Search} />
        <ChartCard title="Discovery Timeline" icon={Activity} className="lg:col-span-2">
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <AreaChart data={timelineStats} margin={{ left: 10, right: 30, top: 20, bottom: 20 }}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00ff41" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
              <XAxis 
                dataKey="name" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                tick={{ fill: '#888' }}
                interval="preserveStartEnd"
                minTickGap={10}
              />
              <YAxis 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                tick={{ fill: '#888' }}
                domain={[0, 'dataMax + 1']}
              />
              <Tooltip content={<CustomBarTooltip />} isAnimationActive={false} />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#00ff41" 
                strokeWidth={2} 
                fillOpacity={1} 
                fill="url(#colorValue)"
                dot={{ fill: '#00ff41', r: 3, strokeWidth: 1, stroke: '#000' }}
                activeDot={{ r: 5, strokeWidth: 0 }}
                animationDuration={1000}
              />
            </AreaChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Discovery Methods" icon={Search} minHeight={getDynamicHeight(discoveryStats.length, 35)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={discoveryStats} 
              layout="vertical" 
              margin={{ left: 10, right: 40, top: 10, bottom: 10 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('discovery_method', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 2']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={110} 
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 18 ? payload.value.substring(0, 15) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['discovery_method'] ? '#00ff41' : '#888'} fontSize={9} className="font-mono">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#00ff41" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#00ff41', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={18}
                stroke="none"
              >
                {discoveryStats.map((entry, index) => (
                  <Cell 
                    key={`cell-disc-${index}`} 
                    fill="#00ff41"
                    fillOpacity={activeFilters['discovery_method'] && activeFilters['discovery_method'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Global Discovery Map" icon={Database} className="lg:col-span-2">
          <div className="h-full w-full min-h-[450px]">
            <SpyMap data={allLocationStats} />
          </div>
        </ChartCard>

        <ChartCard title="Top Discovery Regions" icon={BarChart3} minHeight={getDynamicHeight(locationStats.length, 35)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={locationStats} 
              layout="vertical" 
              margin={{ left: 10, right: 40, top: 10, bottom: 10 }}
              onClick={(e) => e && e.activeLabel && toggleFilter('country_of_discovery', String(e.activeLabel))}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 2']} />
              <YAxis 
                type="category" 
                dataKey="name" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={130}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill={activeFilters['country_of_discovery'] ? '#7c4dff' : '#888'} fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#7c4dff" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#7c4dff', strokeWidth: 1 }} 
                barSize={16}
                className="cursor-pointer"
                stroke="none"
              >
                {locationStats.map((entry, index) => (
                  <Cell 
                    key={`cell-loc-${index}`} 
                    fill="#7c4dff"
                    fillOpacity={activeFilters['country_of_discovery'] && activeFilters['country_of_discovery'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <SectionHeader title="Personnel & Social" icon={Users} />
        <ChartCard title="Emotional Tone Distribution" icon={Activity}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie
                  data={toneStats}
                  cx="50%" cy="50%"
                  innerRadius={60} outerRadius={85}
                  paddingAngle={5} dataKey="value"
                  onClick={(e) => toggleFilter('emotional_tone', e.name)}
                  className="cursor-pointer"
                  stroke="none"
                >
                  {toneStats.map((entry, index) => (
                    <Cell 
                      key={`cell-tone-${index}`} 
                      fill={COLORS[(index + 4) % COLORS.length]} 
                      fillOpacity={activeFilters['emotional_tone'] && activeFilters['emotional_tone'] !== entry.name ? 0.35 : 1}
                    />
                  ))}
                </Pie>
                <Tooltip 
                  content={<CustomPieTooltip total={toneStats.reduce((a, b) => a + b.value, 0)} />} 
                  isAnimationActive={false} 
                />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 px-4">
            {toneStats.slice(0, 6).map((entry, index) => {
              const total = toneStats.reduce((a, b) => a + b.value, 0);
              const percent = ((entry.value / total) * 100).toFixed(1);
              return (
                <button 
                  key={`legend-tone-${index}`} 
                  onClick={() => toggleFilter('emotional_tone', entry.name)}
                  className={`flex items-center justify-between gap-2 p-1.5 rounded hover:bg-white/5 transition-all ${activeFilters['emotional_tone'] && activeFilters['emotional_tone'] !== entry.name ? 'opacity-30' : 'opacity-100'}`}
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[(index + 4) % COLORS.length] }} />
                    <span className="text-[9px] font-mono text-foundation-muted uppercase truncate">
                      {entry.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-white/60 font-bold">{percent}%</span>
                </button>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard title="Top Tags Frequency" icon={FileText} minHeight={getDynamicHeight(tagStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={tagStats} 
              layout="vertical"
              margin={{ left: 10, right: 40, top: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 5']} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={100}
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 18 ? payload.value.substring(0, 15) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill="#888" fontSize={9} className="font-mono">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#ec4899" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#ec4899', strokeWidth: 1 }} barSize={16} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Prolific Authors" icon={FileText} minHeight={getDynamicHeight(authorStats.length, 35)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart data={authorStats} layout="vertical" onClick={(e) => e && e.activeLabel && toggleFilter('original_scp_article_author', String(e.activeLabel))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={100} 
                tick={{ fill: activeFilters['original_scp_article_author'] ? '#ff00ff' : '#888' }} 
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ff00ff" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ff00ff', strokeWidth: 1 }}
                className="cursor-pointer"
                stroke="none"
              >
                {authorStats.map((entry, index) => (
                  <Cell 
                    key={`cell-auth-${index}`} 
                    fill="#ff00ff"
                    fillOpacity={activeFilters['original_scp_article_author'] && activeFilters['original_scp_article_author'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Highest Rated Entities" icon={Shield}>
          <div className="space-y-3">
            {topRated.map((scp, idx) => (
              <div key={scp.id} className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/10">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-foundation-accent">#{idx + 1}</span>
                  <div>
                    <p className="text-[10px] font-bold text-white uppercase">{scp.scp_designation}</p>
                    <p className="text-[8px] text-foundation-muted uppercase truncate max-w-[120px]">{scp.code_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-emerald-500">{scp.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="Lowest Rated Entities" icon={Skull}>
          <div className="space-y-3">
            {bottomRated.map((scp, idx) => (
              <div key={scp.id} className="flex items-center justify-between p-2 bg-white/5 rounded border border-white/10">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-mono text-red-500">#{idx + 1}</span>
                  <div>
                    <p className="text-[10px] font-bold text-white uppercase">{scp.scp_designation}</p>
                    <p className="text-[8px] text-foundation-muted uppercase truncate max-w-[120px]">{scp.code_name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-red-400">{scp.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard title="K-Class Scenario Risk" icon={AlertTriangle}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie 
                  data={kClassStats} 
                  cx="50%" cy="50%" 
                  innerRadius={60} outerRadius={85} 
                  paddingAngle={5} dataKey="value"
                >
                  {kClassStats.map((entry, index) => (
                    <Cell key={`cell-kclass-${index}`} fill={COLORS[(index + 5) % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} isAnimationActive={false} />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 px-4">
            {kClassStats.slice(0, 6).map((entry, index) => (
              <div key={`legend-kclass-${index}`} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[(index + 5) % COLORS.length] }} />
                <div className="flex flex-col items-start min-w-0">
                  <span className="text-[9px] font-mono text-foundation-muted uppercase truncate w-full">{entry.name}</span>
                  <span className="text-[10px] font-mono text-white">{((entry.value / kClassStats.reduce((acc, curr) => acc + curr.value, 0)) * 100).toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>

        <SectionHeader title="Personnel & MTF Operations" icon={UserCheck} />
        <ChartCard title="Top Involved Doctors" icon={Users} minHeight={getDynamicHeight(doctorWorkload.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={doctorWorkload} 
              layout="vertical"
              margin={{ left: 10, right: 30, top: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={130} 
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill="#888" fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#60a5fa" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#60a5fa', strokeWidth: 1 }} barSize={16} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Involved Researchers" icon={Users} minHeight={getDynamicHeight(researcherWorkload.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={researcherWorkload} 
              layout="vertical"
              margin={{ left: 10, right: 30, top: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={130} 
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill="#888" fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#34d399" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#34d399', strokeWidth: 1 }} barSize={16} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Field Agent Activity" icon={Users} minHeight={getDynamicHeight(agentWorkload.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={agentWorkload} 
              layout="vertical"
              margin={{ left: 10, right: 30, top: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={130} 
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 22 ? payload.value.substring(0, 19) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill="#888" fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#fbbf24" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#fbbf24', strokeWidth: 1 }} barSize={16} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="MTF Deployment Frequency" icon={Shield} className="lg:col-span-3" minHeight={getDynamicHeight(mtfWorkload.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={mtfWorkload}
              layout="vertical"
              margin={{ top: 10, right: 40, left: 10, bottom: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={150} 
                tick={(props) => {
                  const { x, y, payload } = props;
                  const label = payload.value.length > 28 ? payload.value.substring(0, 25) + '...' : payload.value;
                  return (
                    <text x={x} y={y} dy={3} textAnchor="end" fill="#888" fontSize={9} className="font-mono uppercase">
                      {label}
                    </text>
                  );
                }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#ef4444" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#ef4444', strokeWidth: 1 }} barSize={16} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <SectionHeader title="Advanced Anomaly Profiling" icon={Activity} />
        
        <ChartCard title="Anomaly Origin Analysis" icon={Database}>
          <div className="h-[280px] w-full">
            <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
              <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <Pie 
                  data={originStats} 
                  cx="50%" cy="50%" 
                  innerRadius={60} outerRadius={85} 
                  paddingAngle={5} dataKey="value"
                  stroke="none"
                >
                  {originStats.map((entry, index) => (
                    <Cell key={`cell-origin-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  content={<CustomPieTooltip total={originStats.reduce((a, b) => a + b.value, 0)} />} 
                  isAnimationActive={false} 
                />
              </PieChart>
            </SafeResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 px-4">
            {originStats.slice(0, 6).map((entry, index) => {
              const total = originStats.reduce((a, b) => a + b.value, 0);
              const percent = ((entry.value / total) * 100).toFixed(1);
              return (
                <div key={`legend-origin-${index}`} className="flex items-center justify-between gap-2 p-1.5">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-[9px] font-mono text-foundation-muted uppercase truncate">
                      {entry.name}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-white/60 font-bold">{percent}%</span>
                </div>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard title="Interaction Type Profile" icon={Zap} minHeight={getDynamicHeight(interactionStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart 
              data={interactionStats} 
              layout="vertical" 
              onClick={(e) => e && e.activeLabel && toggleFilter('interaction_type', String(e.activeLabel))}
              margin={{ left: 10, right: 30, top: 5, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide domain={[0, 'dataMax + 1']} />
              <YAxis 
                dataKey="name" 
                type="category" 
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false} 
                width={100} 
                tick={{ fill: activeFilters['interaction_type'] ? '#ff00ff' : '#888' }} 
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar 
                dataKey="value" 
                fill="#ff00ff" 
                radius={[0, 4, 4, 0]} 
                activeBar={{ stroke: '#ff00ff', strokeWidth: 1 }}
                className="cursor-pointer"
                barSize={16}
                stroke="none"
              >
                {interactionStats.map((entry, index) => (
                  <Cell 
                    key={`cell-int-${index}`} 
                    fill="#ff00ff"
                    fillOpacity={activeFilters['interaction_type'] && activeFilters['interaction_type'] !== entry.name ? 0.35 : 1}
                    stroke="none"
                  />
                ))}
              </Bar>
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Affected Natural Laws" icon={Activity} minHeight={getDynamicHeight(naturalLawStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart data={naturalLawStats} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={true} vertical={false} />
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" stroke="#404040" fontSize={9} tickLine={false} axisLine={false} width={100} tick={{ fill: '#888' }} />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#00e5ff" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#00e5ff', strokeWidth: 1 }} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Spread Mechanisms" icon={LinkIcon} minHeight={getDynamicHeight(spreadStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart data={spreadStats} layout="vertical" margin={{ left: 100, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={false} />
              <XAxis type="number" stroke="#404040" fontSize={9} tickLine={false} axisLine={false} tick={{ fill: '#888' }} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={90}
                tick={{ fill: '#888' }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#ff00ff" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#ff00ff', strokeWidth: 1 }} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title="Termination Attempts by Class" icon={Skull} className="lg:col-span-2" minHeight={getDynamicHeight(terminationStats.length, 30)}>
          <SafeResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={50}>
            <BarChart data={terminationStats} layout="vertical" margin={{ left: 100, right: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" horizontal={false} />
              <XAxis type="number" stroke="#404040" fontSize={9} tickLine={false} axisLine={false} tick={{ fill: '#888' }} />
              <YAxis 
                dataKey="name" 
                type="category"
                stroke="#404040" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                width={90}
                tick={{ fill: '#888' }}
              />
              <Tooltip content={<CustomBarTooltip />} cursor={false} isAnimationActive={false} />
              <Bar dataKey="value" fill="#ff4400" radius={[0, 4, 4, 0]} activeBar={{ stroke: '#ff4400', strokeWidth: 1 }} stroke="none" />
            </BarChart>
          </SafeResponsiveContainer>
        </ChartCard>

        <ChartCard title={`Relevant SCP Files (${filteredData.length})`} icon={FileText} className="lg:col-span-3">
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredData.length === 0 ? (
              <div className="py-10 text-center">
                <Search className="w-8 h-8 text-foundation-muted mx-auto opacity-20 mb-2" />
                <p className="text-foundation-muted font-mono uppercase text-[10px]">No records match current analytics filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredData.slice(0, 100).map((scp) => (
                  <motion.div 
                    key={scp.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => {
                      navigate(`/scp/${scp.scp_designation}`);
                    }}
                    className="group p-3 bg-white/5 border border-white/10 rounded hover:border-foundation-accent/50 hover:bg-foundation-accent/5 transition-all cursor-pointer flex flex-col gap-1"
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-bold text-foundation-accent uppercase tracking-tighter">{scp.scp_designation}</span>
                      <div className="flex gap-1">
                        <span className={`text-[8px] px-1 py-0.5 rounded font-mono uppercase ${
                          scp.object_containment_class?.toLowerCase().includes('keter') ? 'bg-red-500/20 text-red-400' :
                          scp.object_containment_class?.toLowerCase().includes('euclid') ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {normalizeValue(scp.object_containment_class, 'object_containment_class')}
                        </span>
                      </div>
                    </div>
                    <span className="text-[9px] text-white/80 uppercase font-mono truncate">{scp.code_name || 'CLASSIFIED'}</span>
                    <div className="flex items-center justify-between mt-1 pt-1 border-t border-white/5">
                      <span className="text-[8px] text-foundation-muted uppercase font-mono truncate max-w-[100px]">
                        {normalizeValue(scp.containment_facility, 'containment_facility')}
                      </span>
                      <ExternalLink className="w-2.5 h-2.5 text-foundation-muted group-hover:text-foundation-accent transition-colors" />
                    </div>
                  </motion.div>
                ))}
                {filteredData.length > 100 && (
                  <div className="col-span-full py-4 text-center border-t border-white/5 mt-2">
                    <p className="text-foundation-muted font-mono uppercase text-[9px]">Showing first 100 of {filteredData.length} records. Refine filters for more precision.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </ChartCard>
      </div>
      )}

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-panel p-8"
      >
        <h3 className="text-[10px] font-mono text-foundation-accent uppercase tracking-widest mb-8 flex items-center gap-2">
          <Database className="w-4 h-4" /> System Health & Data Integrity
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="p-4 bg-white/5 rounded border border-white/10">
            <span className="block text-[9px] text-foundation-muted uppercase font-mono mb-1">Total Entities</span>
            <span className="text-3xl font-black terminal-text">{data.length}</span>
          </div>
          <div className="p-4 bg-white/5 rounded border border-white/10">
            <span className="block text-[9px] text-foundation-muted uppercase font-mono mb-1">Containment Rate</span>
            <span className="text-3xl font-black terminal-text">94.2%</span>
          </div>
          <div className="p-4 bg-white/5 rounded border border-white/10">
            <span className="block text-[9px] text-foundation-muted uppercase font-mono mb-1">Breach Alerts</span>
            <span className="text-3xl font-black text-red-500">02</span>
          </div>
          <div className="p-4 bg-white/5 rounded border border-white/10">
            <span className="block text-[9px] text-foundation-muted uppercase font-mono mb-1">Clearance Level</span>
            <span className="text-3xl font-black text-foundation-accent">04</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const DiscoveryProtocol = ({ data, onSelect, onClose }: { data: SCPEntry[], onSelect: (scp: SCPEntry) => void, onClose: () => void }) => {
  const [filters, setFilters] = useState({
    object_containment_class: '',
    risk_class: '',
    disruption_class: '',
  });

  const matchingScps = useMemo(() => {
    return data.filter(item => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const itemVal = item[key as keyof SCPEntry];
        return normalizeValue(itemVal as string, key as any).toLowerCase() === value.toLowerCase();
      });
    });
  }, [data, filters]);

  const handleInitiate = () => {
    if (matchingScps.length > 0) {
      const randomScp = matchingScps[Math.floor(Math.random() * matchingScps.length)];
      onSelect(randomScp);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-panel p-8 max-w-md w-full space-y-6 border-foundation-accent/50 shadow-2xl shadow-foundation-accent/10"
    >
      <div className="flex justify-between items-center border-b border-foundation-accent/20 pb-4">
        <h3 className="text-xl font-black terminal-text uppercase tracking-tighter flex items-center gap-2">
          <Zap className="w-5 h-5 text-foundation-accent" /> Discovery Protocol
        </h3>
        <button onClick={onClose} className="text-foundation-muted hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest leading-relaxed">
          Configure discovery parameters to locate anomalous entities within the secure directory.
        </p>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-[9px] font-mono text-foundation-muted uppercase">Object Class</label>
            <select 
              value={filters.object_containment_class}
              onChange={(e) => setFilters({...filters, object_containment_class: e.target.value})}
              className="w-full bg-black border border-foundation-border rounded px-3 py-2 text-xs font-mono focus:border-foundation-accent outline-none"
            >
              <option value="">Any Class</option>
              <option value="Safe">Safe</option>
              <option value="Euclid">Euclid</option>
              <option value="Keter">Keter</option>
              <option value="Thaumiel">Thaumiel</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[9px] font-mono text-foundation-muted uppercase">Risk Class</label>
            <select 
              value={filters.risk_class}
              onChange={(e) => setFilters({...filters, risk_class: e.target.value})}
              className="w-full bg-black border border-foundation-border rounded px-3 py-2 text-xs font-mono focus:border-foundation-accent outline-none"
            >
              <option value="">Any Risk</option>
              <option value="Notice">Notice</option>
              <option value="Caution">Caution</option>
              <option value="Warning">Warning</option>
              <option value="Danger">Danger</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="pt-4">
          <button 
            onClick={handleInitiate}
            disabled={matchingScps.length === 0}
            className="w-full py-3 bg-foundation-accent text-white text-xs font-black uppercase tracking-[0.2em] rounded-sm hover:bg-foundation-accent/80 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4" /> Initiate Discovery
          </button>
          <p className="text-[9px] font-mono text-center mt-3 text-foundation-muted uppercase">
            {matchingScps.length} entities matching current protocol
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App ---

const SCPDetailPage = ({ scpData, onBack }: { scpData: SCPEntry[], onBack?: () => void }) => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [scp, setScp] = useState<SCPEntry | null>(null);
  const [loading, setLoading] = useState(true);

  const handleBack = () => {
    if (onBack) onBack();
    navigate('/');
  };

  useEffect(() => {
    const found = scpData.find(s => s.scp_designation === id);
    if (found) {
      setScp(found);
      setLoading(false);
    } else if (id) {
      setLoading(true);
      scpService.getEntryByDesignation(id).then(data => {
        setScp(data);
        setLoading(false);
      }).catch(() => {
        setLoading(false);
      });
    }
  }, [id, scpData]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-20 gap-4">
      <div className="w-12 h-12 border-2 border-foundation-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-mono text-foundation-muted uppercase tracking-widest">Decrypting Record...</p>
    </div>
  );
  
  if (!scp) return (
    <div className="text-center p-20 space-y-4">
      <Skull className="w-12 h-12 text-red-500 mx-auto opacity-20" />
      <div className="text-foundation-muted font-mono uppercase tracking-widest">Record Not Found or Access Denied</div>
      <button 
        onClick={handleBack}
        className="inline-block text-xs text-foundation-accent hover:underline uppercase font-mono"
      >
        Return to Directory
      </button>
    </div>
  );

  return <SCPDetailView scp={scp} allScps={scpData} onBack={handleBack} />;
};

export default function App() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [scpData, setScpData] = useState<SCPEntry[]>([]);
  const [selectedScp, setSelectedScp] = useState<SCPEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClass, setFilterClass] = useState<string>('All');
  const [filterDisruption, setFilterDisruption] = useState<string>('All');
  const [filterRisk, setFilterRisk] = useState<string>('All');
  const [filterOntological, setFilterOntological] = useState<string>('All');
  const [filterAnomalyType, setFilterAnomalyType] = useState<string>('All');
  const [filterMorphology, setFilterMorphology] = useState<string>('All');
  const [filterTone, setFilterTone] = useState<string>('All');
  const [filterTag, setFilterTag] = useState<string>('All');
  const [filterSapience, setFilterSapience] = useState<string>('All');
  const [filterClearance, setFilterClearance] = useState<string>('All');
  const [filterDiscoveryMethod, setFilterDiscoveryMethod] = useState<string>('All');
  const [filterOriginType, setFilterOriginType] = useState<string>('All');
  const [filterFacilityType, setFilterFacilityType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterChallenges, setFilterChallenges] = useState<string>('All');
  const [filterNormalBehaviour, setFilterNormalBehaviour] = useState<string>('All');
  const [filterTriggeredBehaviour, setFilterTriggeredBehaviour] = useState<string>('All');
  const [filterDepartment, setFilterDepartment] = useState<string>('All');
  const [filterNaturalLaws, setFilterNaturalLaws] = useState<string>('All');
  const [filterInteractionType, setFilterInteractionType] = useState<string>('All');
  const [filterSpreadMechanism, setFilterSpreadMechanism] = useState<string>('All');
  const [filterKClass, setFilterKClass] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'designation' | 'rating'>('designation');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showDiscovery, setShowDiscovery] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAdmin && pathname === '/login') {
      navigate('/admin');
    }
    // Scroll main content to top on route change
    if (mainRef.current) {
      mainRef.current.scrollTo(0, 0);
    }
  }, [isAdmin, pathname, navigate]);

  useEffect(() => {
    checkUser();
    fetchData();
  }, []);

  const checkUser = async () => {
    if (!supabase) {
      setIsAdmin(false);
      return;
    }
    const { data: { session } } = await supabase.auth.getSession();
    setIsAdmin(!!session);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const data = await scpService.getAllEntries();
      setScpData(data);
    } catch (err: any) {
      console.error('Error fetching data:', err);
      alert('Database Error: Failed to synchronize with Foundation servers.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setIsAdmin(false);
    navigate('/');
  };

  const filteredData = useMemo(() => {
    return scpData.filter(scp => {
      const designation = scp.scp_designation || '';
      const codeName = scp.code_name || '';
      const matchesSearch = 
        designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        codeName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const checkMultiMatch = (val: string | undefined | null, filter: string, category: string) => {
        if (filter === 'All') return true;
        if (!val) return false;
        // Support both comma and semicolon as delimiters
        return val.split(/[;,]/).some(v => normalizeValue(v.trim(), category) === filter);
      };

      const matchesClass = checkMultiMatch(scp.object_containment_class, filterClass, 'object_containment_class');
      const matchesDisruption = checkMultiMatch(scp.disruption_class, filterDisruption, 'disruption_class');
      const matchesRisk = checkMultiMatch(scp.risk_class, filterRisk, 'risk_class');
      const matchesOntological = checkMultiMatch(scp.ontological_category, filterOntological, 'ontological_category');
      const matchesAnomalyType = checkMultiMatch(scp.anomaly_type, filterAnomalyType, 'anomaly_type');
      const matchesMorphology = checkMultiMatch(scp.morphology, filterMorphology, 'morphology');
      const matchesTone = checkMultiMatch(scp.emotional_tone, filterTone, 'emotional_tone');
      const matchesTag = filterTag === 'All' || (scp.tag_list?.toLowerCase().split(',').map(t => t.trim()).includes(filterTag.toLowerCase()));
      const matchesSapience = checkMultiMatch(scp.sapience_level, filterSapience, 'sapience_level');
      const matchesClearance = checkMultiMatch(scp.security_clearance_level, filterClearance, 'security_clearance_level');
      const matchesDiscoveryMethod = checkMultiMatch(scp.discovery_method, filterDiscoveryMethod, 'discovery_method');
      const matchesOriginType = checkMultiMatch(scp.origin_type, filterOriginType, 'origin_type');
      const matchesFacilityType = checkMultiMatch(scp.containment_facility_type, filterFacilityType, 'containment_facility_type');
      const matchesStatus = checkMultiMatch(scp.containment_status, filterStatus, 'containment_status');
      const matchesChallenges = checkMultiMatch(scp.challenges_to_containment_type, filterChallenges, 'challenges_to_containment_type');
      const matchesNormalBehaviour = checkMultiMatch(scp.normal_behaviour_type, filterNormalBehaviour, 'normal_behaviour_type');
      const matchesTriggeredBehaviour = checkMultiMatch(scp.triggered_behaviour_type, filterTriggeredBehaviour, 'triggered_behaviour_type');
      const matchesDepartment = checkMultiMatch(scp.respective_department, filterDepartment, 'respective_department');
      const matchesNaturalLaws = checkMultiMatch(scp.affected_natural_laws, filterNaturalLaws, 'affected_natural_laws');
      const matchesInteractionType = checkMultiMatch(scp.interaction_type, filterInteractionType, 'interaction_type');
      const matchesSpreadMechanism = checkMultiMatch(scp.spread_mechanism, filterSpreadMechanism, 'spread_mechanism');
      const matchesKClass = checkMultiMatch(scp.related_k_class_scenarios, filterKClass, 'related_k_class_scenarios');

      return matchesSearch && matchesClass && matchesDisruption && matchesRisk && matchesOntological && 
             matchesAnomalyType && matchesMorphology && matchesTone && matchesTag && matchesSapience && 
             matchesClearance && matchesDiscoveryMethod && matchesOriginType && matchesFacilityType && 
             matchesStatus && matchesChallenges && matchesNormalBehaviour && matchesTriggeredBehaviour && 
             matchesDepartment && matchesNaturalLaws && matchesInteractionType && matchesSpreadMechanism && 
             matchesKClass;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'rating') {
        const rA = parseInt(a.rating?.replace(/[^0-9-]/g, '') || '0');
        const rB = parseInt(b.rating?.replace(/[^0-9-]/g, '') || '0');
        comparison = rA - rB;
      } else {
        comparison = (a.scp_designation || '').localeCompare(b.scp_designation || '', undefined, { numeric: true });
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [
    scpData, searchQuery, filterClass, filterDisruption, filterRisk, 
    filterOntological, filterAnomalyType, filterMorphology, filterTone, 
    filterTag, filterSapience, filterClearance, filterDiscoveryMethod, 
    filterOriginType, filterFacilityType, filterStatus, filterChallenges, 
    filterNormalBehaviour, filterTriggeredBehaviour, filterDepartment, 
    filterNaturalLaws, filterInteractionType, filterSpreadMechanism, 
    filterKClass, sortBy, sortOrder
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setFilterClass('All');
    setFilterDisruption('All');
    setFilterRisk('All');
    setFilterOntological('All');
    setFilterAnomalyType('All');
    setFilterMorphology('All');
    setFilterTone('All');
    setFilterTag('All');
    setFilterSapience('All');
    setFilterClearance('All');
    setFilterDiscoveryMethod('All');
    setFilterOriginType('All');
    setFilterFacilityType('All');
    setFilterStatus('All');
    setFilterChallenges('All');
    setFilterNormalBehaviour('All');
    setFilterTriggeredBehaviour('All');
    setFilterDepartment('All');
    setFilterNaturalLaws('All');
    setFilterInteractionType('All');
    setFilterSpreadMechanism('All');
    setFilterKClass('All');
    setSortBy('designation');
    setSortOrder('asc');
  };

  const filterOptions = useMemo(() => {
    const getOptions = (key: keyof SCPEntry, category?: any) => {
      const values = new Set<string>();
      scpData.forEach(item => {
        const val = item[key] as string;
        if (val) {
          // Support both comma and semicolon as delimiters
          val.split(/[;,]/).forEach(v => {
            const normalized = normalizeValue(v.trim(), category);
            if (normalized && normalized !== 'Unknown') {
              values.add(normalized);
            }
          });
        }
      });
      return ['All', ...Array.from(values).sort()];
    };

    const allTags = new Set<string>();
    scpData.forEach(item => {
      if (item.tag_list) {
        item.tag_list.split(',').forEach(t => {
          const trimmed = t.trim();
          if (trimmed) allTags.add(trimmed);
        });
      }
    });

    return {
      objectClasses: getOptions('object_containment_class', 'object_containment_class'),
      disruptionClasses: getOptions('disruption_class', 'disruption_class'),
      riskClasses: getOptions('risk_class', 'risk_class'),
      ontologicalCategories: getOptions('ontological_category', 'ontological_category'),
      anomalyTypes: getOptions('anomaly_type', 'anomaly_type'),
      morphologies: getOptions('morphology', 'morphology'),
      tones: getOptions('emotional_tone', 'emotional_tone'),
      sapienceLevels: getOptions('sapience_level', 'sapience_level'),
      clearanceLevels: getOptions('security_clearance_level', 'security_clearance_level'),
      discoveryMethods: getOptions('discovery_method', 'discovery_method'),
      originTypes: getOptions('origin_type', 'origin_type'),
      facilityTypes: getOptions('containment_facility_type', 'containment_facility_type'),
      statuses: getOptions('containment_status', 'containment_status'),
      challenges: getOptions('challenges_to_containment_type', 'challenges_to_containment_type'),
      normalBehaviours: getOptions('normal_behaviour_type', 'normal_behaviour_type'),
      triggeredBehaviours: getOptions('triggered_behaviour_type', 'triggered_behaviour_type'),
      departments: getOptions('respective_department', 'respective_department'),
      naturalLaws: getOptions('affected_natural_laws', 'affected_natural_laws'),
      interactionTypes: getOptions('interaction_type', 'interaction_type'),
      spreadMechanisms: getOptions('spread_mechanism', 'spread_mechanism'),
      kClasses: getOptions('related_k_class_scenarios', 'related_k_class_scenarios'),
      tags: ['All', ...Array.from(allTags).sort()]
    };
  }, [scpData]);

  if (loading && scpData.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-foundation-bg">
        <Header isAdmin={isAdmin} onLogout={handleLogout} />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-2 border-foundation-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-mono text-foundation-muted uppercase tracking-widest">Decrypting Database...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-foundation-bg">
      <Helmet>
        <title>SCP Foundation Directory | Secure. Contain. Protect.</title>
        <meta name="description" content="The most comprehensive SCP Foundation directory. Explore thousands of anomalous entries, containment protocols, and network maps." />
      </Helmet>
      <Header isAdmin={isAdmin} onLogout={handleLogout} />
        
        {!supabase && (
          <div className="bg-red-500/20 border-b border-red-500/50 p-2 text-center">
            <p className="text-[10px] font-mono text-red-500 uppercase tracking-widest flex items-center justify-center gap-2">
              <AlertTriangle className="w-3 h-3" /> System Error: Supabase Credentials Missing. Database Offline.
            </p>
          </div>
        )}

        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Sidebar */}
          <aside className="w-full lg:w-72 border-r border-foundation-border p-6 space-y-8 bg-black/20">
            <nav className="space-y-2">
              <NavLink 
                to="/"
                className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded text-xs font-mono uppercase tracking-widest transition-all ${isActive ? 'bg-foundation-accent text-white shadow-lg shadow-foundation-accent/20' : 'text-foundation-muted hover:bg-white/5'}`}
              >
                <Database className="w-4 h-4" /> Secure Directory
              </NavLink>
              <NavLink 
                to="/analytics"
                className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded text-xs font-mono uppercase tracking-widest transition-all ${isActive ? 'bg-foundation-accent text-white shadow-lg shadow-foundation-accent/20' : 'text-foundation-muted hover:bg-white/5'}`}
              >
                <BarChart3 className="w-4 h-4" /> Data Analytics
              </NavLink>
              <button 
                onClick={() => setShowDiscovery(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded text-xs font-mono uppercase tracking-widest transition-all text-foundation-muted hover:bg-white/5 hover:text-foundation-accent border border-transparent hover:border-foundation-accent/30"
              >
                <Zap className="w-4 h-4" /> Discovery Protocol
              </button>
              {isAdmin && (
                <NavLink 
                  to="/admin"
                  className={({ isActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded text-xs font-mono uppercase tracking-widest transition-all ${isActive ? 'bg-foundation-accent text-white shadow-lg shadow-foundation-accent/20' : 'text-foundation-muted hover:bg-white/5'}`}
                >
                  <Terminal className="w-4 h-4" /> Admin Terminal
                </NavLink>
              )}
            </nav>

            <div className="h-px bg-foundation-border" />

            <Routes>
              <Route path="/" element={
                <div className="space-y-6 overflow-y-auto max-h-[60vh] pr-2 custom-scrollbar">
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest">Search Database</label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foundation-muted" />
                      <input 
                        type="text" 
                        placeholder="DESIGNATION..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-white/5 border border-foundation-border rounded px-10 py-2 text-xs font-mono focus:outline-none focus:border-foundation-accent transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <CollapsibleFilter label="Classification" defaultOpen>
                      <FilterGroup 
                        label="Object Class" 
                        options={filterOptions.objectClasses} 
                        current={filterClass} 
                        onChange={setFilterClass} 
                      />
                      <FilterGroup 
                        label="Disruption Class" 
                        options={filterOptions.disruptionClasses} 
                        current={filterDisruption} 
                        onChange={setFilterDisruption} 
                      />
                      <FilterGroup 
                        label="Risk Class" 
                        options={filterOptions.riskClasses} 
                        current={filterRisk} 
                        onChange={setFilterRisk} 
                      />
                      <FilterGroup 
                        label="Security Clearance" 
                        options={filterOptions.clearanceLevels} 
                        current={filterClearance} 
                        onChange={setFilterClearance} 
                      />
                      <FilterGroup 
                        label="Containment Status" 
                        options={filterOptions.statuses} 
                        current={filterStatus} 
                        onChange={setFilterStatus} 
                      />
                    </CollapsibleFilter>

                    <CollapsibleFilter label="Anomalous Properties" defaultOpen>
                      <FilterGroup 
                        label="Ontological Category" 
                        options={filterOptions.ontologicalCategories} 
                        current={filterOntological} 
                        onChange={setFilterOntological} 
                      />
                      <FilterGroup 
                        label="Anomaly Type" 
                        options={filterOptions.anomalyTypes} 
                        current={filterAnomalyType} 
                        onChange={setFilterAnomalyType} 
                      />
                      <FilterGroup 
                        label="Morphology" 
                        options={filterOptions.morphologies} 
                        current={filterMorphology} 
                        onChange={setFilterMorphology} 
                      />
                      <FilterGroup 
                        label="Sapience Level" 
                        options={filterOptions.sapienceLevels} 
                        current={filterSapience} 
                        onChange={setFilterSapience} 
                      />
                      <FilterGroup 
                        label="Interaction Type" 
                        options={filterOptions.interactionTypes} 
                        current={filterInteractionType} 
                        onChange={setFilterInteractionType} 
                      />
                      <FilterGroup 
                        label="Affected Natural Laws" 
                        options={filterOptions.naturalLaws} 
                        current={filterNaturalLaws} 
                        onChange={setFilterNaturalLaws} 
                      />
                      <FilterGroup 
                        label="K-Class Risk" 
                        options={filterOptions.kClasses} 
                        current={filterKClass} 
                        onChange={setFilterKClass} 
                      />
                    </CollapsibleFilter>

                    <CollapsibleFilter label="Containment & Operations">
                      <FilterGroup 
                        label="Facility Type" 
                        options={filterOptions.facilityTypes} 
                        current={filterFacilityType} 
                        onChange={setFilterFacilityType} 
                      />
                      <FilterGroup 
                        label="Respective Department" 
                        options={filterOptions.departments} 
                        current={filterDepartment} 
                        onChange={setFilterDepartment} 
                      />
                      <FilterGroup 
                        label="Containment Challenges" 
                        options={filterOptions.challenges} 
                        current={filterChallenges} 
                        onChange={setFilterChallenges} 
                      />
                      <FilterGroup 
                        label="Spread Mechanism" 
                        options={filterOptions.spreadMechanisms} 
                        current={filterSpreadMechanism} 
                        onChange={setFilterSpreadMechanism} 
                      />
                    </CollapsibleFilter>

                    <CollapsibleFilter label="Behavioral Analysis" defaultOpen>
                      <FilterGroup 
                        label="Normal Behaviour" 
                        options={filterOptions.normalBehaviours} 
                        current={filterNormalBehaviour} 
                        onChange={setFilterNormalBehaviour} 
                      />
                      <FilterGroup 
                        label="Triggered Behaviour" 
                        options={filterOptions.triggeredBehaviours} 
                        current={filterTriggeredBehaviour} 
                        onChange={setFilterTriggeredBehaviour} 
                      />
                      <FilterGroup 
                        label="Emotional Tone" 
                        options={filterOptions.tones} 
                        current={filterTone} 
                        onChange={setFilterTone} 
                      />
                    </CollapsibleFilter>

                    <CollapsibleFilter label="Discovery & Origin">
                      <FilterGroup 
                        label="Discovery Method" 
                        options={filterOptions.discoveryMethods} 
                        current={filterDiscoveryMethod} 
                        onChange={setFilterDiscoveryMethod} 
                      />
                      <FilterGroup 
                        label="Origin Type" 
                        options={filterOptions.originTypes} 
                        current={filterOriginType} 
                        onChange={setFilterOriginType} 
                      />
                      <FilterGroup 
                        label="Tags" 
                        options={filterOptions.tags} 
                        current={filterTag} 
                        onChange={setFilterTag} 
                      />
                    </CollapsibleFilter>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setFilterClass('All');
                      setFilterDisruption('All');
                      setFilterRisk('All');
                      setFilterOntological('All');
                      setFilterAnomalyType('All');
                      setFilterMorphology('All');
                      setFilterTone('All');
                      setFilterTag('All');
                      setFilterSapience('All');
                      setFilterClearance('All');
                      setFilterDiscoveryMethod('All');
                      setFilterOriginType('All');
                      setFilterFacilityType('All');
                      setFilterStatus('All');
                      setFilterChallenges('All');
                      setFilterNormalBehaviour('All');
                      setFilterTriggeredBehaviour('All');
                      setFilterDepartment('All');
                      setFilterNaturalLaws('All');
                      setFilterInteractionType('All');
                      setFilterSpreadMechanism('All');
                      setFilterKClass('All');
                      setSearchQuery('');
                      setSortBy('designation');
                    }}
                    className="w-full py-2 border border-white/10 rounded text-[10px] font-mono text-foundation-muted hover:text-white hover:bg-white/5 transition-all uppercase tracking-widest"
                  >
                    Reset All Filters
                  </button>
                </div>
              } />
              <Route path="*" element={null} />
            </Routes>

          <div className="pt-20">
            <div className="p-4 bg-foundation-accent/5 border border-foundation-accent/20 rounded-lg">
              <div className="flex items-center gap-2 text-foundation-accent mb-2">
                <AlertTriangle className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase">Breach Warning</span>
              </div>
              <p className="text-[10px] text-foundation-muted leading-relaxed font-mono">
                Unauthorized access to level 4 data is punishable by immediate termination. 
                Memetic kill agents are active on this terminal.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main ref={mainRef} className="flex-1 p-8 overflow-y-auto max-h-[calc(100vh-100px)]">
          <Routes>
            <Route path="/" element={
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h2 className="text-3xl font-black uppercase tracking-tighter terminal-text">Secure Directory</h2>
                    <p className="text-xs text-foundation-muted font-mono uppercase">Showing {filteredData.length} of {scpData.length} records</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        if (sortBy === 'designation') {
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        } else {
                          setSortBy('designation');
                          setSortOrder('asc');
                        }
                      }}
                      className={`px-3 py-1.5 rounded text-[10px] font-mono uppercase border transition-all flex items-center gap-2 ${sortBy === 'designation' ? 'bg-foundation-accent/20 border-foundation-accent text-foundation-accent' : 'bg-white/5 border-foundation-border text-foundation-muted'}`}
                    >
                      Sort by ID
                      {sortBy === 'designation' && (
                        sortOrder === 'asc' ? <ChevronRight className="w-3 h-3 rotate-90" /> : <ChevronRight className="w-3 h-3 -rotate-90" />
                      )}
                    </button>
                    <button 
                      onClick={() => {
                        if (sortBy === 'rating') {
                          setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        } else {
                          setSortBy('rating');
                          setSortOrder('desc');
                        }
                      }}
                      className={`px-3 py-1.5 rounded text-[10px] font-mono uppercase border transition-all flex items-center gap-2 ${sortBy === 'rating' ? 'bg-foundation-accent/20 border-foundation-accent text-foundation-accent' : 'bg-white/5 border-foundation-border text-foundation-muted'}`}
                    >
                      Sort by Rating
                      {sortBy === 'rating' && (
                        sortOrder === 'asc' ? <ChevronRight className="w-3 h-3 rotate-90" /> : <ChevronRight className="w-3 h-3 -rotate-90" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  <AnimatePresence>
                    {filteredData.map((scp) => (
                      <SCPCard 
                        key={scp.id} 
                        scp={scp} 
                        onClick={() => {}} 
                      />
                    ))}
                  </AnimatePresence>
                </div>

                {filteredData.length === 0 && (
                  <div className="py-20 text-center space-y-4">
                    <Search className="w-12 h-12 text-foundation-muted mx-auto opacity-20" />
                    <p className="text-foundation-muted font-mono uppercase text-sm">No records match your current search parameters.</p>
                  </div>
                )}
              </motion.div>
            } />
            
            <Route path="/scp/:id" element={<SCPDetailPage scpData={scpData} onBack={resetFilters} />} />
            <Route path="/analytics" element={<AnalyticsView data={scpData} onSelect={(scp) => setSelectedScp(scp)} />} />
            <Route path="/login" element={<AdminLogin onLogin={() => { setIsAdmin(true); fetchData(); navigate('/admin'); }} />} />
            <Route path="/admin" element={
              isAdmin ? (
                <AdminDashboard 
                  onPreview={(scp) => setSelectedScp(scp)}
                  onDataChange={fetchData}
                />
              ) : (
                <AdminLogin onLogin={() => { setIsAdmin(true); fetchData(); navigate('/admin'); }} />
              )
            } />
          </Routes>
        </main>
      </div>
      
      {/* Discovery Protocol Modal */}
      <AnimatePresence>
        {showDiscovery && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <DiscoveryProtocol 
              data={scpData} 
              onSelect={(scp) => {
                setShowDiscovery(false);
                navigate(`/scp/${scp.scp_designation}`);
              }} 
              onClose={() => setShowDiscovery(false)} 
            />
          </div>
        )}
      </AnimatePresence>

      {/* Global Preview Modal for Admin */}
      <AnimatePresence>
        {selectedScp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm overflow-y-auto p-8"
          >
            <div className="max-w-7xl mx-auto">
              <SCPDetailView 
              scp={selectedScp} 
              onBack={() => setSelectedScp(null)} 
              allScps={scpData}
              onScpSelect={(scp) => setSelectedScp(scp)}
            />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
