import { format } from 'date-fns';
import {
    Calendar, Clock, Cloud, CloudDrizzle, CloudLightning, CloudRain, CloudSnow,
    Compass, Droplets, Eye, Gauge, Loader, Sun, Thermometer, Wind
} from 'lucide-react';
import { useEffect, useState } from 'react';

const WEATHER_ICONS = {
    0: Sun, 1: Sun, 2: Cloud, 3: Cloud,
    45: CloudDrizzle, 48: CloudDrizzle, 51: CloudDrizzle, 53: CloudDrizzle, 55: CloudDrizzle,
    61: CloudRain, 63: CloudRain, 65: CloudRain, 71: CloudSnow, 73: CloudSnow, 75: CloudSnow,
    95: CloudLightning, 96: CloudLightning, 99: CloudLightning
};

const WEATHER_DESCRIPTIONS = {
    0: 'Clear Sky', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Rime Fog', 51: 'Light Drizzle', 53: 'Moderate Drizzle', 55: 'Dense Drizzle',
    61: 'Slight Rain', 63: 'Moderate Rain', 65: 'Heavy Rain', 71: 'Slight Snow', 73: 'Moderate Snow',
    75: 'Heavy Snow', 95: 'Thunderstorm', 96: 'Thunderstorm with Hail', 99: 'Severe Thunderstorm'
};

const COMPASS_DIRECTIONS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

const MetricCard = ({ icon: Icon, label, value, unit, subtitle }) => (
    <div className="glass-panel weather-metric">
        <div className="weather-metric-heading"><span>{label}</span><Icon size={17} aria-hidden="true" /></div>
        <div className="weather-metric-value"><strong>{value}</strong><span>{unit}</span></div>
        {subtitle && <p className="weather-metric-subtitle">{subtitle}</p>}
    </div>
);

const WeatherCard = ({ data, loading, error }) => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    if (loading) {
        return <div className="glass-panel weather-state" role="status"><Loader size={28} className="weather-loader" aria-hidden="true" /><p>Fetching weather data...</p></div>;
    }

    if (error) return <div className="glass-panel weather-state weather-state-error" role="alert">{error}</div>;
    if (!data) return null;

    const WeatherIcon = WEATHER_ICONS[data.weathercode] || Cloud;
    const windDirection = COMPASS_DIRECTIONS[Math.round((data.winddirection || 0) / 22.5) % 16];
    const cloudCover = data.raw?.cloud_cover;
    const pressure = data.raw?.pressure_msl;

    return (
        <section className="glass-panel weather-card" aria-label={`Current weather for ${data.location}`}>
            <div className="weather-card-header">
                <div>
                    <h2><Compass size={19} aria-hidden="true" />{data.location}</h2>
                    <div className="weather-card-time">
                        <span><Calendar size={13} aria-hidden="true" />{format(currentTime, 'EEE, MMM d, yyyy')}</span>
                        <span><Clock size={13} aria-hidden="true" />{format(currentTime, 'h:mm:ss a')}</span>
                    </div>
                </div>
                <div className="weather-current">
                    <WeatherIcon size={35} strokeWidth={1.7} aria-hidden="true" />
                    <div><strong>{Math.round(data.temperature_c)}°</strong><span>{WEATHER_DESCRIPTIONS[data.weathercode] || 'Unknown'} · feels like {Math.round(data.feels_like_c)}°C</span></div>
                </div>
            </div>
            <div className="weather-metrics-grid">
                <MetricCard icon={Thermometer} label="Feels Like" value={Math.round(data.feels_like_c)} unit="°C" />
                <MetricCard icon={Droplets} label="Humidity" value={data.humidity} unit="%" />
                <MetricCard icon={Wind} label="Wind Speed" value={Math.round(data.windspeed_kph)} unit="km/h" subtitle={`${windDirection} · ${data.winddirection}°`} />
                <MetricCard icon={Gauge} label="Pressure" value={pressure == null ? 'N/A' : Math.round(pressure)} unit="hPa" />
                <MetricCard icon={Eye} label="Cloud Cover" value={cloudCover == null ? 'N/A' : cloudCover} unit="%" />
                <MetricCard icon={CloudRain} label="Precipitation" value={data.precipitation ?? 0} unit="mm" />
            </div>
            <div className="weather-source"><span className="weather-source-dot" />Open-Meteo current conditions · provider time {data.time || 'unavailable'}</div>
        </section>
    );
};

export default WeatherCard;