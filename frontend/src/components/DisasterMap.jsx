import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Eye, Info, Layers, LoaderCircle, MapPin, ShieldAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { CircleMarker, GeoJSON, MapContainer, Marker, Popup, TileLayer, Tooltip, ZoomControl, useMap, useMapEvents } from 'react-leaflet';
import { DEMO_SCENARIOS, DISASTER_REGIONS } from '../data/disasterModel';
import './DisasterMap.css';

const BOUNDARY_URLS = {
    states: '/data/india-state-boundaries.geojson',
    overview: '/data/india-adm2-overview.geojson',
    detail: '/data/india-adm2.geojson'
};
const INDIA_BOUNDS = L.latLngBounds([[6.2, 67.6], [37.5, 98.2]]);
const boundaryRequests = new Map();

const HAZARD_LAYERS = [
    { id: 'floods', name: 'Flood & Riverine Basins', color: '#0284c7' },
    { id: 'cyclone', name: 'Coastal Cyclone Corridors', color: '#c2410c' },
    { id: 'landslide', name: 'Himalayan / Ghats Landslide Belts', color: '#b91c1c' },
    { id: 'heatwave', name: 'Severe Heatwave Corridors', color: '#b45309' }
];

const normalize = (value) => String(value || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

const loadBoundaryData = (url) => {
    if (!boundaryRequests.has(url)) {
        const request = fetch(url)
            .then((response) => {
                if (!response.ok) throw new Error(`Boundary data returned HTTP ${response.status}`);
                return response.json();
            })
            .then((data) => {
                if (data?.type !== 'FeatureCollection' || !Array.isArray(data.features)) {
                    throw new Error('Boundary data is not a valid GeoJSON FeatureCollection.');
                }
                return data;
            })
            .catch((error) => {
                boundaryRequests.delete(url);
                throw error;
            });
        boundaryRequests.set(url, request);
    }
    return boundaryRequests.get(url);
};

const escapeHtml = (value) => String(value || '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

const riskCategories = (risk) => {
    const text = String(risk || '').toLowerCase();
    const categories = [];
    if (/flood|river|inundation|overflow|surge/.test(text)) categories.push('floods');
    if (/cyclone|coastal|storm/.test(text)) categories.push('cyclone');
    if (/landslide|slope|debris|glacial/.test(text)) categories.push('landslide');
    if (/heatwave|heat/.test(text)) categories.push('heatwave');
    return categories;
};

const scenarioCategory = (scenario) => {
    if (scenario.scenarioType === 'cyclone') return 'cyclone';
    if (scenario.scenarioType === 'slope_instability') return 'landslide';
    return 'floods';
};

const referenceIcon = L.divIcon({
    className: 'map-reference-icon',
    html: '<span aria-hidden="true"></span>',
    iconSize: [18, 18],
    iconAnchor: [9, 9]
});

const scenarioIcon = (active = false) => L.divIcon({
    className: `map-scenario-icon${active ? ' is-active' : ''}`,
    html: '<span aria-hidden="true"></span>',
    iconSize: [22, 22],
    iconAnchor: [11, 11]
});

const MapBehavior = ({ onZoomChange, onMapReady }) => {
    const map = useMap();
    useEffect(() => {
        onMapReady(map);
        map.fitBounds(INDIA_BOUNDS, { padding: [18, 20], maxZoom: 4 });
    }, [map, onMapReady]);
    useMapEvents({ zoomend: () => onZoomChange(map.getZoom()) });
    return null;
};

const DisasterMap = ({ onSelectLocation, currentLocation, activeScenario, scenarioResult }) => {
    const [layers, setLayers] = useState(() => Object.fromEntries(HAZARD_LAYERS.map((layer) => [layer.id, layer.id !== 'heatwave'])));
    const [stateData, setStateData] = useState(null);
    const [overviewData, setOverviewData] = useState(null);
    const [detailData, setDetailData] = useState(null);
    const [stateError, setStateError] = useState(null);
    const [districtError, setDistrictError] = useState(null);
    const [zoom, setZoom] = useState(4);
    const [mapInstance, setMapInstance] = useState(null);
    const [baseMapError, setBaseMapError] = useState(false);
    const [theme, setTheme] = useState(document.documentElement.dataset.theme || 'light');
    const [selectedItem, setSelectedItem] = useState(() => activeScenario
        ? { type: 'scenario', item: activeScenario }
        : { type: 'reference', item: DISASTER_REGIONS[0] });

    useEffect(() => {
        const observer = new MutationObserver(() => setTheme(document.documentElement.dataset.theme || 'light'));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        let cancelled = false;
        loadBoundaryData(BOUNDARY_URLS.states)
            .then((data) => { if (!cancelled) setStateData(data); })
            .catch((error) => { if (!cancelled) setStateError(error.message); });
        return () => { cancelled = true; };
    }, []);

    useEffect(() => {
        if (zoom < 5 || overviewData) return undefined;
        let cancelled = false;
        loadBoundaryData(BOUNDARY_URLS.overview)
            .then((data) => { if (!cancelled) setOverviewData(data); })
            .catch((error) => { if (!cancelled) setDistrictError(error.message); });
        return () => { cancelled = true; };
    }, [zoom, overviewData]);

    useEffect(() => {
        if (zoom < 8 || detailData) return undefined;
        let cancelled = false;
        loadBoundaryData(BOUNDARY_URLS.detail)
            .then((data) => { if (!cancelled) setDetailData(data); })
            .catch((error) => { if (!cancelled) setDistrictError(error.message); });
        return () => { cancelled = true; };
    }, [zoom, detailData]);

    const districtData = zoom >= 8 ? detailData || overviewData : zoom >= 5 ? overviewData : null;
    const visibleRegions = useMemo(() => DISASTER_REGIONS.filter((region) => riskCategories(region.primaryRisk).some((category) => layers[category])), [layers]);
    const visibleScenarios = useMemo(() => DEMO_SCENARIOS.filter((scenario) => layers[scenarioCategory(scenario)]), [layers]);
    const stateLabels = useMemo(() => {
        if (zoom < 6 || !stateData) return [];
        return stateData.features.map((feature) => {
            const bounds = L.geoJSON(feature).getBounds();
            return { name: feature.properties.state, lat: bounds.getCenter().lat, lon: bounds.getCenter().lng, area: bounds.getNorth() - bounds.getSouth() + bounds.getEast() - bounds.getWest() };
        }).filter((label) => zoom >= 8 || label.area >= (zoom >= 7 ? 2.2 : 5.2));
    }, [stateData, zoom]);

    const toggleLayer = (layerId) => setLayers((current) => ({ ...current, [layerId]: !current[layerId] }));
    const stateStyle = {
        color: theme === 'dark' ? '#b6cde1' : '#3f5b73',
        weight: 1.5,
        opacity: 0.9,
        fillColor: theme === 'dark' ? '#23405d' : '#77b2cf',
        fillOpacity: 0.025
    };
    const districtStyle = {
        color: theme === 'dark' ? '#8299ad' : '#768b9d',
        weight: zoom >= 8 ? 0.8 : 0.7,
        opacity: 0.78,
        fillColor: theme === 'dark' ? '#5485a5' : '#72acc8',
        fillOpacity: 0.012
    };

    const districtHandlers = (feature, layer) => {
        const properties = feature.properties || {};
        const district = properties.district || 'District name unavailable';
        const state = properties.state || 'State association unavailable';
        layer.bindTooltip(`<strong>${escapeHtml(district)}</strong><br>${escapeHtml(state)}`, { sticky: true, direction: 'top', opacity: 0.96 });
        layer.on({
            click: () => setSelectedItem({ type: 'district', item: { district, state: properties.state || null, stateMatch: properties.stateMatch || null } }),
            mouseover: (event) => event.target.setStyle({ weight: zoom >= 8 ? 1.5 : 1.2, fillOpacity: 0.08 }),
            mouseout: (event) => event.target.setStyle({ weight: zoom >= 8 ? 0.8 : 0.7, fillOpacity: 0.012 })
        });
    };

    const stateHandlers = (feature, layer) => {
        const state = feature.properties?.state || 'State name unavailable';
        layer.bindTooltip(escapeHtml(state), { sticky: true, direction: 'top', opacity: 0.96 });
        layer.on('click', () => setSelectedItem({ type: 'state', item: { state } }));
    };

    const selected = selectedItem.item;
    const matchingRegion = selectedItem.type === 'district' && selected.state
        ? DISASTER_REGIONS.find((region) => normalize(region.state) === normalize(selected.state) && normalize(region.name).includes(normalize(selected.district)))
        : null;
    const selectedTitle = selectedItem.type === 'scenario'
        ? selected.name
        : selectedItem.type === 'reference'
            ? selected.name
            : selectedItem.type === 'state'
                ? selected.state
                : selectedItem.type === 'weather'
                    ? selected.district || selected.state
                    : selectedItem.type === 'district'
                        ? selected.district
                        : 'Select a map feature';
    const selectedLocation = selectedItem.type === 'scenario'
        ? { state: selected.state, district: selected.district }
        : selectedItem.type === 'reference'
            ? { state: selected.state, district: selected.name.split(' ')[0] }
            : selectedItem.type === 'district'
                ? { state: selected.state, district: selected.district }
                : null;
    const canLoadWeather = Boolean(selectedLocation?.state && selectedLocation?.district && selectedLocation.district !== 'District name unavailable');
    const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    const tileAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    const mapStatus = stateError
        ? `Boundary data unavailable: ${stateError}`
        : !stateData
            ? 'Loading state boundaries…'
            : districtError
                ? `District detail unavailable: ${districtError}`
                : zoom >= 8
                    ? detailData ? 'Detailed district boundaries · pan and select a district' : 'Loading detailed district boundaries…'
                    : zoom >= 5
                        ? overviewData ? 'District boundaries · zoom closer for detail' : 'Loading district boundaries…'
                        : 'State boundaries · zoom in to inspect districts';

    return (
        <div className="disaster-map-page">
            <div className="map-transparency-strip">
                <div className="map-transparency-copy">
                    <Layers size={17} aria-hidden="true" />
                    <span><strong>India administrative boundaries.</strong> Reference points and demonstration incidents use stored coordinates; there are no validated hazard perimeters in the current data.</span>
                </div>
                <span className="map-data-badge">DISTRICT VINTAGE 2021 · GEOBOUNDARIES ODbL</span>
            </div>

            <div className="disaster-map-layout">
                <section className="glass-panel map-main-panel" aria-label="Interactive map of India">
                    <div className="map-tools" role="group" aria-label="Map reference marker layers">
                        <span className="map-layer-note">Toggle configured reference and simulated markers; these are not hazard perimeters.</span>
                        {HAZARD_LAYERS.map((layer) => (
                            <button key={layer.id} type="button" className="map-layer-toggle" style={{ '--layer-color': layer.color }} aria-pressed={layers[layer.id]} onClick={() => toggleLayer(layer.id)}>
                                <span className="map-layer-swatch" aria-hidden="true" />{layer.name}
                            </button>
                        ))}
                    </div>

                    <div className="map-canvas-wrap" role="application" aria-label="Pan and zoom map of India">
                        <MapContainer center={[22.5, 82.5]} zoom={4} minZoom={3} maxZoom={17} zoomControl={false} scrollWheelZoom worldCopyJump>
                            <MapBehavior onZoomChange={setZoom} onMapReady={setMapInstance} />
                            <TileLayer url={tileUrl} attribution={tileAttribution} maxZoom={19} eventHandlers={{ tileerror: () => setBaseMapError(true), load: () => setBaseMapError(false) }} />
                            <ZoomControl position="bottomright" />
                            {stateData && <GeoJSON data={stateData} style={() => stateStyle} onEachFeature={stateHandlers} />}
                            {districtData && <GeoJSON key={zoom >= 8 && detailData ? 'detail' : 'overview'} data={districtData} style={() => districtStyle} onEachFeature={districtHandlers} />}

                            {stateLabels.map((label) => (
                                <Marker
                                    key={`label-${label.name}`}
                                    position={[label.lat, label.lon]}
                                    icon={L.divIcon({ className: 'map-state-label-marker', html: `<span>${escapeHtml(label.name)}</span>`, iconSize: [112, 20], iconAnchor: [56, 10] })}
                                    interactive={false}
                                    keyboard={false}
                                />
                            ))}

                            {currentLocation?.lat != null && currentLocation?.lon != null && Number.isFinite(Number(currentLocation.lat)) && Number.isFinite(Number(currentLocation.lon)) && (
                                <CircleMarker center={[Number(currentLocation.lat), Number(currentLocation.lon)]} radius={8} pathOptions={{ className: 'map-current-location-marker', color: '#ffffff', weight: 2, fillColor: '#0f766e', fillOpacity: 0.95 }} eventHandlers={{ click: () => setSelectedItem({ type: 'weather', item: currentLocation }) }}>
                                    <Tooltip direction="top">Selected live-weather location</Tooltip>
                                    <Popup><strong className="map-popup-title">Selected live-weather location</strong><p className="map-popup-copy">{currentLocation.district || currentLocation.state}</p></Popup>
                                </CircleMarker>
                            )}

                            {visibleRegions.map((region) => {
                                const overlapsScenario = DEMO_SCENARIOS.some((scenario) => Math.abs(scenario.latitude - region.lat) < 0.025 && Math.abs(scenario.longitude - region.lon) < 0.025);
                                if (overlapsScenario) return null;
                                return (
                                    <Marker key={`reference-${region.id}`} position={[region.lat, region.lon]} icon={referenceIcon} title={`${region.name} reference location`} alt={`${region.name} regional reference marker`} eventHandlers={{ click: () => setSelectedItem({ type: 'reference', item: region }) }}>
                                        <Tooltip direction="top">Reference location · not a live incident</Tooltip>
                                        <Popup><strong className="map-popup-title">{region.name}</strong><p className="map-popup-copy">{region.primaryRisk}</p><span className="map-popup-simulated">REGIONAL REFERENCE · NOT LIVE</span></Popup>
                                    </Marker>
                                );
                            })}

                            {visibleScenarios.map((scenario) => (
                                <Marker key={`scenario-${scenario.id}`} position={[scenario.latitude, scenario.longitude]} icon={scenarioIcon(activeScenario?.id === scenario.id)} title={scenario.name} alt={`${scenario.name}, simulated scenario marker`} eventHandlers={{ click: () => setSelectedItem({ type: 'scenario', item: scenario }) }}>
                                    <Tooltip direction="top">{scenario.name} · simulated demonstration</Tooltip>
                                    <Popup><strong className="map-popup-title">{scenario.name}</strong><p className="map-popup-copy">{scenario.primaryHazard} · {scenario.location}</p><span className="map-popup-simulated">SIMULATED SCENARIO · NOT LIVE</span></Popup>
                                </Marker>
                            ))}
                        </MapContainer>

                        <button type="button" className="map-reset-button" onClick={() => mapInstance?.fitBounds(INDIA_BOUNDS, { padding: [18, 20], maxZoom: 4 })} aria-label="Reset map to India extent" title="Reset map to India extent">
                            <span aria-hidden="true">⌂</span><span>India extent</span>
                        </button>

                        <div className="map-status-note" aria-live="polite">
                            {!stateData && !stateError && <LoaderCircle size={13} className="spin" />}{mapStatus}
                            {baseMapError && <span> · Reference tiles unavailable; boundaries remain available.</span>}
                        </div>
                    </div>

                    <div className="map-legend" aria-label="Map legend">
                        <span className="map-legend-item"><span className="map-legend-line" />Administrative boundary</span>
                        {currentLocation?.lat != null && <span className="map-legend-item"><span className="map-legend-dot" style={{ '--legend-color': '#0f766e' }} />Selected weather location</span>}
                        {visibleRegions.length > 0 && <span className="map-legend-item"><span className="map-legend-dot" style={{ '--legend-color': '#0284c7' }} />Regional reference point</span>}
                        {visibleScenarios.length > 0 && <span className="map-legend-item"><span className="map-legend-dot" style={{ '--legend-color': '#7c3aed' }} />Simulated demonstration</span>}
                        <span className="map-legend-item">Boundary data: <a href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">geoBoundaries</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">ODbL 1.0</a></span>
                        <span>Map tiles © OpenStreetMap contributors · attribution on map</span>
                    </div>
                </section>

                <aside className="glass-panel map-detail-panel" aria-live="polite" aria-label="Selected map feature">
                    {selectedItem.type === 'scenario' && <span className="map-simulated-label">SIMULATED SCENARIO · NOT LIVE</span>}
                    {selectedItem.type === 'reference' && <span className="map-detail-kicker"><MapPin size={13} /> REGIONAL REFERENCE</span>}
                    {selectedItem.type === 'weather' && <span className="map-detail-kicker"><MapPin size={13} /> SELECTED WEATHER LOCATION</span>}
                    {selectedItem.type === 'district' && <span className="map-detail-kicker"><Layers size={13} /> ADMINISTRATIVE DISTRICT</span>}
                    {selectedItem.type === 'state' && <span className="map-detail-kicker"><Layers size={13} /> ADMINISTRATIVE STATE / UT</span>}
                    <h2 className="map-detail-title">{selectedTitle || 'Select a map feature'}</h2>

                    {selectedItem.type === 'scenario' && (
                        <>
                            <p className="map-detail-copy">{selected.primaryHazard} · {selected.location}</p>
                            <div className="map-detail-callout"><strong>Demonstration assumptions</strong><p>{selected.assumptions}</p></div>
                            {scenarioResult && activeScenario?.id === selected.id && <div className="map-detail-callout"><strong>Existing engine output</strong><p>{scenarioResult.alert_level} · stress score {scenarioResult.threat_score}/100. Illustrative model output, not a live observation.</p></div>}
                            <div className="map-detail-callout"><strong>Potential cascade</strong><p>{selected.cascadeHazards.join(' · ')}</p></div>
                        </>
                    )}

                    {selectedItem.type === 'reference' && (
                        <>
                            <p className="map-detail-copy">{selected.state} · {selected.lat.toFixed(4)}°N, {selected.lon.toFixed(4)}°E</p>
                            <div className="map-detail-callout"><strong>Reference hazard category</strong><p>{selected.primaryRisk}</p></div>
                            <p className="map-detail-copy">Configured regional reference, not a current incident or validated hazard boundary.</p>
                        </>
                    )}

                    {selectedItem.type === 'weather' && <p className="map-detail-copy">{selected.district || selected.state} · {Number(selected.lat).toFixed(4)}°N, {Number(selected.lon).toFixed(4)}°E</p>}

                    {selectedItem.type === 'district' && (
                        <>
                            <p className="map-detail-copy">State / UT: {selected.state || 'Not associated in the district catalog'}.</p>
                            <div className="map-detail-callout"><strong>Administrative data</strong><p>{selected.stateMatch ? `State association: ${selected.stateMatch}.` : 'No verified state association exists in the source attributes.'} No district-specific risk value is inferred.</p></div>
                            {matchingRegion && <div className="map-detail-callout"><strong>Existing regional reference</strong><p>{matchingRegion.primaryRisk} · {matchingRegion.vulnerability} reference, not a new district-specific assessment.</p></div>}
                        </>
                    )}

                    {selectedItem.type === 'state' && <p className="map-detail-copy">State outline dissolved from associated district polygons. It is derived from the selected 2021 district vintage, not a separate official state layer.</p>}

                    {canLoadWeather && onSelectLocation && (
                        <button type="button" className="map-load-weather" onClick={() => onSelectLocation(selectedLocation.state, selectedLocation.district)}>
                            <Eye size={15} aria-hidden="true" /> Load live weather for {selectedLocation.district}
                        </button>
                    )}

                    {!canLoadWeather && ['district', 'state'].includes(selectedItem.type) && (
                        <div className="map-detail-copy"><Info size={14} aria-hidden="true" /> No region-specific weather lookup is available for this selection.</div>
                    )}

                    {selectedItem.type === 'scenario' && <div className="map-detail-copy"><ShieldAlert size={14} aria-hidden="true" /> Demo markers use the latitude and longitude stored in the existing scenario records.</div>}
                    <div className="map-detail-copy">District geometry: geoBoundaries ADM2 2021 vintage · select a district for its available state association.</div>
                </aside>
            </div>
        </div>
    );
};

const MapBridge = ({ onZoomChange, onMapReady }) => {
    const map = useMap();
    useEffect(() => {
        onMapReady(map);
        map.fitBounds(INDIA_BOUNDS, { padding: [18, 20], maxZoom: 5 });
    }, [map, onMapReady]);
    useMapEvents({ zoomend: () => onZoomChange(map.getZoom()) });
    return null;
};

export default DisasterMap;