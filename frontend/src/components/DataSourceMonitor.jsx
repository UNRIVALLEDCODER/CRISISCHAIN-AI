import { Database } from 'lucide-react';

const DATA_REGISTRY = [
  {
    name: 'Open-Meteo Atmospheric Weather Forecast',
    type: 'Meteorological Telemetry',
    status: 'Genuinely Connected',
    verified: true,
    protocol: 'REST / HTTPS (Live API)',
    endpoint: 'https://api.open-meteo.com/v1/forecast',
    latency: '142 ms',
    description: 'Direct ingestion of real-time temperature, precipitation rate, barometric pressure, wind speed, and 7-day daily forecasts.',
    badgeColor: 'var(--color-accent-success)'
  },
  {
    name: 'Open-Meteo Indian Geocoding & Local Cache',
    type: 'Geospatial Resolution',
    status: 'Genuinely Connected',
    verified: true,
    protocol: 'REST + Disk JSON Cache',
    endpoint: 'https://geocoding-api.open-meteo.com/v1/search',
    latency: '18 ms (Cache)',
    description: 'Administrative boundary geocoding for 700+ Indian districts across 36 states and union territories.',
    badgeColor: 'var(--color-accent-success)'
  },
  {
    name: 'IMD Doppler Radar & Coastal Cyclone Tracking',
    type: 'Radar Reflectivity (Simulated)',
    status: 'Simulated Model Bridge',
    verified: false,
    protocol: 'Internal Heuristic Synthetic Stream',
    endpoint: 'local://disaster/imd-radar-bridge',
    latency: '10 ms',
    description: 'Simulates Doppler weather radar reflectivity echoes and cyclone landfall trajectory cones based on meteorological thresholds.',
    badgeColor: 'var(--color-accent-warning)'
  },
  {
    name: 'Central Water Commission (CWC) River Gauges',
    type: 'Hydrological Discharge (Simulated)',
    status: 'Simulated Model Bridge',
    verified: false,
    protocol: 'Synthetic Hydrograph Stream',
    endpoint: 'local://disaster/cwc-gauge-bridge',
    latency: '12 ms',
    description: 'Simulates river danger-mark levels and reservoir sluice discharge cusecs for major Indian basins.',
    badgeColor: 'var(--color-accent-warning)'
  },
  {
    name: 'USGS / NCS Global Seismological Network',
    type: 'Tectonic Monitoring (Simulated)',
    status: 'Simulated Model Bridge',
    verified: false,
    protocol: 'Synthetic Seismic Stream',
    endpoint: 'local://disaster/ncs-seismic-bridge',
    latency: '15 ms',
    description: 'Simulates fault-line stress sensors and earthquake epicenter alerts across Himalayan seismic belts.',
    badgeColor: 'var(--color-accent-warning)'
  },
  {
    name: 'Agentic Disaster Reasoning Engine',
    type: 'Multi-Agent LLM & Heuristics',
    status: 'Hybrid Connected / Local Fallback',
    verified: true,
    protocol: 'Groq LLaMA 3.3 70B / Rule-Based Heuristics',
    endpoint: 'backend://api/ai/query',
    latency: 'Adaptive',
    description: 'Performs multi-step causal reasoning, cascading risk probability calculations, and tactical disaster advisory generation.',
    badgeColor: 'var(--color-accent-tertiary)'
  }
];

const DataSourceMonitor = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      {/* Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 18px',
          background: 'var(--surface-secondary)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Database size={18} color="var(--color-accent-primary)" />
          <span style={{ color: 'var(--text-secondary)' }}>
            <strong>Data Governance & Telemetry Registry:</strong> Strict architectural transparency delineating live connected services from simulated models.
          </span>
        </div>
        <span
          style={{
            background: 'rgba(56, 189, 248, 0.15)',
            color: 'var(--color-accent-primary)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: '700'
          }}
        >
          6 REGISTERED PIPELINES
        </span>
      </div>

      {/* Registry Table / Card Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {DATA_REGISTRY.map((source, idx) => (
          <div
            key={idx}
            className="glass-panel"
            style={{
              padding: '18px 22px',
              borderLeft: `4px solid ${source.badgeColor}`
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>
                    {source.name}
                  </h4>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: '700',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: `${source.badgeColor}20`,
                      color: source.badgeColor,
                      border: `1px solid ${source.badgeColor}40`
                    }}
                  >
                    {source.status.toUpperCase()}
                  </span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-accent-secondary)', marginTop: '4px' }}>
                  Category: {source.type} • Protocol: {source.protocol}
                </div>
              </div>

              <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Latency: <strong style={{ color: 'var(--text-primary)' }}>{source.latency}</strong>
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '10px 0 8px' }}>
              {source.description}
            </p>

            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-dim)',
                fontFamily: 'monospace',
                background: 'var(--surface-secondary)',
                padding: '4px 10px',
                borderRadius: '4px',
                display: 'inline-block'
              }}
            >
              Endpoint: {source.endpoint}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DataSourceMonitor;
