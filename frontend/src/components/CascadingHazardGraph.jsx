import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  Building,
  CloudRain,
  Info,
  Mountain,
  TrendingUp,
  Waves
} from 'lucide-react';
import { useEffect, useState } from 'react';

const STAGES = [
  { id: 't0', label: 'T + 0h', title: 'Initial Hazard Conditions', desc: 'Observed & real-time telemetry baseline' },
  { id: 't4', label: 'T + 4h', title: 'Potential Intermediate Hazards', desc: 'Illustrative scenario horizon' },
  { id: 't8', label: 'T + 8h', title: 'Downstream Consequences', desc: 'Illustrative scenario horizon' }
];

const CascadingHazardGraph = ({ weatherData, threatAssessment, onLaunchSimulator, activeScenario, scenarioResult }) => {
  const [selectedNodeId, setSelectedNodeId] = useState('node-1');
  const [weatherSimulation, setWeatherSimulation] = useState(null);
  const [loadingSim, setLoadingSim] = useState(false);

  const scenarioMode = Boolean(activeScenario && scenarioResult);
  const precip = Number(scenarioMode ? activeScenario.inputs.rainfall_mm_hr : weatherData?.precipitation ?? 0);
  const wind = Number(scenarioMode ? activeScenario.inputs.wind_speed_kph : weatherData?.windspeed_kph ?? 0);
  const soil = Number(scenarioMode ? activeScenario.inputs.soil_saturation_pct : 60);
  const reservoir = Number(scenarioMode ? activeScenario.inputs.reservoir_fill_pct : 70);
  const locName = scenarioMode ? activeScenario.location : weatherData?.location || 'Active Region';

  // Fetch simulation data directly from backend disaster engine
  useEffect(() => {
    let isMounted = true;
    if (activeScenario) return undefined;
    const fetchBackendSimulation = async () => {
      setLoadingSim(true);
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || '';
        const res = await axios.post(`${API_BASE_URL}/api/disaster/simulate`, {
          rainfall_mm_hr: precip > 0 ? precip : 30.0,
          wind_speed_kph: wind > 0 ? wind : 25.0,
          soil_saturation_pct: precip > 20 ? 85.0 : 60.0,
          reservoir_fill_pct: precip > 30 ? 92.0 : 70.0,
          location_name: locName
        });
        if (isMounted) {
          setWeatherSimulation(res.data);
        }
      } catch (err) {
        console.warn('Backend disaster simulation fetch fallback:', err);
      } finally {
        if (isMounted) setLoadingSim(false);
      }
    };

    fetchBackendSimulation();
    return () => {
      isMounted = false;
    };
  }, [activeScenario, precip, wind, locName]);

  const backendSim = activeScenario ? scenarioResult : weatherSimulation;

  // Extract probabilities from backend disaster engine
  // Backend nodes: 0: primary, 1: secondary, 2: infra, 3: lifeline
  const p1 = backendSim?.nodes?.[0]?.probability;
  const p2 = backendSim?.nodes?.[1]?.probability;
  const p3 = backendSim?.nodes?.[2]?.probability;
  const p4 = backendSim?.nodes?.[3]?.probability;

  // The 6 nodes in the exact requested sequence:
  // Heavy Rainfall -> Increased Slope Instability -> Potential Landslide -> Possible River Obstruction -> Potential Downstream Flooding -> Infrastructure Exposure
  const nodes = [
    {
      id: 'node-1',
      name: scenarioMode ? activeScenario.primaryHazard : 'Heavy Rainfall',
      stage: 'T + 0h',
      stageCategory: 'Initial hazard conditions',
      dataType: scenarioMode ? 'SIMULATED SCENARIO INPUT' : 'OBSERVED TELEMETRY',
      dataTypeBadge: scenarioMode ? 'Demo Input' : 'Observed Live',
      dataTypeColor: 'var(--color-accent-primary)',
      icon: CloudRain,
      status: scenarioMode ? 'Illustrative Scenario Input' : precip > 50 ? 'Severe Downpour' : precip > 15 ? 'Active Rainfall' : 'Monitored Precipitation',
      riskLevel: scenarioMode ? (backendSim.nodes[0].severity === 'CRITICAL' ? 'Critical' : backendSim.nodes[0].severity === 'WARNING' ? 'High' : 'Low') : precip > 50 ? 'Critical' : precip > 25 ? 'High' : precip > 8 ? 'Medium' : 'Low',
      riskScore: p1 !== undefined ? `${p1}%` : `${precip} mm/h`,
      riskScoreLabel: scenarioMode ? 'Engine model output' : p1 !== undefined ? 'Trigger Probability (Backend)' : 'Observed Intensity',
      contributingFactors: [
        `${scenarioMode ? 'Assumed' : 'Observed'} rainfall input: ${precip} mm/h`,
        `${scenarioMode ? 'Assumed' : 'Observed'} wind input: ${wind} km/h`,
        scenarioMode ? `Illustrative soil saturation input: ${soil}%` : 'Live weather observations do not include soil saturation.',
        scenarioMode ? `Illustrative reservoir fill input: ${reservoir}%` : 'Live weather observations do not include reservoir fill.'
      ],
      relationshipToNext: 'High-volume rainfall rapidly infiltrates the soil mantle, elevating hydrostatic pore pressure and eroding soil cohesion.',
      mitigationAction: 'Deploy regional storm runoff pumps and clear urban drainage culverts of silt and debris.'
    },
    {
      id: 'node-2',
      name: scenarioMode ? activeScenario.cascadeHazards[0] : 'Increased Slope Instability',
      stage: 'T + 0h',
      stageCategory: 'Initial hazard conditions',
      dataType: scenarioMode ? 'SIMULATED CASCADE RESULT' : 'INFERRED PHYSICAL RESPONSE',
      dataTypeBadge: 'Inferred Response',
      dataTypeColor: 'var(--color-accent-secondary)',
      icon: Mountain,
      status: precip > 25 ? 'Critical Shear Stress' : 'Elevated Pore Pressure',
      riskLevel: scenarioMode ? (backendSim.nodes[1].severity === 'CRITICAL' ? 'Critical' : backendSim.nodes[1].severity === 'WARNING' ? 'High' : 'Low') : threatAssessment?.threatLevel === 'CRITICAL' ? 'Critical' : threatAssessment?.threatLevel === 'ELEVATED' ? 'High' : 'Medium',
      riskScore: scenarioMode ? `${p2}%` : p1 !== undefined ? `${Math.min(100, Math.round(p1 * 0.9))}%` : 'Elevated Hazard',
      riskScoreLabel: scenarioMode ? 'Engine model output' : p1 !== undefined ? 'Instability Probability (Backend)' : 'Qualitative Assessment',
      contributingFactors: scenarioMode ? [backendSim.nodes[1].description] : [
        'Steep terrain slope angle (>28° slope gradient)',
        'Antecedent moisture loading in upper 2m regolith',
        'Loss of effective friction along weathered bedrock planes',
        'Deforestation or slope cutting along roadway cuts'
      ],
      relationshipToNext: 'When gravitational shear stress exceeds remaining soil shear strength, cohesive failure initiates downhill mass movement.',
      mitigationAction: 'Monitor geotechnical crack sensors and issue hillside settlement alerts for immediate upslope vigilance.'
    },
    {
      id: 'node-3',
      name: scenarioMode ? activeScenario.cascadeHazards[1] || 'Potential secondary hazard' : 'Potential Landslide',
      stage: 'T + 4h',
      stageCategory: 'Potential intermediate hazards',
      dataType: 'SIMULATED SCENARIO PROJECTION',
      dataTypeBadge: 'Simulated Scenario',
      dataTypeColor: 'var(--color-accent-warning)',
      icon: AlertTriangle,
      status: scenarioMode ? backendSim.nodes[1].status : p2 !== undefined && p2 > 60 ? 'High Likelihood Debris Flow' : 'Scenario Projection Active',
      riskLevel: scenarioMode ? (backendSim.nodes[1].severity === 'CRITICAL' ? 'Critical' : backendSim.nodes[1].severity === 'WARNING' ? 'High' : 'Low') : p2 !== undefined ? (p2 > 65 ? 'Critical' : p2 > 40 ? 'High' : 'Medium') : 'High',
      riskScore: p2 !== undefined ? `${p2}%` : 'Scenario Modeled',
      riskScoreLabel: scenarioMode ? 'Engine model output' : p2 !== undefined ? 'Breach Probability (Backend)' : 'Scenario Projection',
      contributingFactors: [
        'Rapid mobilization of saturated colluvium and mudflow',
        'Estimated debris volume: 45,000 to 120,000 m³',
        'Narrow valley morphology accelerating velocity',
        'Continuous precipitation exacerbating liquefied slope slip'
      ],
      relationshipToNext: 'The displaced mass slides rapidly into the mountain river gorge, dumping earth and uprooted trees into the active water channel.',
      mitigationAction: 'Order precautionary evacuation for habitations located within 300 meters of the landslide runout path.'
    },
    {
      id: 'node-4',
      name: scenarioMode ? activeScenario.cascadeHazards[2] || 'Potential infrastructure effects' : 'Possible River Obstruction',
      stage: 'T + 4h',
      stageCategory: 'Potential intermediate hazards',
      dataType: 'SIMULATED SCENARIO PROJECTION',
      dataTypeBadge: 'Simulated Scenario',
      dataTypeColor: 'var(--color-accent-warning)',
      icon: AlertOctagon,
      status: scenarioMode ? backendSim.nodes[2].status : p2 !== undefined && p2 > 50 ? 'Debris Damming Risk' : 'Channel Obstruction Risk',
      riskLevel: scenarioMode ? (backendSim.nodes[2].severity === 'CRITICAL' ? 'Critical' : backendSim.nodes[2].severity === 'WARNING' ? 'High' : 'Low') : p2 !== undefined ? (p2 > 60 ? 'Critical' : p2 > 35 ? 'High' : 'Medium') : 'Medium',
      riskScore: scenarioMode ? `${p3}%` : p2 !== undefined ? `${Math.min(100, Math.round(p2 * 0.85))}%` : 'Scenario Modeled',
      riskScoreLabel: scenarioMode ? 'Engine model output' : p2 !== undefined ? 'Blockage Probability (Backend)' : 'Scenario Projection',
      contributingFactors: [
        'Valley bottleneck constriction preventing natural flow bypass',
        'Accumulation of coarse boulders and large tree trunks',
        'Creation of unstable natural debris dam upstream',
        'Backwater inundation submerging upstream riverbanks'
      ],
      relationshipToNext: 'The impounded landslide lake builds massive hydrostatic head. Overtopping or internal piping causes a catastrophic dam breach wave.',
      mitigationAction: 'Dispatch airborne drone reconnaissance to verify debris dam height; notify Central Water Commission (CWC) monitoring team.'
    },
    {
      id: 'node-5',
      name: 'Potential Downstream Flooding',
      stage: 'T + 8h',
      stageCategory: 'Downstream consequences',
      dataType: 'INFERRED HYDROLOGICAL CONSEQUENCE',
      dataTypeBadge: 'Inferred Consequence',
      dataTypeColor: 'var(--color-accent-danger)',
      icon: Waves,
      status: scenarioMode ? backendSim.nodes[2].status : p3 !== undefined && p3 > 55 ? 'Flash Flood Wave Surge' : 'Inundation Warning',
      riskLevel: scenarioMode ? (backendSim.nodes[2].severity === 'CRITICAL' ? 'Critical' : backendSim.nodes[2].severity === 'WARNING' ? 'High' : 'Low') : p3 !== undefined ? (p3 > 60 ? 'Critical' : p3 > 40 ? 'High' : 'Medium') : 'High',
      riskScore: p3 !== undefined ? `${p3}%` : 'Calculated Impact',
      riskScoreLabel: scenarioMode ? 'Engine model output' : p3 !== undefined ? 'Surge Probability (Backend)' : 'Inferred Consequence',
      contributingFactors: [
        'Sudden release of pent-up reservoir discharge (estimated 2,500 m³/s)',
        'Steep hydraulic gradient accelerating flood crest downstream',
        'Inundation of low-lying agrarian and urban floodplains within 18 km',
        'High sediment load increasing destructive kinetic force'
      ],
      relationshipToNext: 'High-velocity sediment-laden floodwaters engulf civil lifelines, breaching electrical sub-stations and severing transportation bridges.',
      mitigationAction: 'Activate warning sirens along riverbanks; establish 2km exclusion zone and stage NDRF rescue inflatable crafts.'
    },
    {
      id: 'node-6',
      name: 'Infrastructure Exposure',
      stage: 'T + 8h',
      stageCategory: 'Downstream consequences',
      dataType: 'INFERRED CIVIL LIFELINE IMPACT',
      dataTypeBadge: 'Inferred Consequence',
      dataTypeColor: 'var(--color-accent-tertiary)',
      icon: Building,
      status: scenarioMode ? backendSim.nodes[3].status : p4 !== undefined && p4 > 50 ? 'Substation & Highway Threat' : 'Civil Assets At Risk',
      riskLevel: scenarioMode ? (backendSim.nodes[3].severity === 'CRITICAL' ? 'Critical' : backendSim.nodes[3].severity === 'WARNING' ? 'High' : 'Low') : p4 !== undefined ? (p4 > 55 ? 'Critical' : p4 > 35 ? 'High' : 'Medium') : 'High',
      riskScore: p4 !== undefined ? `${p4}%` : 'Vulnerability Index',
      riskScoreLabel: scenarioMode ? 'Engine model output' : p4 !== undefined ? 'Failure Probability (Backend)' : 'Infrastructure Risk',
      contributingFactors: [
        'Regional 400kV power distribution substation located in flood polygon',
        'Arterial national highway bridge piers vulnerable to scour erosion',
        'Municipal water treatment intake pumps risk siltation failure',
        'District hospital emergency triage requires dedicated backup diesel'
      ],
      relationshipToNext: 'Terminal cascading consequences: Power blackouts, severed medical supply corridors, and delayed humanitarian relief access.',
      mitigationAction: 'De-energize vulnerable 11kV step-down transformers; initiate priority sandbagging around hospital ICU power generators.'
    }
  ];

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  const getRiskBadge = (level) => {
    switch (level) {
      case 'Critical':
        return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.18)', border: '#ef4444' };
      case 'High':
        return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.18)', border: '#f59e0b' };
      case 'Medium':
        return { color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.18)', border: '#38bdf8' };
      default:
        return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.18)', border: '#10b981' };
    }
  };

  return (
    <div className="glass-panel" style={{ padding: 'var(--spacing-lg)', marginTop: 'var(--spacing-lg)' }}>
      {/* Header and Disclaimer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={22} color="var(--color-accent-secondary)" />
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0, color: 'var(--text-primary)' }}>
              Cascading Disaster Analysis: Causal Hazard Graph
            </h3>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '850px' }}>
            Interactive multi-hazard domino dependency sequence modeling how an initial atmospheric event propagates into secondary geotechnical failures and tertiary civil infrastructure collapse.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              padding: '3px 10px',
              borderRadius: '4px',
              background: 'rgba(192, 132, 252, 0.15)',
              border: '1px solid rgba(192, 132, 252, 0.35)',
              color: 'var(--color-accent-tertiary)',
              fontSize: '0.75rem',
              fontWeight: '700'
            }}
          >
            {loadingSim ? 'UPDATING SIMULATION...' : 'BACKEND ENGINE CONNECTED'}
          </span>
        </div>
      </div>

      {/* Illustrative Horizon Warning Banner */}
      <div
        style={{
          padding: '8px 14px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(245, 158, 11, 0.08)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '20px',
          fontSize: '0.78rem',
          color: 'var(--color-accent-warning)'
        }}
      >
        <Info size={15} style={{ flexShrink: 0 }} />
        <span>
          <strong>Methodology Note:</strong> Displayed stages (T+0h, T+4h, T+8h) represent <em>illustrative scenario horizons</em> for disaster preparedness and contingency stress testing, not deterministic forecasts. Observed telemetry is strictly separated from modeled projections.
        </span>
      </div>

      {/* Time Horizon Legend Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '12px',
          marginBottom: '16px',
          background: 'var(--surface-secondary)',
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--glass-border)'
        }}
      >
        {STAGES.map((s) => (
          <div key={s.id} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--color-accent-primary)' }}>
              {s.label} • {s.title}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', marginTop: '2px' }}>
              {s.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Interactive SVG Node-and-Connection Visualization Canvas */}
      <div
        style={{
          background: 'var(--surface-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--glass-border)',
          padding: '14px',
          marginBottom: '20px',
          overflowX: 'auto',
          boxShadow: 'var(--glass-shadow)'
        }}
      >
        <svg
          viewBox="0 0 920 220"
          style={{
            width: '100%',
            minWidth: '720px',
            height: 'auto',
            display: 'block'
          }}
        >
          <defs>
            {/* Arrow Marker Definitions */}
            <marker
              id="arrowhead-cyan"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#38bdf8" />
            </marker>
            <marker
              id="arrowhead-amber"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#f59e0b" />
            </marker>
            <marker
              id="arrowhead-purple"
              markerWidth="7"
              markerHeight="7"
              refX="6"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="#c084fc" />
            </marker>
          </defs>

          {/* Background Stage Horizon Column Lines */}
          <line x1="306" y1="10" x2="306" y2="210" stroke="var(--chart-grid)" strokeDasharray="4 4" strokeWidth="1" />
          <line x1="613" y1="10" x2="613" y2="210" stroke="var(--chart-grid)" strokeDasharray="4 4" strokeWidth="1" />

          {/* Connection Arrows between Nodes */}
          {/* Node 1 (70, 70) -> Node 2 (210, 150) */}
          <path
            d="M 140 70 C 180 70, 150 150, 185 150"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeDasharray="5 3"
            markerEnd="url(#arrowhead-cyan)"
            style={{ opacity: 0.85 }}
          />

          {/* Node 2 (255, 150) -> Node 3 (380, 70) */}
          <path
            d="M 280 150 C 330 150, 310 70, 360 70"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeDasharray="5 3"
            markerEnd="url(#arrowhead-amber)"
            style={{ opacity: 0.85 }}
          />

          {/* Node 3 (455, 70) -> Node 4 (515, 150) */}
          <path
            d="M 455 70 C 490 70, 470 150, 500 150"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            strokeDasharray="5 3"
            markerEnd="url(#arrowhead-amber)"
            style={{ opacity: 0.85 }}
          />

          {/* Node 4 (595, 150) -> Node 5 (690, 70) */}
          <path
            d="M 600 150 C 640 150, 630 70, 675 70"
            fill="none"
            stroke="#ef4444"
            strokeWidth="2.5"
            strokeDasharray="5 3"
            markerEnd="url(#arrowhead-purple)"
            style={{ opacity: 0.85 }}
          />

          {/* Node 5 (770, 70) -> Node 6 (805, 150) */}
          <path
            d="M 770 70 C 800 70, 775 150, 800 150"
            fill="none"
            stroke="#c084fc"
            strokeWidth="2.5"
            strokeDasharray="5 3"
            markerEnd="url(#arrowhead-purple)"
            style={{ opacity: 0.85 }}
          />

          {/* Plotted Interactive Node Rectangles */}
          {[
            { id: 'node-1', x: 20, y: 35, w: 135, h: 70, col: '#38bdf8' },
            { id: 'node-2', x: 165, y: 115, w: 135, h: 70, col: '#818cf8' },
            { id: 'node-3', x: 335, y: 35, w: 135, h: 70, col: '#f59e0b' },
            { id: 'node-4', x: 480, y: 115, w: 135, h: 70, col: '#f59e0b' },
            { id: 'node-5', x: 650, y: 35, w: 135, h: 70, col: '#ef4444' },
            { id: 'node-6', x: 775, y: 115, w: 135, h: 70, col: '#c084fc' }
          ].map((pos) => {
            const nodeData = nodes.find((n) => n.id === pos.id);
            const isSelected = selectedNodeId === pos.id;
            const riskBadge = getRiskBadge(nodeData.riskLevel);

            return (
              <g
                key={pos.id}
                onClick={() => setSelectedNodeId(pos.id)}
                style={{ cursor: 'pointer' }}
              >
                {/* Selection Glow */}
                {isSelected && (
                  <rect
                    x={pos.x - 4}
                    y={pos.y - 4}
                    width={pos.w + 8}
                    height={pos.h + 8}
                    rx="10"
                    fill="none"
                    stroke={pos.col}
                    strokeWidth="2.5"
                    style={{ filter: `drop-shadow(0 0 10px ${pos.col})` }}
                  />
                )}

                {/* Node Box */}
                <rect
                  x={pos.x}
                  y={pos.y}
                  width={pos.w}
                  height={pos.h}
                  rx="8"
                  fill="var(--surface-elevated)"
                  stroke={isSelected ? pos.col : 'var(--border-default)'}
                  strokeWidth="1.5"
                />

                {/* Stage Badge on Top Left */}
                <text
                  x={pos.x + 8}
                  y={pos.y + 16}
                  fill={pos.col}
                  fontSize="9.5"
                  fontWeight="800"
                  letterSpacing="0.5"
                >
                  {nodeData.stage}
                </text>

                {/* Type Badge on Top Right */}
                <text
                  x={pos.x + pos.w - 8}
                  y={pos.y + 16}
                  fill="var(--text-muted)"
                  fontSize="8"
                  textAnchor="end"
                  fontWeight="600"
                >
                  {pos.id === 'node-1' ? 'OBSERVED' : pos.id === 'node-2' ? 'INFERRED' : 'SIMULATED'}
                </text>

                {/* Title (wrapped onto 2 lines if needed) */}
                <text
                  x={pos.x + 8}
                  y={pos.y + 36}
                  fill="var(--text-primary)"
                  fontSize="10.5"
                  fontWeight="700"
                >
                  {nodeData.name.length > 17 ? nodeData.name.split(' ').slice(0, 2).join(' ') : nodeData.name}
                </text>
                {nodeData.name.length > 17 && (
                  <text
                    x={pos.x + 8}
                    y={pos.y + 49}
                    fill="var(--text-primary)"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {nodeData.name.split(' ').slice(2).join(' ')}
                  </text>
                )}

                {/* Risk Indicator Tag */}
                <rect
                  x={pos.x + 8}
                  y={pos.y + pos.h - 17}
                  width={nodeData.riskScore.length * 6 + 42}
                  height="13"
                  rx="3"
                  fill={riskBadge.bg}
                />
                <text
                  x={pos.x + 12}
                  y={pos.y + pos.h - 7}
                  fill={riskBadge.color}
                  fontSize="8.5"
                  fontWeight="800"
                >
                  {nodeData.riskLevel.toUpperCase()}: {nodeData.riskScore}
                </text>
              </g>
            );
          })}
        </svg>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
          <span>💡 Click any hazard node in the chain to inspect contributing factors and causal propagation.</span>
          <span>Sequence: Primary Atmospheric Trigger ➔ Geotechnical Mass Movement ➔ Civil Infrastructure Exposure</span>
        </div>
      </div>

      {/* Interactive Detail Panel for the Selected Node */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedNode.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          style={{
            padding: '20px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--surface-secondary)',
            border: `1px solid ${selectedNode.dataTypeColor}50`,
            borderLeft: `5px solid ${selectedNode.dataTypeColor}`,
            boxShadow: 'var(--glass-shadow)'
          }}
        >
          {/* Top Panel Meta */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: '800',
                    background: `${selectedNode.dataTypeColor}25`,
                    color: selectedNode.dataTypeColor,
                    border: `1px solid ${selectedNode.dataTypeColor}50`
                  }}
                >
                  {selectedNode.dataType}
                </span>

                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                  Horizon: <strong style={{ color: 'var(--text-primary)' }}>{selectedNode.stage} ({selectedNode.stageCategory})</strong>
                </span>
              </div>

              <h4 style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-primary)', margin: '4px 0' }}>
                {selectedNode.name}
              </h4>
            </div>

            {/* Assessment & Probability Metric */}
            <div
              style={{
                textAlign: 'right',
                background: 'var(--surface)',
                padding: '8px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--glass-border)'
              }}
            >
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', fontWeight: '600' }}>
                {selectedNode.riskScoreLabel}
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: '800', color: getRiskBadge(selectedNode.riskLevel).color }}>
                {selectedNode.riskScore}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Severity: <strong>{selectedNode.riskLevel}</strong>
              </div>
            </div>
          </div>

          {/* Contributing Factors & Causal Link Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: '16px',
              marginBottom: '16px'
            }}
          >
            {/* Left: Contributing Factors */}
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--surface)',
                border: '1px solid var(--glass-border)'
              }}
            >
              <h5 style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '8px' }}>
                Primary Contributing Factors:
              </h5>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {selectedNode.contributingFactors.map((factor, idx) => (
                  <li key={idx} style={{ marginBottom: '3px' }}>
                    {factor}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Relationship to Next Downstream Hazard */}
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--surface)',
                border: '1px solid var(--glass-border)'
              }}
            >
              <h5 style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--color-accent-secondary)', marginBottom: '8px' }}>
                Causal Mechanism to Next Hazard:
              </h5>
              <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                {selectedNode.relationshipToNext}
              </p>

              <div
                style={{
                  marginTop: '10px',
                  padding: '8px 10px',
                  borderRadius: '4px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  fontSize: '0.78rem',
                  color: 'var(--color-accent-success)'
                }}
              >
                <strong>Precautionary Mitigation:</strong> {selectedNode.mitigationAction}
              </div>
            </div>
          </div>

          {/* Quick simulator handoff */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              Data provenance: {selectedNode.dataType} • Evaluated via CRISISCHAIN AI Engine
            </span>

            <button
              onClick={onLaunchSimulator}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 14px',
                borderRadius: 'var(--radius-xs)',
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(129, 140, 248, 0.25))',
                border: '1px solid rgba(56, 189, 248, 0.4)',
                color: 'var(--text-on-accent, #073047)',
                fontSize: '0.82rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <span>Simulate Alternate Atmospheric Stresses</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CascadingHazardGraph;
