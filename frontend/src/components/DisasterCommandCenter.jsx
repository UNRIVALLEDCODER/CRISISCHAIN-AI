import { motion } from 'framer-motion';
import {
  Activity,
  Building,
  LoaderCircle,
  MapPin,
  ShieldAlert,
  Sparkles,
  Users,
  X
} from 'lucide-react';
import { CRITICAL_INFRASTRUCTURE } from '../data/disasterModel';
import CascadingHazardGraph from './CascadingHazardGraph';

const DisasterCommandCenter = ({
  weatherData,
  threatAssessment,
  onNavigate,
  onOpenLocation,
  demoScenarios = [],
  activeScenario,
  scenarioResult,
  scenarioLoading,
  scenarioError,
  onLaunchScenario,
  onClearScenario
}) => {
  const currentLoc = activeScenario?.location || weatherData?.location || 'New Delhi, Delhi, India';
  const precip = weatherData?.precipitation ?? 0;
  const wind = weatherData?.windspeed_kph ?? 0;
  const temp = weatherData?.temperature_c ?? 25;

  const score = threatAssessment?.threatScore || 35;
  const level = threatAssessment?.threatLevel || 'MODERATE';
  const levelColor = threatAssessment?.color || 'var(--color-accent-warning)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      <section className="glass-panel cc-scenario-panel" aria-labelledby="launch-scenario-title" style={{ padding: 'var(--spacing-lg)', border: '1px solid var(--border-default)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: '14px' }}>
          <div>
            <h2 id="launch-scenario-title" style={{ fontSize: '1.25rem', margin: 0, color: 'var(--text-primary)' }}>Launch Disaster Scenario</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '5px 0 0' }}>Demonstration only. These simulated scenarios are not current emergency reports.</p>
          </div>
          <span style={{ padding: '3px 8px', borderRadius: '4px', background: 'rgba(192, 132, 252, 0.15)', border: '1px solid rgba(192, 132, 252, 0.4)', color: 'var(--color-accent-tertiary)', fontSize: '0.72rem', fontWeight: 700 }}>DEMO SCENARIO</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
          {demoScenarios.map((scenario) => (
            <article className={`cc-scenario-card${activeScenario?.id === scenario.id ? ' is-selected' : ''}`} key={scenario.id} style={{ padding: '14px', borderRadius: 'var(--radius-sm)', background: activeScenario?.id === scenario.id ? 'rgba(56, 189, 248, 0.1)' : 'rgba(0, 0, 0, 0.22)', border: `1px solid ${activeScenario?.id === scenario.id ? 'rgba(56, 189, 248, 0.55)' : 'var(--glass-border)'}` }}>
              <div style={{ color: 'var(--color-accent-primary)', fontSize: '0.7rem', fontWeight: 800, marginBottom: '6px' }}>SIMULATED</div>
              <h3 style={{ fontSize: '0.95rem', margin: '0 0 6px', color: 'var(--text-primary)' }}>{scenario.name}</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0 0 4px' }}>Primary hazard: {scenario.primaryHazard}</p>
              <p style={{ fontSize: '0.76rem', color: 'var(--text-dim)', margin: '0 0 12px' }}>Potential cascade: {scenario.cascadeHazards.join(' and ')}.</p>
              <button type="button" onClick={() => onLaunchScenario(scenario)} disabled={scenarioLoading} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '7px', width: '100%', padding: '8px 12px', borderRadius: 'var(--radius-xs)', border: '1px solid rgba(56, 189, 248, 0.45)', background: 'rgba(56, 189, 248, 0.15)', color: 'var(--color-accent-primary)', fontSize: '0.8rem', fontWeight: 700, cursor: scenarioLoading ? 'wait' : 'pointer', opacity: scenarioLoading ? 0.65 : 1 }}>
                {scenarioLoading && activeScenario?.id === scenario.id ? <LoaderCircle size={14} className="spin" /> : null}
                {scenarioLoading && activeScenario?.id === scenario.id ? 'Running…' : 'Launch Scenario'}
              </button>
            </article>
          ))}
        </div>
        {scenarioError && <p role="alert" style={{ margin: '12px 0 0', padding: '10px 12px', color: 'var(--color-accent-danger)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem' }}>{scenarioError}</p>}
        {scenarioResult && activeScenario && (
          <div className="cc-scenario-result" aria-live="polite" style={{ marginTop: '14px', padding: '16px', border: '1px solid rgba(56, 189, 248, 0.3)', borderRadius: 'var(--radius-sm)', background: 'rgba(0, 0, 0, 0.24)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <span style={{ color: 'var(--color-accent-tertiary)', fontSize: '0.7rem', fontWeight: 800 }}>SIMULATED RESULT • NOT A LIVE EMERGENCY</span>
                <h3 style={{ fontSize: '1rem', margin: '5px 0', color: 'var(--text-primary)' }}>{activeScenario.name}</h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{activeScenario.primaryHazard} • {scenarioResult.alert_level} • Engine score: {scenarioResult.threat_score}/100</div>
              </div>
              <button type="button" onClick={onClearScenario} aria-label="Clear demo scenario" title="Clear demo scenario" style={{ display: 'inline-flex', padding: '6px', borderRadius: '4px', border: '1px solid var(--glass-border)', background: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={16} /></button>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '9px 0' }}>Inputs: {Object.entries(activeScenario.inputs).map(([key, value]) => `${key.replaceAll('_', ' ')} ${value}`).join(' • ')}. {activeScenario.assumptions}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', fontSize: '0.78rem' }}>
              <div><strong style={{ color: 'var(--text-primary)' }}>Potential cascade</strong><div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>{activeScenario.cascadeHazards.join(' • ')}</div></div>
              <div><strong style={{ color: 'var(--text-primary)' }}>Potentially exposed infrastructure</strong><div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>{scenarioResult.critical_infrastructures.map((item) => `${item.name} (${item.risk_level})`).join(' • ')}</div></div>
              <div><strong style={{ color: 'var(--text-primary)' }}>Preventive recommendations</strong><div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>{scenarioResult.recommendations.join(' • ')}</div></div>
              <div><strong style={{ color: 'var(--text-primary)' }}>Data sources</strong><div style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>{activeScenario.dataSources.join(' • ')}</div></div>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: '10px 0 0' }}>Limitations: {activeScenario.limitations.join(' ')}</p>
            {scenarioResult.alert_level.startsWith('CRITICAL') || scenarioResult.alert_level.startsWith('ELEVATED') ? <p style={{ fontSize: '0.75rem', color: 'var(--color-accent-warning)', margin: '8px 0 0' }}>The engine classification meets the existing elevated scenario-advisory threshold. It is not a public warning.</p> : <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: '8px 0 0' }}>No scenario alert was generated because the engine classification did not meet its existing elevated threshold.</p>}
          </div>
        )}
      </section>

      {/* Top Threat KPI Grid */}
      <div
        className="cc-kpi-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '16px'
        }}
      >
        {/* KPI 1: Threat Index */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel cc-kpi cc-kpi-risk"
          style={{
            padding: '20px',
            borderLeft: `4px solid ${levelColor}`,
            background: 'var(--surface-card)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
              COMPOSITE THREAT INDEX
            </span>
            <Activity size={18} color={levelColor} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '10px' }}>
            <span style={{ fontSize: '2.4rem', fontWeight: '800', color: levelColor }}>
              {score}
            </span>
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/ 100</span>
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Status: <strong style={{ color: levelColor }}>{level} THREAT</strong>
          </div>
        </motion.div>

        {/* KPI 2: Primary Hazard */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-panel cc-kpi"
          style={{ padding: '20px', borderLeft: '4px solid var(--color-accent-primary)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
              PRIMARY TRIGGER
            </span>
            <ShieldAlert size={18} color="var(--color-accent-primary)" />
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '10px' }}>
            {threatAssessment?.primaryHazard || 'Normal Atmospheric Conditions'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Current Met: {precip}mm rain, {wind} km/h wind
          </div>
        </motion.div>

        {/* KPI 3: Exposed Population */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-panel cc-kpi"
          style={{ padding: '20px', borderLeft: '4px solid var(--color-accent-secondary)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
              ESTIMATED EXPOSURE
            </span>
            <Users size={18} color="var(--color-accent-secondary)" />
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '10px' }}>
            {threatAssessment?.exposurePopulation?.split('(')[0] || '18,500'}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Across active district & buffer polygons
          </div>
        </motion.div>

        {/* KPI 4: Infrastructure Exposure */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-panel cc-kpi"
          style={{ padding: '20px', borderLeft: '4px solid var(--color-accent-tertiary)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
              ASSETS MONITORED
            </span>
            <Building size={18} color="var(--color-accent-tertiary)" />
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '10px' }}>
            {CRITICAL_INFRASTRUCTURE.length} Critical Nodes
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            2 Substation & Bridge Chokepoints Flagged
          </div>
        </motion.div>
      </div>

      {/* Main Dual Grid: Active Region Incident & Cascading Chain */}
      <div
        className="cc-subgrid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'var(--spacing-lg)'
        }}
      >
        {/* District Situational Assessment */}
        <div className="glass-panel" style={{ padding: 'var(--spacing-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={20} color="var(--color-accent-primary)" />
                <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>
                  {currentLoc}
                </h3>
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Active Incident Assessment Zone
              </p>
            </div>

            <button
              onClick={() => onNavigate('weather-intelligence')}
              style={{
                background: 'rgba(56, 189, 248, 0.15)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                color: 'var(--color-accent-primary)',
                padding: '6px 12px',
                borderRadius: 'var(--radius-xs)',
                fontSize: '0.8rem',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Change Location
            </button>
          </div>

          {/* Current atmospheric conditions summary */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              padding: '12px',
              background: 'rgba(0, 0, 0, 0.25)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '16px'
            }}
          >
            {activeScenario ? (
              <div style={{ gridColumn: '1 / -1' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-accent-tertiary)', fontWeight: 700 }}>DEMO SCENARIO INPUTS • NOT LIVE WEATHER</span>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '5px' }}>{activeScenario.inputs.rainfall_mm_hr} mm/h assumed rainfall • {activeScenario.inputs.wind_speed_kph} km/h assumed wind • {activeScenario.inputs.soil_saturation_pct}% assumed soil saturation • {activeScenario.inputs.reservoir_fill_pct}% assumed reservoir fill</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-dim)', marginTop: '5px' }}>Live observations remain for {weatherData?.location || 'the previously selected location'}.</div>
              </div>
            ) : (
              <>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Temperature</span><div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{temp}°C</div></div>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Precipitation</span><div style={{ fontSize: '1.2rem', fontWeight: '700', color: precip > 15 ? 'var(--color-accent-warning)' : 'inherit' }}>{precip} mm</div></div>
                <div><span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Wind Velocity</span><div style={{ fontSize: '1.2rem', fontWeight: '700' }}>{wind} km/h</div></div>
              </>
            )}
          </div>

          <div
            style={{
              marginTop: '16px',
              padding: '12px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--glass-border)',
              fontSize: '0.82rem'
            }}
          >
            <div style={{ color: 'var(--text-muted)', marginBottom: '4px' }}>{activeScenario ? 'Simulated Engine Assessment' : 'Active Weather Assessment'}</div>
            <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>
              {threatAssessment?.primaryHazard || 'Normal Atmospheric Conditions'}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '4px' }}>
              {activeScenario ? 'This engine result is a demonstration based on the assumptions above, not an observation or detected emergency.' : 'Live weather remains separate from the illustrative downstream Cascading Hazard Sequence below.'}
            </div>
          </div>
        </div>

        {/* Critical Infrastructure Exposure Matrix */}
        <div className="glass-panel" style={{ padding: 'var(--spacing-lg)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Building size={20} color="var(--color-accent-tertiary)" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>
                Critical Infrastructure Exposure
              </h3>
            </div>
            <span
              style={{
                fontSize: '0.75rem',
                color: 'var(--color-accent-tertiary)',
                background: 'rgba(192, 132, 252, 0.12)',
                padding: '2px 8px',
                borderRadius: '4px',
                border: '1px solid rgba(192, 132, 252, 0.3)'
              }}
            >
              {CRITICAL_INFRASTRUCTURE.length} ASSETS MONITORED
            </span>
          </div>

          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Proximity buffer exposure status for power grids, hydro spillways, transportation corridors, and hospitals.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {CRITICAL_INFRASTRUCTURE.map((infra) => (
              <div
                key={infra.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '7px 12px',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.8rem'
                }}
              >
                <div>
                  <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{infra.name}</div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>{infra.type}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      background: infra.status.includes('Risk') || infra.status.includes('Vulnerable')
                        ? 'rgba(245, 158, 11, 0.2)'
                        : 'rgba(16, 185, 129, 0.2)',
                      color: infra.status.includes('Risk') || infra.status.includes('Vulnerable')
                        ? 'var(--color-accent-warning)'
                        : 'var(--color-accent-success)'
                    }}
                  >
                    {infra.status}
                  </span>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '2px' }}>
                    Buffer: {infra.bufferCapacity}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Cascading Disaster Analysis Section */}
      <CascadingHazardGraph
        weatherData={weatherData}
        threatAssessment={threatAssessment}
        activeScenario={activeScenario}
        scenarioResult={scenarioResult}
        onLaunchSimulator={() => onNavigate('cascade-simulator')}
      />

      {/* Quick Access Action Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={18} color="var(--color-accent-tertiary)" />
          <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
            Tactical Disaster Response Actions
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onNavigate('intelligence-map')}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--glass-border)',
              color: 'var(--text-primary)',
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              fontWeight: '500',
              cursor: 'pointer'
            }}
          >
            🗺️ Geospatial Map
          </button>

          <button
            onClick={() => onNavigate('alert-center')}
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: 'var(--color-accent-danger)',
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🚨 Alert Center
          </button>

          <button
            onClick={() => onNavigate('preventive-actions')}
            style={{
              background: 'rgba(16, 185, 129, 0.15)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              color: 'var(--color-accent-success)',
              padding: '8px 14px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.85rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            🛡️ Preventive SOPs
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisasterCommandCenter;
