"""
CRISISCHAIN AI - Disaster Intelligence & Cascading Failure Engine
Implements causal multi-hazard dependency trees, nonlinear propagation probability
calculations, vulnerability scoring, and NDMA-aligned operational protocols.
"""

from typing import Dict, List, Any, Literal, Optional
from pydantic import BaseModel

class SimulationRequest(BaseModel):
    rainfall_mm_hr: float = 25.0
    wind_speed_kph: float = 30.0
    soil_saturation_pct: float = 60.0
    reservoir_fill_pct: float = 70.0
    location_name: Optional[str] = "Selected District"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    scenario_type: Optional[Literal["cloudburst", "cyclone", "slope_instability"]] = None

class CascadeNode(BaseModel):
    id: str
    stage: int
    title: str
    category: str
    probability: int
    severity: str
    time_to_impact_hours: float
    description: str
    status: str

class CascadeResponse(BaseModel):
    threat_score: int
    alert_level: str
    primary_trigger: str
    est_exposure_population: int
    time_to_first_breach_hours: float
    nodes: List[CascadeNode]
    critical_infrastructures: List[Dict[str, Any]]
    recommendations: List[str]

def evaluate_cascading_failure(sim: SimulationRequest) -> CascadeResponse:
    rain = sim.rainfall_mm_hr
    wind = sim.wind_speed_kph
    soil = sim.soil_saturation_pct
    reservoir = sim.reservoir_fill_pct

    # Step 1: Probability of Primary Meteorological Inundation
    # Rain > 50 mm/h represents high flash-flood trigger
    p_primary = min(100, int(rain * 0.75 + soil * 0.25))

    # Step 2: Secondary Hydrological / Slope Failure
    # If soil is waterlogged (>80%) or reservoir > 90%, slope failure & river swell surge
    p_secondary = min(100, int(p_primary * 0.60 + reservoir * 0.40))

    # Step 3: Infrastructure Breaches (Substations, Bridges, Roads)
    # Wind shear adds structural treefall and transmission line snap
    p_infra = min(100, int(p_secondary * 0.65 + wind * 0.35))

    # Step 4: Civil Lifeline Disruption (Hospitals, Potable Water, Telecommunications)
    p_lifeline = min(100, int(p_infra * 0.85))

    # Composite Threat Score (0 to 100)
    threat_score = min(100, int((p_primary * 0.35) + (p_secondary * 0.30) + (p_infra * 0.20) + (p_lifeline * 0.15)))

    # Determine NDMA Alert Level
    if threat_score >= 75:
        alert_level = "CRITICAL (RED ALERT)"
        est_pop = 520000
    elif threat_score >= 50:
        alert_level = "ELEVATED (ORANGE ALERT)"
        est_pop = 165000
    elif threat_score >= 35:
        alert_level = "MODERATE (YELLOW ALERT)"
        est_pop = 42000
    else:
        alert_level = "NORMAL (GREEN ADVISORY)"
        est_pop = 8500

    scenario_triggers = {
        "cloudburst": "Illustrative heavy-rainfall and urban inundation stress scenario",
        "cyclone": "Illustrative extreme-wind and coastal-storm stress scenario",
        "slope_instability": "Illustrative rainfall and slope-instability stress scenario",
    }
    primary_trigger = scenario_triggers.get(
        sim.scenario_type,
        "Atmospheric Variables Within Engineered Drainage Thresholds" if threat_score < 35
        else "Intense Localized Atmospheric Convergence" if threat_score < 50
        else "Severe Monsoon Downpour & Sluice Gate Surcharge" if threat_score < 75
        else "Catastrophic Cloudburst / Extreme Flood Inundation"
    )

    # Calculated Time-to-Impact
    t_breach = max(0.5, round(16.0 - (rain / 12.0 + reservoir / 25.0), 1))

    nodes = [
        CascadeNode(
            id="node-1",
            stage=1,
            title="Surface Water Surcharge & Gravity Drain Saturation",
            category="Atmospheric / Hydrological Inception",
            probability=p_primary,
            severity="CRITICAL" if p_primary > 70 else "WARNING" if p_primary > 40 else "NORMAL",
            time_to_impact_hours=0.5,
            description=f"Rainfall rate ({rain} mm/h) exceeds natural ground absorption rate by {max(10, int(rain*2.2))}%.",
            status="TRIGGERED" if p_primary > 50 else "STABLE"
        ),
        CascadeNode(
            id="node-2",
            stage=2,
            title=(
                "Coastal Flooding & Storm Impact"
                if sim.scenario_type == "cyclone"
                else "Slope Instability & Potential Road Disruption"
                if sim.scenario_type == "slope_instability"
                else "Urban Lowland Inundation & Basin Stagnation"
                if sim.scenario_type == "cloudburst"
                else "Riverine Embankment Backflow & Slope Debris Flow"
                if soil > 75
                else "Urban Lowland Inundation & Basin Stagnation"
            ),
            category="Geotechnical & Hydrological Propagation",
            probability=p_secondary,
            severity="CRITICAL" if p_secondary > 70 else "WARNING" if p_secondary > 40 else "NORMAL",
            time_to_impact_hours=t_breach,
            description=f"Reservoir fill at {reservoir}%. Hydrological head pressure stresses earthen bunds and culverts.",
            status="TRIGGERED" if p_secondary > 55 else "WATCH"
        ),
        CascadeNode(
            id="node-3",
            stage=3,
            title="Power Grid Substation Inundation & Highway Chokepoints",
            category="Physical Infrastructure Exposure",
            probability=p_infra,
            severity="CRITICAL" if p_infra > 65 else "WARNING" if p_infra > 40 else "NORMAL",
            time_to_impact_hours=round(t_breach + 2.5, 1),
            description=f"High wind gust ({wind} km/h) combined with standing floodwaters risks de-energizing regional 11kV transformers.",
            status="VULNERABLE" if p_infra > 50 else "OPERATIONAL"
        ),
        CascadeNode(
            id="node-4",
            stage=4,
            title="Emergency Medical Facility Grid Strain & Water Line Contamination",
            category="Humanitarian Lifeline Impact",
            probability=p_lifeline,
            severity="CRITICAL" if p_lifeline > 65 else "WARNING" if p_lifeline > 40 else "NORMAL",
            time_to_impact_hours=round(t_breach + 6.0, 1),
            description="Municipal water filtration backwash suspended. Backup diesel generators required for district hospitals.",
            status="STANDBY" if p_lifeline > 45 else "SECURE"
        )
    ]

    critical_infrastructures = [
        {
            "name": "Upstream Hydro Spillway & Gates",
            "type": "Hydrological Control",
            "risk_level": "High" if reservoir > 85 else "Medium" if reservoir > 65 else "Low",
            "action": "Open secondary gates by 15% to buffer peak runoff" if reservoir > 80 else "Continuous level telemetry"
        },
        {
            "name": "Regional 400kV Grid Substation",
            "type": "Electrical Power",
            "risk_level": "Critical" if p_infra > 70 else "Medium",
            "action": "Erect flood barricades and stage submersible dewatering pumps"
        },
        {
            "name": "District Civil Hospital & ICU",
            "type": "Medical Facility",
            "risk_level": "Elevated" if p_lifeline > 60 else "Safe",
            "action": "Verify 72-hour diesel reserves for oxygen generators"
        },
        {
            "name": "Arterial National Highway & Flyovers",
            "type": "Evacuation Route",
            "risk_level": "High" if p_secondary > 65 else "Low",
            "action": "Deploy traffic police at low-lying underpasses to prevent vehicular entrapment"
        }
    ]

    recommendations = [
        f"Activate District Emergency Operations Center (DEOC) for {sim.location_name}.",
        "Issue citizen mobile alerts regarding low-lying underpass closures.",
        "Stage 2 NDRF quick-response teams with inflatable Zodiac rescue crafts.",
        "Maintain minimum 3-meter safety margin below dam crest level."
    ]

    return CascadeResponse(
        threat_score=threat_score,
        alert_level=alert_level,
        primary_trigger=primary_trigger,
        est_exposure_population=est_pop,
        time_to_first_breach_hours=t_breach,
        nodes=nodes,
        critical_infrastructures=critical_infrastructures,
        recommendations=recommendations
    )
