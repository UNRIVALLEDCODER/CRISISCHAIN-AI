import { motion } from 'framer-motion';
import { Activity, AlertOctagon, CloudSun, Cpu, Moon, Radio, ShieldAlert, Sun } from 'lucide-react';

const MotionHeader = motion.header;

const MODULE_DESCRIPTIONS = {
    'command-center': 'Unified situational awareness, active multi-hazard indices, and infrastructure exposure monitoring.',
    'intelligence-map': 'Interactive state and district boundaries with configured regional references and simulated incident markers.',
    'cascade-simulator': 'Agentic what-if stress-testing engine simulating primary atmospheric triggers into cascading infrastructural failures.',
    'alert-center': 'NDMA-aligned early warnings, real-time threshold breaches, and actionable evacuation guidance.',
    'weather-intelligence': 'Live hyper-local weather telemetry, 700+ Indian districts search, and atmospheric parameters.',
    'preventive-actions': 'Standard Operating Procedures (SOPs) and tactical checklist for NDRF, SDRF, and civil authorities.',
    'data-sources': 'Transparency monitor distinguishing genuinely connected APIs (Open-Meteo) from simulated disaster models.',
    about: 'A guide to the platform, its capabilities, technology, and limitations.'
};

const Header = ({ activeTab = 'command-center', threatAssessment, theme = 'light', onToggleTheme, atmosphereMode = 'auto', onAtmosphereModeChange }) => {
    const currentDesc = MODULE_DESCRIPTIONS[activeTab] || 'Disaster Intelligence & Early Warning System';
    const threatLevel = threatAssessment?.threatLevel || 'MODERATE';
    const threatColor = threatAssessment?.color || 'var(--color-accent-warning)';

    return (
        <MotionHeader
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            style={{ marginBottom: 'var(--spacing-sm)', position: 'relative' }}
        >
            <div className="app-status-ribbon">
                <div className="app-status-group">
                    <div className="app-status-item app-status-healthy"><span className="app-status-dot" />SYSTEM OPERATIONAL</div>
                    <div className="app-status-item"><Radio size={14} /><span>LIVE TELEMETRY: <strong>CONNECTED (Open-Meteo)</strong></span></div>
                    <div className="app-status-item app-status-ai"><Cpu size={13} /><span>AGENTIC REASONING ACTIVE</span></div>
                </div>
                <div className="app-status-meta">
                    <div className="app-status-item app-status-demo"><AlertOctagon size={13} /><span>DISASTER CASCADE MODELS: DEMO / SIMULATED</span></div>
                    <div className="app-alert-level" style={{ '--alert-color': threatColor }}>NATIONAL ALERT LEVEL: {threatLevel}</div>
                    <label className="atmosphere-control" htmlFor="atmosphere-mode">
                        <CloudSun size={15} aria-hidden="true" />
                        <span className="atmosphere-control-label">Atmosphere</span>
                        <select
                            id="atmosphere-mode"
                            value={atmosphereMode}
                            onChange={(event) => onAtmosphereModeChange(event.target.value)}
                            aria-label="Atmospheric background mode"
                        >
                            <option value="auto">Auto showcase</option>
                            <option value="sunny">Sunny</option>
                            <option value="rain">Rain</option>
                            <option value="wind">Cyclone winds</option>
                            <option value="off">Off</option>
                        </select>
                    </label>
                    <button
                        className="theme-toggle"
                        type="button"
                        onClick={onToggleTheme}
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                        aria-pressed={theme === 'dark'}
                        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                    >
                        {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
                        <span>{theme === 'dark' ? 'Light' : 'Dark'} mode</span>
                    </button>
                </div>
            </div>

            <div className="app-brand-block">
                <div className="app-brand-title">
                    <ShieldAlert size={30} color="var(--color-accent-primary)" strokeWidth={2.1} aria-hidden="true" />
                    <h1 className="text-gradient">CRISISCHAIN AI</h1>
                </div>
                <p className="app-brand-description">Agentic AI-Based System for Predicting and Managing Cascading Natural Disasters</p>
                <p className="app-brand-tagline">From Detection to Preventive Action</p>
                <div className="app-module-description">
                    <Activity size={14} color="var(--color-accent-primary)" aria-hidden="true" />
                    <span><strong>{activeTab.replaceAll('-', ' ')}:</strong> {currentDesc}</span>
                </div>
            </div>
        </MotionHeader>
    );
};

export default Header;