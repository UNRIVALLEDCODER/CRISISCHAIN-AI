import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import About from './components/About';
import AlertCenter, { NATIONAL_ALERTS } from './components/AlertCenter';
import CascadeSimulator from './components/CascadeSimulator';
import DataSourceMonitor from './components/DataSourceMonitor';
import DisasterCommandCenter from './components/DisasterCommandCenter';
import DisasterMap from './components/DisasterMap';
import Header from './components/Header';
import Navigation from './components/Navigation';
import PreventiveActions from './components/PreventiveActions';
import WeatherAmbientBackground from './components/WeatherAmbientBackground';
import WeatherIntelligence from './components/WeatherIntelligence';
import { calculateThreatAssessment, DEMO_SCENARIOS } from './data/disasterModel';

const ATMOSPHERE_MODES = new Set(['auto', 'sunny', 'rain', 'wind', 'off']);

const getSavedAtmosphereMode = () => {
  try {
    const savedMode = window.localStorage.getItem('crisischain-atmosphere');
    return ATMOSPHERE_MODES.has(savedMode) ? savedMode : 'auto';
  } catch {
    return 'auto';
  }
};

function App() {
  const [activeTab, setActiveTab] = useState('command-center');
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [atmosphereMode, setAtmosphereMode] = useState(getSavedAtmosphereMode);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({ lat: null, lon: null, state: 'Delhi', district: 'New Delhi' });
  const [activeScenario, setActiveScenario] = useState(null);
  const [scenarioResult, setScenarioResult] = useState(null);
  const [scenarioLoading, setScenarioLoading] = useState(false);
  const [scenarioError, setScenarioError] = useState(null);
  const [scenarioAssessedAt, setScenarioAssessedAt] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('crisischain-theme', theme);
    } catch {
      // Theme still applies for this session when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem('crisischain-atmosphere', atmosphereMode);
    } catch {
      // Atmosphere selection still applies for this session when storage is unavailable.
    }
  }, [atmosphereMode]);

  // Dynamic threat assessment based on real-time weather metrics
  const threatAssessment = useMemo(() => {
    return calculateThreatAssessment(weatherData);
  }, [weatherData]);

  const launchScenario = async (scenario) => {
    setScenarioLoading(true);
    setScenarioError(null);
    setActiveScenario(scenario);
    setScenarioResult(null);
    setScenarioAssessedAt(null);
    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || '';
      const response = await axios.post(`${API_BASE_URL}/api/disaster/simulate`, {
        ...scenario.inputs,
        scenario_type: scenario.scenarioType,
        location_name: scenario.location,
        latitude: scenario.latitude,
        longitude: scenario.longitude
      });
      setScenarioResult(response.data);
      setScenarioAssessedAt(new Date().toISOString());
    } catch (err) {
      setActiveScenario(null);
      setScenarioError(err.response?.data?.detail || 'Scenario simulation failed. The live weather view remains unchanged.');
    } finally {
      setScenarioLoading(false);
    }
  };

  const scenarioThreatAssessment = useMemo(() => {
    if (!scenarioResult) return null;
    const score = scenarioResult.threat_score;
    const threatLevel = scenarioResult.alert_level.split(' ')[0];
    const color = threatLevel === 'CRITICAL' ? 'var(--color-accent-danger)' : threatLevel === 'ELEVATED' ? 'var(--color-accent-warning)' : threatLevel === 'MODERATE' ? 'var(--color-accent-primary)' : 'var(--color-accent-success)';
    return {
      threatScore: score,
      threatLevel,
      color,
      primaryHazard: activeScenario?.primaryHazard || scenarioResult.primary_trigger,
      exposurePopulation: `${scenarioResult.est_exposure_population.toLocaleString()} (engine estimate)`,
      infrastructureRisk: scenarioResult.critical_infrastructures.map((item) => `${item.name}: ${item.risk_level}`).join('; '),
      cascadeTriggered: threatLevel === 'CRITICAL' || threatLevel === 'ELEVATED'
    };
  }, [activeScenario, scenarioResult]);

  const fetchWeather = async (state, district) => {
    setLoading(true);
    setError(null);
    setAiResponse('');
    try {
      const params = { state };
      if (district) params.district = district;

      const API_BASE_URL = import.meta.env.VITE_API_URL || '';
      console.log('CRISISCHAIN AI: Fetching live atmospheric telemetry for:', state, district);
      const response = await axios.get(`${API_BASE_URL}/api/weather/by-region`, { params });
      setWeatherData(response.data);
      setCurrentLocation({
        lat: response.data.latitude,
        lon: response.data.longitude,
        state,
        district
      });
    } catch (err) {
      console.error('Weather telemetry fetch error:', err);
      const errorMessage =
        err.response?.data?.detail ||
        'Failed to fetch atmospheric telemetry. Please check the district name and retry.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleAiQuery = async (query) => {
    setAiLoading(true);
    try {
      const payload = { query };
      if (currentLocation.lat && currentLocation.lon) {
        payload.lat = currentLocation.lat;
        payload.lon = currentLocation.lon;
      }
      if (weatherData?.location) {
        payload.location_name = weatherData.location;
      }

      const API_BASE_URL = import.meta.env.VITE_API_URL || '';
      const response = await axios.post(`${API_BASE_URL}/api/ai/query`, payload);
      setAiResponse(response.data.answer);
    } catch (err) {
      console.error('Disaster AI assistant error:', err);
      setAiResponse('CRISISCHAIN AI Assistant: Unable to process telemetry inquiry at this moment.');
    } finally {
      setAiLoading(false);
    }
  };

  // Initial load - default to New Delhi
  useEffect(() => {
    fetchWeather('Delhi', 'New Delhi');
  }, []);

  return (
    <>
      <WeatherAmbientBackground key={atmosphereMode} mode={atmosphereMode} theme={theme} />
      <div className="container">
        {/* Brand Header */}
        <Header
          activeTab={activeTab}
          theme={theme}
          onToggleTheme={() => setTheme((currentTheme) => currentTheme === 'dark' ? 'light' : 'dark')}
          atmosphereMode={atmosphereMode}
          onAtmosphereModeChange={setAtmosphereMode}
          weatherData={weatherData}
          threatAssessment={threatAssessment}
          onRefresh={() => fetchWeather(currentLocation.state, currentLocation.district)}
        />

        {/* Navigation Module Switcher */}
        <Navigation
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          alertCount={threatAssessment.threatLevel === 'CRITICAL' ? 3 : 2}
        />

        {/* Dynamic Module Content View */}
        <main style={{ minHeight: '600px' }}>
          {activeTab === 'command-center' && (
            <DisasterCommandCenter
              weatherData={weatherData}
              threatAssessment={scenarioThreatAssessment || threatAssessment}
              onNavigate={setActiveTab}
              onOpenLocation={(state, district) => fetchWeather(state, district)}
              demoScenarios={DEMO_SCENARIOS}
              activeScenario={activeScenario}
              scenarioResult={scenarioResult}
              scenarioLoading={scenarioLoading}
              scenarioError={scenarioError}
              onLaunchScenario={launchScenario}
              onClearScenario={() => { setActiveScenario(null); setScenarioResult(null); setScenarioError(null); }}
            />
          )}

          {activeTab === 'intelligence-map' && (
            <DisasterMap
              currentLocation={currentLocation}
              activeScenario={activeScenario}
              scenarioResult={scenarioResult}
              onSelectLocation={(state, district) => {
                fetchWeather(state, district);
                setActiveScenario(null);
                setScenarioResult(null);
                setActiveTab('command-center');
              }}
            />
          )}

          {activeTab === 'cascade-simulator' && (
            <CascadeSimulator
              activeScenario={activeScenario}
              scenarioResult={scenarioResult}
              scenarioLoading={scenarioLoading}
              scenarioError={scenarioError}
            />
          )}

          {activeTab === 'alert-center' && (
            <AlertCenter
              weatherData={weatherData}
              threatAssessment={threatAssessment}
              activeScenario={activeScenario}
              scenarioResult={scenarioResult}
            />
          )}

          {activeTab === 'weather-intelligence' && (
            <WeatherIntelligence
              weatherData={weatherData}
              loading={loading}
              error={error}
              fetchWeather={fetchWeather}
              aiResponse={aiResponse}
              aiLoading={aiLoading}
              handleAiQuery={handleAiQuery}
              currentLocation={currentLocation}
            />
          )}

          {activeTab === 'preventive-actions' && (
            <PreventiveActions
              threatAssessment={scenarioThreatAssessment || threatAssessment}
              activeScenario={activeScenario}
              scenarioResult={scenarioResult}
              scenarioAssessedAt={scenarioAssessedAt}
              nationalAlerts={NATIONAL_ALERTS}
              weatherData={weatherData}
            />
          )}

          {activeTab === 'data-sources' && (
            <DataSourceMonitor />
          )}

          {activeTab === 'about' && (
            <About onNavigate={setActiveTab} />
          )}
        </main>

        {/* Global Rebranded Footer */}
        <footer
          style={{
            marginTop: 'var(--spacing-2xl)',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            padding: '24px 0',
            borderTop: '1px solid var(--glass-border)'
          }}
        >
          <div style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '4px' }}>
            CRISISCHAIN AI • Disaster Intelligence & Cascading Failure Prediction
          </div>
          <p style={{ margin: '4px 0', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            Agentic AI-Based System for Predicting and Managing Cascading Natural Disasters
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '8px' }}>
            Open-Meteo Live Atmospheric Telemetry • NDMA-Aligned Tactical Action Protocols
          </p>
          <p style={{ fontSize: '0.75rem', marginTop: '10px', opacity: 0.7 }}>
            &copy; {new Date().getFullYear()} CRISISCHAIN AI. From Detection to Preventive Action.
          </p>
          {activeTab !== 'about' && (
            <button
              type="button"
              onClick={() => setActiveTab('about')}
              style={{ marginTop: '10px', padding: '5px 10px', background: 'transparent', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-xs)', color: 'var(--text-secondary)', fontSize: '0.78rem' }}
            >
              About CRISISCHAIN AI
            </button>
          )}
        </footer>
      </div>
    </>
  );
}

export default App;
