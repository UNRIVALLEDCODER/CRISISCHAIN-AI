/**
 * CRISISCHAIN AI - Disaster Knowledge Base & Cascading Failure Models
 * Contains risk assessment matrices, cascading failure graph definitions,
 * NDMA-aligned SOP checklists, and data telemetry registries.
 */

export const DISASTER_REGIONS = [
  {
    id: "mumbai",
    name: "Mumbai Metropolitan Region",
    state: "Maharashtra",
    lat: 19.076,
    lon: 72.8777,
    primaryRisk: "Urban Inundation & Coastal Surge",
    vulnerability: "High",
  },
  {
    id: "delhi",
    name: "National Capital Region",
    state: "Delhi",
    lat: 28.6139,
    lon: 77.209,
    primaryRisk: "Severe Heatwave & Urban Flash Flood",
    vulnerability: "Medium",
  },
  {
    id: "wayanad",
    name: "Wayanad District",
    state: "Kerala",
    lat: 11.6854,
    lon: 76.132,
    primaryRisk: "Debris Flow & Slope Instability",
    vulnerability: "Critical",
  },
  {
    id: "joshimath",
    name: "Chamoli / Joshimath Belt",
    state: "Uttarakhand",
    lat: 30.5574,
    lon: 79.5663,
    primaryRisk: "Glacial Lake Outburst & Landslide",
    vulnerability: "Critical",
  },
  {
    id: "puri",
    name: "Coastal Odisha (Puri / Paradip)",
    state: "Odisha",
    lat: 19.8135,
    lon: 85.8312,
    primaryRisk: "Tropical Cyclone & Storm Surge",
    vulnerability: "High",
  },
  {
    id: "guwahati",
    name: "Brahmaputra Valley (Guwahati)",
    state: "Assam",
    lat: 26.1445,
    lon: 91.7362,
    primaryRisk: "Riverine Flood & Embankment Erosion",
    vulnerability: "High",
  },
  {
    id: "chennai",
    name: "Chennai Coastal Basin",
    state: "Tamil Nadu",
    lat: 13.0827,
    lon: 80.2707,
    primaryRisk: "Cyclone Inundation & Drainage Gridlock",
    vulnerability: "High",
  },
  {
    id: "bengaluru",
    name: "Bengaluru Tech Corridor",
    state: "Karnataka",
    lat: 12.9716,
    lon: 77.5946,
    primaryRisk: "Lake Overflow & Urban Gridlock",
    vulnerability: "Medium",
  },
];

export const DEMO_SCENARIOS = [
  {
    id: "monsoon-cloudburst-mumbai",
    name: "MONSOON CLOUDBURST — MUMBAI",
    location: "Mumbai, Maharashtra",
    state: "Maharashtra",
    district: "Mumbai City",
    latitude: 19.076,
    longitude: 72.8777,
    scenarioType: "cloudburst",
    primaryHazard: "Heavy rainfall",
    cascadeHazards: [
      "Urban flooding",
      "Transport disruption",
      "Infrastructure exposure",
    ],
    assumptions:
      "Illustrative cloudburst stress inputs; not measured rainfall or a live warning.",
    dataSources: [
      "Existing FastAPI disaster engine",
      "User-selected illustrative inputs",
    ],
    limitations: [
      "No live flood depth, tide, drainage capacity, or asset-level exposure data is used.",
    ],
    inputs: {
      rainfall_mm_hr: 120,
      wind_speed_kph: 55,
      soil_saturation_pct: 95,
      reservoir_fill_pct: 98,
    },
  },
  {
    id: "super-cyclone-odisha",
    name: "SUPER CYCLONE LANDFALL — ODISHA",
    location: "Coastal Odisha",
    state: "Odisha",
    district: "Puri",
    latitude: 19.8135,
    longitude: 85.8312,
    scenarioType: "cyclone",
    primaryHazard: "Extreme wind and coastal storm conditions",
    cascadeHazards: [
      "Coastal flooding",
      "Transport disruption",
      "Infrastructure exposure",
    ],
    assumptions:
      "Illustrative cyclone stress inputs; not a forecast, measured wind, or landfall notice.",
    dataSources: [
      "Existing FastAPI disaster engine",
      "User-selected illustrative inputs",
    ],
    limitations: [
      "The engine does not model storm surge, tides, cyclone tracks, or coastal inundation.",
    ],
    inputs: {
      rainfall_mm_hr: 85,
      wind_speed_kph: 165,
      soil_saturation_pct: 85,
      reservoir_fill_pct: 88,
    },
  },
  {
    id: "landslide-surge-joshimath",
    name: "LANDSLIDE SURGE — JOSHIMATH",
    location: "Joshimath, Uttarakhand",
    state: "Uttarakhand",
    district: "Joshimath",
    latitude: 30.5574,
    longitude: 79.5663,
    scenarioType: "slope_instability",
    primaryHazard: "Illustrative slope instability",
    cascadeHazards: [
      "Potential landslide",
      "Road disruption",
      "Potential downstream effects",
    ],
    assumptions:
      "Illustrative rainfall and soil-saturation stress inputs; no local slope measurements are available.",
    dataSources: [
      "Existing FastAPI disaster engine",
      "User-selected illustrative inputs",
    ],
    limitations: [
      "The engine has no slope geometry, geotechnical sensors, or road-network model; soil saturation is only a generic cascade input.",
    ],
    inputs: {
      rainfall_mm_hr: 95,
      wind_speed_kph: 25,
      soil_saturation_pct: 100,
      reservoir_fill_pct: 70,
    },
  },
];

export const CRITICAL_INFRASTRUCTURE = [
  {
    id: "dam-01",
    name: "Upstream Reservoir & Sluice Gates",
    type: "Hydrological",
    status: "Operational",
    bufferCapacity: "78%",
  },
  {
    id: "sub-02",
    name: "Primary 400kV Regional Substation",
    type: "Power Grid",
    status: "At Risk",
    bufferCapacity: "42%",
  },
  {
    id: "hosp-03",
    name: "District Civil Trauma Center & ICU",
    type: "Medical",
    status: "Operational (Backup Ready)",
    bufferCapacity: "95%",
  },
  {
    id: "nh-04",
    name: "National Arterial Highway & Flyovers",
    type: "Evacuation Route",
    status: "Vulnerable (Chokepoints)",
    bufferCapacity: "60%",
  },
  {
    id: "water-05",
    name: "Municipal Drinking Water Treatment Plant",
    type: "Sanitation",
    status: "Operational",
    bufferCapacity: "85%",
  },
  {
    id: "telecom-06",
    name: "Optical Fiber & Cellular Tower Grid",
    type: "Communications",
    status: "Normal",
    bufferCapacity: "90%",
  },
];

/**
 * Computes a dynamic composite threat assessment based on real-time weather metrics
 */
export function calculateThreatAssessment(weatherData) {
  if (!weatherData) {
    return {
      threatScore: 28,
      threatLevel: "LOW",
      color: "var(--color-accent-success)",
      primaryHazard: "Normal Atmospheric Conditions",
      exposurePopulation: "12,000 (Routine)",
      infrastructureRisk: "Nominal",
      cascadeTriggered: false,
    };
  }

  const precip = Number(weatherData.precipitation || 0);
  const wind = Number(weatherData.windspeed_kph || 0);
  const temp = Number(weatherData.temperature_c || 25);

  let score = 20;
  let hazard = "Normal Conditions";

  // Precipitation factor (Floods / Landslides)
  if (precip > 60) {
    score += 55;
    hazard = "Severe Cloudburst & Urban Inundation";
  } else if (precip > 25) {
    score += 35;
    hazard = "Intense Precipitation & Flash Flood Warning";
  } else if (precip > 8) {
    score += 18;
    hazard = "Moderate Rainfall & Surface Runoff";
  }

  // Wind factor (Cyclone / Storms)
  if (wind > 65) {
    score += 35;
    hazard =
      hazard === "Normal Conditions"
        ? "Severe Cyclone / Gale Storm"
        : `${hazard} + Gale Storm`;
  } else if (wind > 35) {
    score += 20;
    hazard =
      hazard === "Normal Conditions"
        ? "High Wind Gusts"
        : `${hazard} + Strong Winds`;
  }

  // Extreme Temperature factor (Heatwaves)
  if (temp > 42) {
    score += 30;
    hazard =
      hazard === "Normal Conditions" ? "Critical Heatwave Threat" : hazard;
  } else if (temp < 4) {
    score += 25;
    hazard = hazard === "Normal Conditions" ? "Severe Cold Wave" : hazard;
  }

  score = Math.min(100, Math.max(10, score));

  let level = "LOW";
  let color = "var(--color-accent-success)";
  let population = "18,500 (Monitoring)";
  let infraRisk = "Stable";

  if (score >= 75) {
    level = "CRITICAL";
    color = "var(--color-accent-danger)";
    population = "485,000 (Immediate Evacuation Recommended)";
    infraRisk = "Substations & Low-Lying Roads at High Risk of Inundation";
  } else if (score >= 50) {
    level = "ELEVATED";
    color = "var(--color-accent-warning)";
    population = "145,000 (Advisory Issued)";
    infraRisk = "Drainage Chokepoints Stressed; Standby Backup Power";
  } else if (score >= 35) {
    level = "MODERATE";
    color = "var(--color-accent-primary)";
    population = "45,000 (Advisory Issued)";
    infraRisk = "Localized Surface Water Accumulation";
  }

  return {
    threatScore: score,
    threatLevel: level,
    color,
    primaryHazard: hazard,
    exposurePopulation: population,
    infrastructureRisk: infraRisk,
    cascadeTriggered: score >= 50,
  };
}

/**
 * Standard Operating Procedures (SOP) Action Checklist
 */
export const DEFAULT_ACTION_PLANS = [
  {
    id: "sop-1",
    phase: "Phase 1: Pre-Impact Early Alert",
    title: "NDRF / SDRF Unit Staging & Resource Allocation",
    action:
      "Place 4 disaster response battalions on 30-minute standby with inflatable rescue boats and satellite comms.",
    authority: "State Disaster Management Authority (SDMA)",
    priority: "High",
    completed: true,
  },
  {
    id: "sop-2",
    phase: "Phase 1: Pre-Impact Early Alert",
    title: "Drainage Culverts & Hydro Sluice Gate Pre-Release",
    action:
      "Activate emergency pumping stations in low-lying sectors and open secondary spillways by 15%.",
    authority: "Irrigation & Flood Control Dept",
    priority: "Critical",
    completed: true,
  },
  {
    id: "sop-3",
    phase: "Phase 2: Imminent Impact Protocol",
    title: "Substation Electrical De-energization Matrix",
    action:
      "Isolate vulnerable 11kV transformers in predicted flood inundation polygons to prevent electrocution & grid surge.",
    authority: "State Power Distribution Corp",
    priority: "Critical",
    completed: false,
  },
  {
    id: "sop-4",
    phase: "Phase 2: Imminent Impact Protocol",
    title: "Hospital Oxygen, ICU Power & Generator Fuel Reserves",
    action:
      "Inspect dedicated 72-hour diesel reserves and ensure emergency triage units are moved above ground floor.",
    authority: "Directorate of Health Services",
    priority: "Critical",
    completed: false,
  },
  {
    id: "sop-5",
    phase: "Phase 3: Post-Impact Resilience",
    title: "Drinking Water Tanker Deployment & Water Purification Tablets",
    action:
      "Mobilize 50,000 halogen tablets and 40 mobile tanker units to designated community relief shelters.",
    authority: "Public Health Engineering Dept (PHED)",
    priority: "High",
    completed: false,
  },
  {
    id: "sop-6",
    phase: "Phase 3: Post-Impact Resilience",
    title: "National Highway Debris Clearing & Heavy Earthmover Escort",
    action:
      "Position JCB earthmovers at vulnerable ghat passes to clear mudslides within 45 minutes of occurrence.",
    authority: "National Highways Authority of India (NHAI)",
    priority: "Medium",
    completed: false,
  },
];
