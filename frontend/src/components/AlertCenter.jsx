import { BellRing } from 'lucide-react';
import { useState } from 'react';

export const NATIONAL_ALERTS = [
  {
    id: 'alt-01',
    severity: 'red',
    title: 'RED ALERT: Extreme Debris Flow & Landslide Threat',
    region: 'Wayanad & Idukki Hill Tracts, Kerala',
    source: 'GSI / SDMA Emergency Bulletin',
    time: 'Issued 25 mins ago',
    description: 'Antecedent precipitation exceeds 180mm over 48 hours. Critical slope instability detected along vulnerable settlement corridors.',
    actionRequired: 'Immediate evacuation of habitations within 200m of designated slope fracture points. Activate temporary shelters.'
  },
  {
    id: 'alt-02',
    severity: 'orange',
    title: 'ORANGE ALERT: Coastal Cyclone Landfall Warning',
    region: 'Ganjam, Puri & Jagatsinghpur, Odisha Coast',
    source: 'IMD Coastal Radar Telemetry',
    time: 'Issued 1 hour ago',
    description: 'Deep depression intensifying into Severe Cyclonic Storm. Wind gusts up to 110 km/h and astronomical storm surge of 1.5m expected.',
    actionRequired: 'Total suspension of marine fishing operations. Coastal flood shelters opened with 3-day dry ration supplies.'
  },
  {
    id: 'alt-03',
    severity: 'yellow',
    title: 'YELLOW ALERT: Riverine Embankment Water Level Advisory',
    region: 'Kamrup & Dhubri Districts, Assam',
    source: 'Central Water Commission (CWC)',
    time: 'Issued 3 hours ago',
    description: 'Brahmaputra river flowing 0.45m above danger level at gauge station. Minor overbank flooding in low-lying crop fields.',
    actionRequired: 'Patrol river embankments twice daily. Move livestock and farm machinery to elevated flood platforms.'
  },
  {
    id: 'alt-04',
    severity: 'orange',
    title: 'ORANGE ALERT: Urban Inundation & High Tide Confluence',
    region: 'Mumbai Metropolitan Region, Maharashtra',
    source: 'MCGM / IMD Nowcast Bulletin',
    time: 'Issued 45 mins ago',
    description: 'Confluence of heavy rainfall (40mm/hr) with a 4.6m astronomical high tide at 14:30 hrs. Natural gravity drainage suspended.',
    actionRequired: 'Operate all 6 storm pumping stations at full throttle. Divert road transit away from known rail underpasses.'
  }
];

const AlertCenter = ({ weatherData, threatAssessment, activeScenario, scenarioResult }) => {
  const [filter, setFilter] = useState('all');

  const filteredAlerts = NATIONAL_ALERTS.filter((a) => {
    if (filter === 'all') return true;
    return a.severity === filter;
  });

  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'red':
        return { label: 'RED ALERT - TAKE ACTION', bg: 'rgba(239, 68, 68, 0.2)', border: '#ef4444', text: '#ef4444' };
      case 'orange':
        return { label: 'ORANGE ALERT - BE PREPARED', bg: 'rgba(245, 158, 11, 0.2)', border: '#f59e0b', text: '#f59e0b' };
      case 'yellow':
        return { label: 'YELLOW ALERT - WATCH & MONITOR', bg: 'rgba(56, 189, 248, 0.2)', border: '#38bdf8', text: '#38bdf8' };
      default:
        return { label: 'ADVISORY', bg: 'rgba(16, 185, 129, 0.2)', border: '#10b981', text: '#10b981' };
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      {/* Alert Center Top Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 18px',
          background: 'rgba(15, 23, 42, 0.7)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BellRing size={18} color="var(--color-accent-warning)" />
          <span style={{ color: 'var(--text-secondary)' }}>
            <strong>Disaster Alert Dispatch:</strong> National Disaster Management Authority (NDMA) color-coded multi-hazard bulletins with direct action directives.
          </span>
        </div>
        <span
          style={{
            background: 'rgba(239, 68, 68, 0.15)',
            color: 'var(--color-accent-danger)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: '700'
          }}
        >
          {NATIONAL_ALERTS.length} ACTIVE NATIONAL BULLETINS
        </span>
      </div>

      {activeScenario && scenarioResult && (scenarioResult.alert_level.startsWith('CRITICAL') || scenarioResult.alert_level.startsWith('ELEVATED')) && (
        <div className="glass-panel" style={{ padding: '18px 22px', borderLeft: `5px solid ${scenarioResult.alert_level.startsWith('CRITICAL') ? '#ef4444' : '#f59e0b'}`, background: 'rgba(192, 132, 252, 0.07)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--color-accent-tertiary)' }}>SIMULATED SCENARIO ADVISORY • NOT A PUBLIC WARNING</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Existing engine classification: {scenarioResult.alert_level}</span>
          </div>
          <h3 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', margin: '8px 0 4px' }}>{activeScenario.name}</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 8px' }}>Engine score {scenarioResult.threat_score}/100. This advisory is shown because the existing engine classified the scenario as elevated or critical.</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', margin: 0 }}><strong>Engine recommendations:</strong> {scenarioResult.recommendations.join(' ')}</p>
        </div>
      )}

      {/* Active District Warning Card (Genuinely Driven by Current Weather) */}
      {weatherData && (
        <div
          className="glass-panel"
          style={{
            padding: '18px 22px',
            borderLeft: `5px solid ${threatAssessment?.color || 'var(--color-accent-warning)'}`,
            background: 'var(--surface-card)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: '700',
                padding: '3px 8px',
                borderRadius: '4px',
                background: `${threatAssessment?.color}30`,
                color: threatAssessment?.color
              }}
            >
              CURRENT LOCATION BULLETIN: {threatAssessment?.threatLevel} ALERT
            </span>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Live Telemetry: {weatherData.location}
            </span>
          </div>

          <h3 style={{ fontSize: '1.2rem', fontWeight: '700', margin: '8px 0 4px', color: 'var(--text-primary)' }}>
            {threatAssessment?.primaryHazard}
          </h3>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 10px' }}>
            Atmospheric parameters: {weatherData.temperature_c}°C, {weatherData.humidity}% humidity, {weatherData.precipitation}mm precipitation, {weatherData.windspeed_kph} km/h wind velocity.
          </p>

          <div
            style={{
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--glass-border)',
              fontSize: '0.82rem',
              color: 'var(--text-primary)'
            }}
          >
            <strong>Prescribed Advisory:</strong> {threatAssessment?.threatLevel === 'CRITICAL'
              ? 'Move vulnerable populations out of flood-prone basements. Prepare emergency battery packs.'
              : threatAssessment?.threatLevel === 'ELEVATED'
                ? 'Monitor local storm drains and avoid unnecessary travel on arterial roads.'
                : 'Routine vigilance. Atmospheric indices are within manageable civil tolerance.'}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'all', label: 'All Alerts' },
          { id: 'red', label: 'Red Alerts (Take Action)' },
          { id: 'orange', label: 'Orange Alerts (Be Prepared)' },
          { id: 'yellow', label: 'Yellow Alerts (Watch)' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            style={{
              padding: '6px 14px',
              borderRadius: 'var(--radius-xs)',
              background: filter === tab.id ? 'var(--nav-active-background)' : 'var(--surface-secondary)',
              border: `1px solid ${filter === tab.id ? 'var(--color-accent-primary)' : 'var(--glass-border)'}`,
              color: filter === tab.id ? 'var(--nav-active-text)' : 'var(--text-secondary)',
              fontSize: '0.8rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Alert Feed Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {filteredAlerts.map((alert) => {
          const badge = getSeverityBadge(alert.severity);

          return (
            <div
              key={alert.id}
              className="glass-panel"
              style={{
                padding: '18px 22px',
                borderLeft: `4px solid ${badge.border}`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    background: badge.bg,
                    color: badge.text,
                    border: `1px solid ${badge.border}40`
                  }}
                >
                  {badge.label}
                </span>

                <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                  {alert.time} • Source: {alert.source}
                </div>
              </div>

              <h4 style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-primary)', margin: '10px 0 4px' }}>
                {alert.title}
              </h4>

              <div style={{ fontSize: '0.82rem', color: 'var(--color-accent-primary)', fontWeight: '600', marginBottom: '8px' }}>
                📍 {alert.region}
              </div>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 12px' }}>
                {alert.description}
              </p>

              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  fontSize: '0.82rem',
                  color: 'var(--text-primary)'
                }}
              >
                <strong style={{ color: 'var(--color-accent-danger)' }}>Direct Action:</strong> {alert.actionRequired}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertCenter;
