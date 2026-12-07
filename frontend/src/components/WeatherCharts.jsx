import axios from "axios";
import { format, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Clock, CloudRain, Gauge, Info, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis, YAxis,
} from "recharts";

/* helpers */
const fmtHour = (s) => { try { return format(parseISO(s), "HH:mm"); } catch { return s?.slice(11, 16) ?? ""; } };
const fmtFull = (s) => { try { return format(parseISO(s), "EEE d MMM, HH:mm"); } catch { return s ?? ""; } };

/* tooltips */
const RainfallTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.value;
  const q = v == null ? "No measurement available" : v === 0 ? "No precipitation" : v < 0.5 ? "Trace rain" : v < 2.5 ? "Light rain" : v < 7.5 ? "Moderate rain" : "Heavy rain";
  return (
    <div style={{ background: "var(--surface-elevated)", border: "1px solid var(--border-default)", borderRadius: 8, padding: "10px 14px", fontSize: "0.82rem", boxShadow: "var(--glass-shadow-lg)" }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>{fmtFull(label)}</div>
      <div style={{ color: "var(--color-accent-primary)", fontWeight: 700, fontSize: "1rem" }}>{v != null ? `${v.toFixed(2)} mm` : "No data"}</div>
      <div style={{ color: "var(--text-dim)", fontSize: "0.75rem", marginTop: 2 }}>{q}</div>
    </div>
  );
};

const PressureTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const v = payload[0]?.value;
  return (
    <div style={{ background: "var(--surface-elevated)", border: "1px solid var(--border-default)", borderRadius: 8, padding: "10px 14px", fontSize: "0.82rem", boxShadow: "var(--glass-shadow-lg)" }}>
      <div style={{ color: "var(--text-muted)", marginBottom: 4 }}>{fmtFull(label)}</div>
      <div style={{ color: "var(--color-accent-tertiary)", fontWeight: 700, fontSize: "1rem" }}>{v != null ? `${v.toFixed(1)} hPa` : "No data"}</div>
      <div style={{ color: "var(--text-dim)", fontSize: "0.75rem", marginTop: 2 }}>Forecast value; consider alongside other conditions.</div>
    </div>
  );
};

/* shared panel */
const ChartPanel = ({ title, subtitle, badge, badgeColor, icon: Icon, iconColor, disclaimer, children }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
    className="glass-panel" style={{ padding: 20, marginBottom: "var(--spacing-lg)" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <Icon size={20} color={iconColor} />
        <h4 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>{title}</h4>
      </div>
      <span style={{ padding: "2px 9px", borderRadius: 4, fontSize: "0.7rem", fontWeight: 700, background: `color-mix(in srgb, ${badgeColor} 12%, transparent)`, color: badgeColor, border: `1px solid color-mix(in srgb, ${badgeColor} 35%, transparent)`, letterSpacing: "0.04em" }}>{badge}</span>
    </div>
    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", margin: "0 0 16px", lineHeight: 1.4 }}>{subtitle}</p>
    {children}
    {disclaimer && (
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: "0.72rem", color: "var(--text-dim)" }}>
        <Info size={12} style={{ flexShrink: 0 }} /><span>{disclaimer}</span>
      </div>
    )}
  </motion.div>
);

/* states */
const ChartSkeleton = () => (
  <div style={{ height: 180, background: "var(--surface-secondary)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid var(--glass-border)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--text-muted)", fontSize: "0.85rem" }}>
      <RefreshCw size={16} style={{ animation: "wc-spin 1s linear infinite" }} />
      <span>Fetching forecast data…</span>
    </div>
    <style>{`@keyframes wc-spin { to { transform:rotate(360deg); } }`}</style>
  </div>
);

const ChartError = ({ message }) => (
  <div style={{ height: 140, background: "rgba(239,68,68,0.06)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, border: "1px solid rgba(239,68,68,0.25)", color: "var(--color-accent-danger)", fontSize: "0.83rem" }}>
    <AlertTriangle size={16} /><span>{message}</span>
  </div>
);

const ChartEmpty = ({ message = "No chart data available for this forecast period." }) => (
  <div style={{ height: 140, background: "var(--surface-secondary)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, border: "1px solid var(--glass-border)", color: "var(--text-dim)", fontSize: "0.83rem" }}>
    <Info size={15} /><span>{message}</span>
  </div>
);

/* main */
const WeatherCharts = ({ currentLocation, weatherData }) => {
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);

  const lat = currentLocation?.lat;
  const lon = currentLocation?.lon;
  const locationName = weatherData?.location || currentLocation?.state || "Selected Location";

  const fetchCharts = useCallback(async (signal) => {
    if (lat == null || lon == null) return;
    setLoading(true); setError(null);
    setChartData([]); setLastFetched(null);
    try {
      const BASE = import.meta.env.VITE_API_URL || "";
      const res = await axios.get(`${BASE}/api/weather/charts`, { params: { lat, lon, hours: 24 }, signal });
      if (signal?.aborted) return;
      const raw = res.data?.chart_data ?? [];
      setChartData(raw.filter(d => d.precipitation_mm != null || d.pressure_hpa != null));
      setLastFetched(new Date());
    } catch (err) {
      if (axios.isCancel(err) || signal?.aborted) return;
      console.error("WeatherCharts fetch error:", err);
      setError(err.response?.data?.detail || "Failed to load forecast chart data. Check your connection and try again.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [lat, lon]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCharts(controller.signal);
    return () => controller.abort();
  }, [fetchCharts]);

  if (lat == null || lon == null) return null;

  const rainfallData = chartData.map(d => ({ time: d.time, mm: d.precipitation_mm }));
  const pressureData = chartData.map(d => ({ time: d.time, hpa: d.pressure_hpa }));
  const rainVals = rainfallData.map(d => d.mm).filter(Number.isFinite);
  const pressVals = pressureData.map(d => d.hpa).filter(Number.isFinite);
  const forecastTimes = chartData.map(d => d.time).filter(Boolean);
  const forecastWindow = forecastTimes.length
    ? `${fmtFull(forecastTimes[0])} – ${fmtFull(forecastTimes[forecastTimes.length - 1])}`
    : null;

  const rainTicks = rainfallData.filter((_, i) => i % 3 === 0).map(d => d.time);
  const pressTicks = pressureData.filter((_, i) => i % 3 === 0).map(d => d.time);

  const pMin = pressVals.length ? Math.floor(Math.min(...pressVals)) - 3 : 970;
  const pMax = pressVals.length ? Math.ceil(Math.max(...pressVals)) + 3 : 1030;
  const maxRain = rainVals.length ? Math.max(...rainVals) : 0;

  const H = 185;
  const axTick = { fontSize: "0.68rem", fill: "var(--chart-label)", fontFamily: "Inter, sans-serif" };

  return (
    <div style={{ marginTop: "var(--spacing-lg)" }}>
      {/* heading row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
        <div>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>24-Hour Atmospheric Forecast Charts</h3>
          <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: "3px 0 0" }}>
            Hourly Open-Meteo forecast for <strong style={{ color: "var(--color-accent-primary)" }}>{locationName}</strong>
          </p>
          {forecastWindow && <p style={{ fontSize: "0.75rem", color: "var(--text-dim)", margin: "3px 0 0" }}>Forecast window: {forecastWindow}</p>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {lastFetched && (
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.72rem", color: "var(--text-dim)" }}>
              <Clock size={11} /> Updated {format(lastFetched, "HH:mm")}
            </span>
          )}
          <button onClick={() => fetchCharts()} disabled={loading}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 6, background: "var(--nav-active-background)", border: "1px solid var(--nav-active-border)", color: "var(--color-accent-primary)", fontSize: "0.78rem", fontWeight: 600, cursor: loading ? "wait" : "pointer", opacity: loading ? 0.6 : 1 }}>
            <RefreshCw size={12} style={loading ? { animation: "wc-spin 1s linear infinite" } : {}} /> Refresh
          </button>
        </div>
      </div>

      <AnimatePresence>
        {/* rainfall */}
        <ChartPanel key={`rain-${lat}-${lon}`}
          title="Hourly Precipitation Forecast" badge="24-HOUR FORECAST" badgeColor="var(--color-accent-primary)"
          icon={CloudRain} iconColor="var(--color-accent-primary)"
          subtitle="Projected rainfall in mm per hour over the next 24 hours. Values ≥ 2.5 mm/h indicate notable precipitation."
          disclaimer="Source: Open-Meteo hourly precipitation field (mm). Model forecast — not a past observation. Accuracy decreases beyond 12 hours.">
          {loading ? <ChartSkeleton /> : error ? <ChartError message={error} /> : rainVals.length === 0 ? <ChartEmpty message="No hourly precipitation values are available for this forecast period." /> : (
            <ResponsiveContainer width="100%" height={H}>
              <BarChart data={rainfallData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }} barCategoryGap="20%">
                <defs>
                  <linearGradient id="wc-rainGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-accent-secondary)" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="var(--color-accent-primary)" stopOpacity={0.6} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="time" ticks={rainTicks} tickFormatter={fmtHour} tick={axTick} axisLine={false} tickLine={false} />
                <YAxis tick={axTick} axisLine={false} tickLine={false} unit=" mm" allowDecimals={false} width={52} />
                <Tooltip content={<RainfallTooltip />} cursor={{ fill: "rgba(56,189,248,0.08)" }} />
                {maxRain >= 2.5 && <ReferenceLine y={2.5} stroke="rgba(245,158,11,0.55)" strokeDasharray="5 3" label={{ value: "Light rain", fill: "#f59e0b", fontSize: 10, position: "insideTopRight" }} />}
                {maxRain >= 7.5 && <ReferenceLine y={7.5} stroke="rgba(239,68,68,0.55)" strokeDasharray="5 3" label={{ value: "Moderate rain", fill: "#ef4444", fontSize: 10, position: "insideTopRight" }} />}
                <Bar dataKey="mm" fill="url(#wc-rainGrad)" radius={[3, 3, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>

        {/* pressure */}
        <ChartPanel key={`press-${lat}-${lon}`}
          title="Hourly Atmospheric Pressure Forecast" badge="24-HOUR FORECAST" badgeColor="var(--color-accent-tertiary)"
          icon={Gauge} iconColor="var(--color-accent-tertiary)"
          subtitle="Hourly surface pressure forecast in hPa. Interpret alongside precipitation, wind, and local conditions."
          disclaimer="Source: Open-Meteo hourly surface_pressure field (hPa). Forecast only. Pressure alone does not confirm a disaster — evaluate alongside precipitation, wind, and local conditions.">
          {loading ? <ChartSkeleton /> : error ? <ChartError message={error} /> : pressVals.length === 0 ? <ChartEmpty message="No hourly pressure values are available for this forecast period." /> : (
            <ResponsiveContainer width="100%" height={H}>
              <AreaChart data={pressureData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="wc-pressGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-accent-tertiary)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-accent-tertiary)" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="time" ticks={pressTicks} tickFormatter={fmtHour} tick={axTick} axisLine={false} tickLine={false} />
                <YAxis domain={[pMin, pMax]} tick={axTick} axisLine={false} tickLine={false} unit=" hPa" width={62} />
                <Tooltip content={<PressureTooltip />} cursor={{ stroke: "rgba(192,132,252,0.2)", strokeWidth: 1 }} />
                <Area type="monotone" dataKey="hpa" stroke="var(--color-accent-tertiary)" strokeWidth={2.5} fill="url(#wc-pressGrad)" dot={false} activeDot={{ r: 4, fill: "var(--color-accent-tertiary)", stroke: "var(--surface-elevated)", strokeWidth: 2 }} connectNulls={false} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </ChartPanel>
      </AnimatePresence>
    </div>
  );
};

export default WeatherCharts;
