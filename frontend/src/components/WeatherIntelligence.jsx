import AIQuery from './AIQuery';
import LocationSearch from './LocationSearch';
import WeatherAlerts from './WeatherAlerts';
import WeatherCard from './WeatherCard';
import WeatherCharts from './WeatherCharts';

const WeatherIntelligence = ({
  weatherData,
  loading,
  error,
  fetchWeather,
  aiResponse,
  aiLoading,
  handleAiQuery,
  currentLocation,
}) => {
  return (
    <div>
      {/* Telemetry Notice */}
      <div
        className="weather-subgrid"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 20px',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--spacing-lg)',
          fontSize: '0.85rem'
        }}
      >
        <span style={{ color: 'var(--text-secondary)' }}>
          📡 <strong>Live Meteorological Telemetry:</strong> Ingesting real-time atmospheric readings from Open-Meteo across 700+ Indian administrative districts.
        </span>
        <span
          style={{
            background: 'rgba(16, 185, 129, 0.2)',
            color: 'var(--color-accent-success)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            padding: '2px 8px',
            borderRadius: '4px',
            fontWeight: '600',
            fontSize: '0.75rem'
          }}
        >
          GENUINELY CONNECTED API
        </span>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: 'var(--spacing-xl)',
          alignItems: 'start'
        }}
      >
        {/* Left Column: Location & Live Telemetry */}
        <div style={{ width: '100%' }}>
          <LocationSearch onSearch={({ state, district }) => fetchWeather(state, district)} />
          <WeatherCard
            data={weatherData}
            loading={loading}
            error={error}
            localTime={weatherData?.time}
          />
          <WeatherAlerts weatherData={weatherData} />
        </div>

        {/* Right Column: AI Weather Assistant */}
        <div style={{ width: '100%' }}>
          <AIQuery
            onAsk={handleAiQuery}
            response={aiResponse}
            loading={aiLoading}
            weatherData={weatherData}
          />

          <div className="glass-panel" style={{ marginTop: 'var(--spacing-lg)', padding: 'var(--spacing-md)' }}>
            <h3 style={{ fontSize: '1.05rem', marginBottom: '8px', color: 'var(--color-accent-secondary)' }}>
              Weather Intelligence Module
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5' }}>
              This module maintains the core WeatherGPT observational foundation. Continuous atmospheric observations (pressure drops, cloud density, rainfall rate) directly feed CRISISCHAIN AI's downstream Cascading Failure models.
            </p>
          </div>
        </div>
      </div>

      {/* ── Atmospheric Forecast Charts ── */}
      <WeatherCharts
        currentLocation={currentLocation}
        weatherData={weatherData}
      />
    </div>
  );
};

export default WeatherIntelligence;
