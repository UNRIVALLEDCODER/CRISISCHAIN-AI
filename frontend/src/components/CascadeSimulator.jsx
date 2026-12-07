import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Clock,
  RotateCcw,
  Sliders
} from 'lucide-react';
import { useEffect, useState } from 'react';

const PRESETS = [
  {
    name: 'Routine Monsoon Day',
    rain: 15,
    wind: 22,
    soil: 45,
    reservoir: 60,
    desc: 'Seasonal rainfall within engineered municipal drainage capacity.'
  },
  {
    name: 'Severe Cloudburst (120mm/h)',
    rain: 120,
    wind: 55,
    soil: 95,
    reservoir: 98,
    desc: 'Catastrophic localized precipitation exceeding drainage throughput.'
  },
  {
    name: 'Very Severe Cyclonic Storm',
    rain: 85,
    wind: 165,
    soil: 85,
    reservoir: 88,
    desc: 'High wind shear with coastal surge and heavy inland downpours.'
  },
  {
    name: 'Himalayan Dam Breach Surge',
    rain: 95,
    wind: 40,
    soil: 90,
    reservoir: 105,
    desc: 'Over-capacity upstream reservoir triggering emergency sluice release.'
  }
];

const CascadeSimulator = ({ activeScenario, scenarioResult, scenarioLoading, scenarioError }) => {
  const [rain, setRain] = useState(25);
  const [wind, setWind] = useState(30);
  const [soil, setSoil] = useState(60);
  const [reservoir, setReservoir] = useState(70);

  const applyPreset = (preset) => {
    setRain(preset.rain);
    setWind(preset.wind);
    setSoil(preset.soil);
    setReservoir(preset.reservoir);
  };

  const resetDefaults = () => {
    setRain(25);
    setWind(30);
    setSoil(60);
    setReservoir(70);
  };

  const [backendData, setBackendData] = useState(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || '';
        const res = await axios.post(`${API_BASE_URL}/api/disaster/simulate`, {
          rainfall_mm_hr: rain,
          wind_speed_kph: wind,
          soil_saturation_pct: soil,
          reservoir_fill_pct: reservoir
        });
        setBackendData(res.data);
      } catch {
        // Fall back gracefully to local heuristic values
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [rain, wind, soil, reservoir]);

  // Agentic Heuristic Cascade Calculator (Local Fallback + Instant Reactivity)
  const hop1_prob = backendData?.nodes?.[0]?.probability ?? Math.min(100, Math.round(rain * 0.7 + soil * 0.3));
  const hop2_prob = backendData?.nodes?.[1]?.probability ?? Math.min(100, Math.round(hop1_prob * 0.6 + reservoir * 0.4));
  const hop3_prob = backendData?.nodes?.[2]?.probability ?? Math.min(100, Math.round(hop2_prob * 0.7 + wind * 0.3));
  const hop4_prob = backendData?.nodes?.[3]?.probability ?? Math.min(100, Math.round(hop3_prob * 0.85));

  const systemStressScore = backendData?.threat_score ?? Math.min(
    100,
    Math.round((hop1_prob + hop2_prob + hop3_prob + hop4_prob) / 4)
  );

  const timeToFirstBreach = backendData?.time_to_first_breach_hours ?? Math.max(
    0.5,
    (14 - (rain / 15 + reservoir / 20)).toFixed(1)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      {/* Simulation Banner Notice */}
      <div
        className="simulator-subgrid"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 18px',
          background: 'rgba(192, 132, 252, 0.08)',
          border: '1px solid rgba(192, 132, 252, 0.3)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sliders size={18} color="var(--color-accent-tertiary)" />
          <span style={{ color: 'var(--text-secondary)' }}>
            <strong>What-If Stress Simulation Engine:</strong> Alter atmospheric & hydrological variables to forecast nonlinear cascading failures across civil infrastructure.
          </span>
        </div>
        <span
          style={{
            background: 'rgba(192, 132, 252, 0.2)',
            color: 'var(--color-accent-tertiary)',
            border: '1px solid rgba(192, 132, 252, 0.4)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: '700'
          }}
        >
          SIMULATED PREDICTIVE MODEL
        </span>
      </div>

      {activeScenario && (
        <section className="glass-panel" aria-labelledby="shared-scenario-title" style={{ padding: '16px 20px', borderLeft: '4px solid var(--color-accent-tertiary)' }}>
          <div style={{ color: 'var(--color-accent-tertiary)', fontSize: '0.72rem', fontWeight: 800 }}>SHARED DEMO SCENARIO • SIMULATED, NOT LIVE</div>
          <h3 id="shared-scenario-title" style={{ fontSize: '1rem', margin: '6px 0', color: 'var(--text-primary)' }}>{activeScenario.name}</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 6px' }}>{activeScenario.primaryHazard} • {activeScenario.location}</p>
          <p style={{ fontSize: '0.76rem', color: 'var(--text-dim)', margin: 0 }}>Inputs: {Object.entries(activeScenario.inputs).map(([key, value]) => `${key.replaceAll('_', ' ')} ${value}`).join(' • ')}</p>
          {scenarioLoading && <p role="status" style={{ color: 'var(--color-accent-primary)', fontSize: '0.8rem', marginBottom: 0 }}>Running the existing disaster engine…</p>}
          {scenarioError && <p role="alert" style={{ color: 'var(--color-accent-danger)', fontSize: '0.8rem', marginBottom: 0 }}>{scenarioError}</p>}
          {scenarioResult && <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 0 }}>Shared engine result: {scenarioResult.alert_level} • stress score {scenarioResult.threat_score}/100. This summary reuses the Command Center result; these controls remain independent.</p>}
        </section>
      )}

      {/* Preset Buttons */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: '600' }}>
          SCENARIO PRESETS:
        </span>
        {PRESETS.map((p, idx) => (
          <button
            key={idx}
            onClick={() => applyPreset(p)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-xs)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-primary)',
              fontSize: '0.8rem',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            {p.name}
          </button>
        ))}
        <button
          onClick={resetDefaults}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '6px 12px',
            borderRadius: 'var(--radius-xs)',
            background: 'transparent',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-dim)',
            fontSize: '0.75rem',
            cursor: 'pointer'
          }}
        >
          <RotateCcw size={12} />
          <span>Reset</span>
        </button>
      </div>

      {/* Main Dual Grid: Sliders on Left, Cascading Domino Results on Right */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'var(--spacing-lg)'
        }}
      >
        {/* Left: Interactive Control Sliders */}
        <div className="glass-panel simulator-panel" style={{ padding: 'var(--spacing-lg)' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={20} color="var(--color-accent-primary)" />
            Atmospheric & Geotechnical Parameters
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Slider 1: Rainfall */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                  🌧️ Rainfall Intensity
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--color-accent-primary)' }}>
                  {rain} mm / hr
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="150"
                value={rain}
                onChange={(e) => setRain(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-accent-primary)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                <span>0 mm (Dry)</span>
                <span>50 mm (Heavy)</span>
                <span>150 mm (Cloudburst)</span>
              </div>
            </div>

            {/* Slider 2: Wind Speed */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                  💨 Wind Velocity Gusts
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--color-accent-secondary)' }}>
                  {wind} km / h
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="220"
                value={wind}
                onChange={(e) => setWind(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-accent-secondary)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                <span>10 km/h (Breeze)</span>
                <span>90 km/h (Gale)</span>
                <span>220 km/h (Super Cyclone)</span>
              </div>
            </div>

            {/* Slider 3: Soil Saturation */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                  💧 Soil Saturation Index
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: soil > 80 ? 'var(--color-accent-warning)' : 'var(--text-secondary)' }}>
                  {soil} %
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={soil}
                onChange={(e) => setSoil(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-accent-warning)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                <span>10% (Permeable)</span>
                <span>50% (Damp)</span>
                <span>100% (Waterlogged Mudflow)</span>
              </div>
            </div>

            {/* Slider 4: Reservoir Fill Level */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                  🌊 Upstream Reservoir Storage
                </span>
                <span style={{ fontSize: '0.9rem', fontWeight: '700', color: reservoir > 95 ? 'var(--color-accent-danger)' : 'var(--text-secondary)' }}>
                  {reservoir} %
                </span>
              </div>
              <input
                type="range"
                min="30"
                max="115"
                value={reservoir}
                onChange={(e) => setReservoir(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--color-accent-danger)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                <span>30% (Safe)</span>
                <span>85% (Warning)</span>
                <span>115% (Spillway Overtopping)</span>
              </div>
            </div>
          </div>

          {/* Aggregate Stress Bar */}
          <div
            style={{
              marginTop: '28px',
              padding: '16px',
              background: 'rgba(0, 0, 0, 0.3)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--glass-border)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>
                OVERALL CASCADING STRESS
              </span>
              <span
                style={{
                  fontSize: '1.1rem',
                  fontWeight: '800',
                  color: systemStressScore > 70 ? 'var(--color-accent-danger)' : systemStressScore > 40 ? 'var(--color-accent-warning)' : 'var(--color-accent-success)'
                }}
              >
                {systemStressScore}%
              </span>
            </div>
            <div style={{ height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
              <motion.div
                style={{
                  height: '100%',
                  background: systemStressScore > 70 ? 'var(--color-accent-danger)' : systemStressScore > 40 ? 'var(--color-accent-warning)' : 'var(--color-accent-success)',
                  width: `${systemStressScore}%`
                }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={13} />
              <span>Est. Time to First Critical Breach: <strong>{timeToFirstBreach} Hours</strong></span>
            </div>
          </div>
        </div>

        {/* Right: Simulated Domino Failure Progression */}
        <div className="glass-panel simulator-panel" style={{ padding: 'var(--spacing-lg)' }}>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '8px' }}>
            Simulated Cascading Chain Propagation
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
            Predicted timeline of secondary hazard evolution under simulated stresses:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Step 1 */}
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.3)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-accent-primary)', fontWeight: '700' }}>
                  STAGE 1: ATMOSPHERIC TRIGGER
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-accent-primary)' }}>
                  {hop1_prob}% Probability
                </span>
              </div>
              <div style={{ fontWeight: '600', fontSize: '0.92rem', marginTop: '4px' }}>
                Severe Surface Runoff & Storm Drain Surcharge
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Precipitation {rain} mm/h overwhelms natural gravity discharge.
              </div>
            </div>

            {/* Step 2 */}
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: hop2_prob > 50 ? 'rgba(245, 158, 11, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${hop2_prob > 50 ? 'rgba(245, 158, 11, 0.4)' : 'var(--glass-border)'}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-accent-warning)', fontWeight: '700' }}>
                  STAGE 2: HYDROLOGICAL / GEOTECHNICAL RESPONSE
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-accent-warning)' }}>
                  {hop2_prob}% Probability
                </span>
              </div>
              <div style={{ fontWeight: '600', fontSize: '0.92rem', marginTop: '4px' }}>
                {soil > 75 ? 'Landslide / Mudflow on Slopes + Riverine Swell' : 'Urban Flash Flood & Road Inundation'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Reservoir fill at {reservoir}% requires precautionary spillway discharge.
              </div>
            </div>

            {/* Step 3 */}
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: hop3_prob > 60 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${hop3_prob > 60 ? 'rgba(239, 68, 68, 0.4)' : 'var(--glass-border)'}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-accent-danger)', fontWeight: '700' }}>
                  STAGE 3: INFRASTRUCTURE BREACH
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-accent-danger)' }}>
                  {hop3_prob}% Probability
                </span>
              </div>
              <div style={{ fontWeight: '600', fontSize: '0.92rem', marginTop: '4px' }}>
                Substation Flood Threat & Arterial Highway Severance
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                High winds ({wind} km/h) compound overhead treefall and electrical transformer short-circuits.
              </div>
            </div>

            {/* Step 4 */}
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: hop4_prob > 65 ? 'rgba(192, 132, 252, 0.14)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${hop4_prob > 65 ? 'rgba(192, 132, 252, 0.4)' : 'var(--glass-border)'}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-accent-tertiary)', fontWeight: '700' }}>
                  STAGE 4: CIVIL LIFELINE CRISIS
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--color-accent-tertiary)' }}>
                  {hop4_prob}% Probability
                </span>
              </div>
              <div style={{ fontWeight: '600', fontSize: '0.92rem', marginTop: '4px' }}>
                Drinking Water Contamination & Hospital Emergency Grid Strain
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Direct impact on community shelters requiring urgent SOP execution.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CascadeSimulator;
