import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings2, Zap, Shield, AlertTriangle, Tag, Users, Activity, ChevronRight, Info } from 'lucide-react';
import { SCPEntry } from '../types';

interface SimilarityFactor {
  id: keyof SCPEntry;
  label: string;
  icon: React.ElementType;
  weight: number;
  active: boolean;
}

interface SimilarAnomaliesProps {
  currentScp: SCPEntry;
  allScps: SCPEntry[];
  onSelectScp: (scp: SCPEntry) => void;
}

const INITIAL_FACTORS: SimilarityFactor[] = [
  { id: 'object_containment_class', label: 'Containment Class', icon: Shield, weight: 1, active: true },
  { id: 'disruption_class', label: 'Disruption Class', icon: Zap, weight: 1, active: true },
  { id: 'risk_class', label: 'Risk Class', icon: AlertTriangle, weight: 1, active: true },
  { id: 'ontological_category', label: 'Ontology', icon: Info, weight: 0.8, active: true },
  { id: 'anomaly_type', label: 'Anomaly Type', icon: Zap, weight: 1.2, active: true },
  { id: 'interaction_type', label: 'Interaction', icon: Activity, weight: 0.8, active: true },
  { id: 'tag_list', label: 'Tags', icon: Tag, weight: 2, active: true },
  { id: 'sapience_level', label: 'Sapience', icon: Users, weight: 0.5, active: false },
];

export const SimilarAnomalies: React.FC<SimilarAnomaliesProps> = ({ currentScp, allScps, onSelectScp }) => {
  const [factors, setFactors] = useState<SimilarityFactor[]>(INITIAL_FACTORS);
  const [showSettings, setShowSettings] = useState(false);

  const toggleFactor = (id: keyof SCPEntry) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, active: !f.active } : f));
  };

  const updateWeight = (id: keyof SCPEntry, weight: number) => {
    setFactors(prev => prev.map(f => f.id === id ? { ...f, weight } : f));
  };

  const resetFactors = () => {
    setFactors(INITIAL_FACTORS);
  };

  const similarScps = useMemo(() => {
    const activeFactors = factors.filter(f => f.active);
    if (activeFactors.length === 0) return [];

    const scores = allScps
      .filter(scp => scp.id !== currentScp.id)
      .map(scp => {
        let totalScore = 0;
        let maxPossibleScore = 0;

        activeFactors.forEach(factor => {
          const val1 = currentScp[factor.id];
          const val2 = scp[factor.id];
          
          maxPossibleScore += factor.weight;

          if (!val1 || !val2) return;

          if (factor.id === 'tag_list') {
            const tags1 = (val1 as string).split(',').map(t => t.trim().toLowerCase());
            const tags2 = (val2 as string).split(',').map(t => t.trim().toLowerCase());
            const commonTags = tags1.filter(t => tags2.includes(t));
            const tagScore = tags1.length > 0 ? (commonTags.length / Math.max(tags1.length, tags2.length)) : 0;
            totalScore += tagScore * factor.weight;
          } else {
            if (String(val1).toLowerCase() === String(val2).toLowerCase()) {
              totalScore += factor.weight;
            }
          }
        });

        return {
          scp,
          score: maxPossibleScore > 0 ? (totalScore / maxPossibleScore) : 0
        };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    return scores;
  }, [currentScp, allScps, factors]);

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between border-b border-foundation-terminal/20 pb-2">
        <h4 className="text-xs font-mono text-foundation-terminal uppercase tracking-[0.2em] flex items-center gap-2">
          <Zap className="w-4 h-4" /> Cross-Reference Analysis
        </h4>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className={`p-1.5 rounded transition-colors ${showSettings ? 'bg-foundation-terminal text-black' : 'text-foundation-terminal hover:bg-foundation-terminal/10'}`}
          title="Similarity Settings"
        >
          <Settings2 className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-black/40 p-4 rounded border border-white/10 space-y-4 mb-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {factors.map(factor => (
                  <div key={factor.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={factor.active}
                          onChange={() => toggleFactor(factor.id)}
                          className="sr-only"
                        />
                        <div className={`w-3 h-3 border transition-colors ${factor.active ? 'bg-foundation-terminal border-foundation-terminal' : 'border-foundation-muted'}`} />
                        <span className={`text-[10px] font-mono uppercase tracking-wider transition-colors ${factor.active ? 'text-foundation-terminal' : 'text-foundation-muted'}`}>
                          {factor.label}
                        </span>
                      </label>
                      <span className="text-[8px] font-mono text-foundation-muted">W: {factor.weight.toFixed(1)}</span>
                    </div>
                    {factor.active && (
                      <input 
                        type="range" 
                        min="0.1" 
                        max="3" 
                        step="0.1" 
                        value={factor.weight}
                        onChange={(e) => updateWeight(factor.id, parseFloat(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-foundation-terminal"
                      />
                    )}
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-white/5 flex justify-between items-center">
                <p className="text-[8px] font-mono text-foundation-muted italic">
                  * Adjust weights to prioritize specific anomalous characteristics during cross-referencing.
                </p>
                <button 
                  onClick={resetFactors}
                  className="text-[8px] font-mono text-foundation-terminal hover:underline uppercase tracking-widest"
                >
                  Reset Defaults
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {similarScps.length > 0 ? (
          similarScps.map(({ scp, score }) => (
            <motion.button
              key={scp.id}
              initial={{ x: -10, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              onClick={() => onSelectScp(scp)}
              className="w-full group flex items-center gap-4 p-3 bg-black/20 border border-white/5 rounded hover:bg-foundation-terminal/5 hover:border-foundation-terminal/30 transition-all text-left"
            >
              <div className="relative w-12 h-12 flex-shrink-0 bg-black/40 border border-white/10 rounded overflow-hidden">
                {scp.scp_image_url ? (
                  <img src={scp.scp_image_url} alt={scp.scp_designation} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-foundation-muted">N/A</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              </div>
              
              <div className="flex-grow min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono text-foundation-terminal font-bold">{scp.scp_designation}</span>
                  <div className="flex items-center gap-1">
                    <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-foundation-terminal transition-all duration-1000" 
                        style={{ width: `${score * 100}%` }} 
                      />
                    </div>
                    <span className="text-[8px] font-mono text-foundation-muted">{(score * 100).toFixed(0)}%</span>
                  </div>
                </div>
                <h5 className="text-[9px] font-mono text-foundation-ink uppercase truncate tracking-wider">{scp.code_name}</h5>
                <div className="flex gap-2 mt-1">
                  <span className="text-[7px] font-mono px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-foundation-muted uppercase">
                    {scp.object_containment_class}
                  </span>
                  <span className="text-[7px] font-mono px-1.5 py-0.5 bg-white/5 border border-white/10 rounded text-foundation-muted uppercase">
                    {scp.anomaly_type}
                  </span>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-foundation-muted group-hover:text-foundation-terminal transition-colors" />
            </motion.button>
          ))
        ) : (
          <div className="p-8 border border-dashed border-white/10 rounded flex flex-col items-center justify-center text-center space-y-2">
            <Info className="w-6 h-6 text-foundation-muted opacity-20" />
            <p className="text-[10px] font-mono text-foundation-muted uppercase tracking-widest">No similar anomalies detected</p>
            <p className="text-[8px] font-mono text-foundation-muted/60 italic">Try adjusting similarity factors or weights</p>
          </div>
        )}
      </div>
    </section>
  );
};
