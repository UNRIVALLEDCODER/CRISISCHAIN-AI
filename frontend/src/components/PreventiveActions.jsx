import { motion } from 'framer-motion';
import { AlertCircle, CheckSquare, Download, LoaderCircle, ShieldCheck, Square } from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_ACTION_PLANS } from '../data/disasterModel';
import { createSituationReportPdf } from '../utils/situationReportPdf';

const PreventiveActions = ({
  threatAssessment,
  activeScenario,
  scenarioResult,
  scenarioAssessedAt,
  nationalAlerts = [],
  weatherData,
}) => {
  const [plans, setPlans] = useState(DEFAULT_ACTION_PLANS);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState(null);

  const toggleComplete = (id) => {
    setPlans((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const completedCount = plans.filter((p) => p.completed).length;
  const progressPercent = Math.round((completedCount / plans.length) * 100);

  const exportSituationReport = async () => {
    setExporting(true);
    setExportError(null);
    try {
      const generatedAt = new Date().toISOString();
      const reportRegion = activeScenario?.location || weatherData?.location || 'Region unavailable';
      const incidentName = activeScenario?.name || (weatherData ? 'Dashboard weather assessment' : 'Dashboard overview');
      const sourceLocation = weatherData?.location || 'Unavailable';
      const mixedData = Boolean(activeScenario && weatherData);
      const weatherFields = [
        ['Temperature', weatherData?.temperature_c, 'deg C'],
        ['Feels-like temperature', weatherData?.feels_like_c, 'deg C'],
        ['Relative humidity', weatherData?.humidity, '%'],
        ['Current precipitation', weatherData?.precipitation, 'mm'],
        ['Wind speed', weatherData?.windspeed_kph, 'km/h'],
        ['Wind direction', weatherData?.winddirection, 'degrees'],
        ['Weather code', weatherData?.weathercode, 'Open-Meteo code'],
      ];
      const weatherRows = weatherFields
        .filter(([, value]) => value !== null && value !== undefined)
        .map(([label, value, unit]) => [label, String(value), unit]);
      const scenarioAlert = scenarioResult && activeScenario
        ? `${scenarioResult.alert_level} | engine classification for the selected demonstration scenario`
        : null;
      const regionTerms = [activeScenario?.state, activeScenario?.district, activeScenario?.location, sourceLocation]
        .filter(Boolean)
        .flatMap((value) => value.toLowerCase().split(/[^a-z]+/).filter((term) => term.length > 3));
      const matchedAlerts = nationalAlerts.filter((alert) => {
        const alertRegion = alert.region.toLowerCase();
        return regionTerms.some((term) => alertRegion.includes(term));
      });
      const scenarioInputs = activeScenario
        ? Object.entries(activeScenario.inputs).map(([key, value]) => `${key.replaceAll('_', ' ')}: ${value}`).join('; ')
        : null;
      const riskScore = scenarioResult
        ? `${scenarioResult.threat_score}/100 (engine stress score; illustrative, not a calibrated probability)`
        : weatherData && threatAssessment
          ? `${threatAssessment.threatScore}/100 (existing local weather rules assessment)`
          : 'Unavailable';
      const riskCategory = scenarioResult?.alert_level || (threatAssessment ? `${threatAssessment.threatLevel} (weather rules assessment)` : 'Unavailable');
      const cascadeNodes = scenarioResult?.nodes?.map((node) => ({
        stage: `Stage ${node.stage}`,
        title: node.title,
        probability: node.probability,
        severity: node.severity,
        status: node.status,
        time: `${node.time_to_impact_hours} h`,
        description: node.description,
      })) || [];

      await createSituationReportPdf({
        generatedAt,
        region: reportRegion,
        incidentName,
        incidentId: activeScenario?.id || 'Not assigned',
        dataDesignation: mixedData
          ? `MIXED: simulated scenario plus Open-Meteo current-condition data for ${sourceLocation}; not all data refers to the scenario location`
          : activeScenario
            ? 'SIMULATED SCENARIO ONLY'
            : weatherData
              ? 'LIVE WEATHER API VALUES + local rules assessment'
              : 'DASHBOARD OVERVIEW; NO SELECTED INCIDENT OR WEATHER DATA',
        simulated: Boolean(activeScenario),
        primaryHazard: activeScenario?.primaryHazard || threatAssessment?.primaryHazard || 'Unavailable',
        assessedAt: scenarioAssessedAt || weatherData?.time || 'Assessment timestamp unavailable',
        currentStatus: scenarioResult?.alert_level || (threatAssessment ? `${threatAssessment.threatLevel} weather rules classification` : 'Unavailable'),
        riskScore,
        riskCategory,
        assessmentMethod: scenarioResult ? 'Existing FastAPI disaster engine; configured illustrative scenario inputs.' : weatherData ? 'Existing local calculateThreatAssessment rules applied to provider current-condition fields.' : 'No risk assessment is available.',
        contributingFactors: scenarioResult
          ? [`Scenario assumptions: ${scenarioInputs}`, scenarioResult.primary_trigger]
          : weatherData
            ? [`Provider current-condition precipitation: ${weatherData.precipitation ?? 'Unavailable'} mm`, `Provider current-condition wind: ${weatherData.windspeed_kph ?? 'Unavailable'} km/h`, `Provider current-condition temperature: ${weatherData.temperature_c ?? 'Unavailable'} deg C`]
            : ['No measured contributing factors are available.'],
        missingObservations: activeScenario
          ? `${activeScenario.limitations.join(' ')} Live weather location is ${sourceLocation}; it may differ from the simulated scenario location.`
          : 'No local gauges, radar provenance, tide or river level observations, asset-level exposure, or geotechnical sensor data are included. Forecast series are not shared with this report view.',
        assessmentExplanation: scenarioResult
          ? `The existing engine returned a stress score of ${scenarioResult.threat_score}/100 from the listed inputs. The engine output is illustrative and not a calibrated real-world probability.`
          : weatherData
            ? 'This is the existing local rules assessment based on available current-condition values. Its output is an application heuristic, not an official warning.'
            : 'A dashboard-level report was generated because no incident or weather data is currently selected.',
        intermediateHazards: activeScenario?.cascadeHazards?.slice(0, 1) || [],
        downstreamHazards: activeScenario?.cascadeHazards?.slice(1) || [],
        cascadeNodes,
        modelLimitations: activeScenario?.limitations?.join(' ') || 'No incident-specific backend cascade result is available for this dashboard-level assessment.',
        weatherLocation: sourceLocation,
        weatherType: weatherData ? 'Open-Meteo current API fields; provider current-condition data, not independently verified station readings' : 'Unavailable',
        weatherSource: weatherData?.source || 'Unavailable',
        weatherTimestamp: weatherData?.time || 'Unavailable',
        weatherRows,
        forecastInfo: 'Hourly forecast data is not present in the shared report state and was not fetched again for export.',
        scenarioAlert,
        matchedAlerts,
        liveAssessmentAlert: weatherData && threatAssessment ? `${threatAssessment.threatLevel}: ${threatAssessment.primaryHazard}` : null,
        infrastructureRows: scenarioResult?.critical_infrastructures?.map((item) => [item.name, item.type, item.risk_level, item.action]) || [],
        recommendations: scenarioResult?.recommendations || [],
        actionPlans: plans.map((item) => ({ ...item })),
        connectedSources: [
          ...(weatherData ? [`Open-Meteo current endpoint for ${sourceLocation}; provider timestamp ${weatherData.time || 'unavailable'}. Data age is not independently validated.`] : []),
          ...(scenarioResult ? ['Existing FastAPI disaster simulation engine response.'] : []),
          ...(matchedAlerts.length ? ['Application-configured national bulletin list; entries and displayed issue times are static and not independently verified.'] : []),
          'Existing preventive-action checklist and its current browser-session completion state.',
        ],
        simulatedSources: activeScenario
          ? [`Preset assumptions (${scenarioInputs})`, 'Engine-generated stress score, classifications, cascade node outputs, generic infrastructure categories, and recommendations.']
          : ['No selected scenario simulation.'],
        dataLimitations: [
          'No incident identifier is assigned by a backend incident-management service.',
          'Current weather values are provider API current-condition fields; station provenance and freshness are not independently verified.',
          'Forecast time series are unavailable in the shared report data.',
          ...(activeScenario ? activeScenario.limitations : []),
          ...(matchedAlerts.length ? ['Matching alert entries are preconfigured UI bulletins, not verified current government alerts.'] : []),
        ],
      });
    } catch (err) {
      console.error('Situation report PDF export failed:', err);
      setExportError('PDF generation failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-lg)' }}>
      {/* Top Banner */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          padding: '12px 18px',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.3)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.85rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} color="var(--color-accent-success)" />
          <span style={{ color: 'var(--text-secondary)' }}>
            <strong>Preventive Action Planner:</strong> Standard Operating Procedures (SOPs) based on NDMA operational disaster guidelines.
          </span>
        </div>
        <span
          style={{
            background: 'rgba(16, 185, 129, 0.2)',
            color: 'var(--color-accent-success)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: '700'
          }}
        >
          TACTICAL READINESS PROTOCOLS
        </span>
      </div>

      {activeScenario && scenarioResult && (
        <section className="glass-panel" aria-labelledby="scenario-actions-title" style={{ padding: '18px 22px', borderLeft: '4px solid var(--color-accent-tertiary)' }}>
          <div style={{ color: 'var(--color-accent-tertiary)', fontSize: '0.72rem', fontWeight: 800 }}>SIMULATED ENGINE RECOMMENDATIONS • NOT DISPATCHED ACTIONS</div>
          <h3 id="scenario-actions-title" style={{ fontSize: '1rem', margin: '6px 0', color: 'var(--text-primary)' }}>{activeScenario.name}</h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0 0 10px' }}>These recommendations came from the existing simulation engine for illustrative inputs.</p>
          <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-primary)', fontSize: '0.82rem', lineHeight: 1.6 }}>
            {scenarioResult.recommendations.map((recommendation, index) => <li key={`${activeScenario.id}-${index}`}>{recommendation}</li>)}
          </ul>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-dim)', margin: '10px 0 0' }}>Scenario limitation: {activeScenario.limitations.join(' ')}</p>
        </section>
      )}

      {/* Progress & Dispatch Status Header */}
      <div
        className="glass-panel"
        style={{
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}
      >
        <div style={{ flex: 1, minWidth: '280px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)' }}>
              SOP EXECUTION READINESS
            </span>
            <span style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--color-accent-success)' }}>
              {completedCount} of {plans.length} Dispatched ({progressPercent}%)
            </span>
          </div>

          <div style={{ height: '8px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden' }}>
            <motion.div
              style={{
                height: '100%',
                background: 'linear-gradient(90deg, var(--color-accent-primary), var(--color-accent-success))',
                width: `${progressPercent}%`
              }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={exportSituationReport}
          disabled={exporting}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 16px',
            borderRadius: 'var(--radius-sm)',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid var(--glass-border)',
            color: 'var(--text-primary)',
            fontSize: '0.85rem',
            fontWeight: '600',
            cursor: exporting ? 'wait' : 'pointer',
            opacity: exporting ? 0.7 : 1
          }}
        >
          {exporting ? <LoaderCircle size={16} className="spin" /> : <Download size={16} />}
          <span>{exporting ? 'Generating PDF…' : 'Export PDF Situation Report'}</span>
        </button>
      </div>

      {exportError && <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: 'var(--radius-sm)', color: 'var(--color-accent-danger)', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)', fontSize: '0.82rem' }}><AlertCircle size={16} />{exportError}</div>}

      {/* Checklist Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {plans.map((item) => (
          <div
            key={item.id}
            onClick={() => toggleComplete(item.id)}
            className="glass-panel"
            style={{
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '14px',
              cursor: 'pointer',
              borderLeft: item.completed ? '4px solid var(--color-accent-success)' : '4px solid var(--color-accent-warning)',
              opacity: item.completed ? 0.75 : 1,
              transition: 'all 0.2s ease'
            }}
          >
            {item.completed ? (
              <CheckSquare size={22} color="var(--color-accent-success)" style={{ flexShrink: 0, marginTop: '2px' }} />
            ) : (
              <Square size={22} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: '2px' }} />
            )}

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--color-accent-secondary)' }}>
                  {item.phase.toUpperCase()}
                </span>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: '700',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    background: item.priority === 'Critical' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                    color: item.priority === 'Critical' ? 'var(--color-accent-danger)' : 'var(--color-accent-warning)'
                  }}
                >
                  {item.priority} Priority
                </span>
              </div>

              <h4
                style={{
                  fontSize: '1rem',
                  fontWeight: '600',
                  margin: '6px 0 4px',
                  color: item.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                  textDecoration: item.completed ? 'line-through' : 'none'
                }}
              >
                {item.title}
              </h4>

              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0 0 6px' }}>
                {item.action}
              </p>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                Responsible Authority: <strong>{item.authority}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PreventiveActions;
