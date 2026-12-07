import { motion, useReducedMotion } from 'framer-motion';
import {
    Activity,
    ArrowDown,
    ArrowLeft,
    BellRing,
    Bot,
    CloudSun,
    Database,
    Layers3,
    MapPinned,
    Radio,
    Route,
    ShieldCheck,
    Waves,
    Wind,
} from 'lucide-react';
import './About.css';

const capabilities = [
    {
        title: 'Weather Intelligence',
        description: 'Explore available weather observations and forecasts, including rainfall and atmospheric pressure charts.',
        icon: CloudSun,
        tab: 'weather-intelligence',
        tone: 'cyan',
    },
    {
        title: 'Disaster Intelligence Map',
        description: 'Inspect monitored locations, incident markers, and available geographical hazard information.',
        icon: MapPinned,
        tab: 'intelligence-map',
        tone: 'blue',
    },
    {
        title: 'Cascading Hazard Analysis',
        description: 'Explore how an initial hazard may contribute to secondary hazards and downstream consequences.',
        icon: Waves,
        tab: 'command-center',
        tone: 'purple',
    },
    {
        title: 'Scenario Simulation',
        description: "Adjust supported environmental conditions and examine how the application's risk assessment changes.",
        icon: Activity,
        tab: 'cascade-simulator',
        tone: 'blue',
    },
    {
        title: 'AI Disaster Assistant',
        description: 'Ask questions about available incident information, scenario results, risk factors, and preventive considerations.',
        icon: Bot,
        tab: 'weather-intelligence',
        tone: 'purple',
    },
    {
        title: 'Alerts and Preventive Actions',
        description: 'Review risk classifications, available alert information, and structured preventive-action checklists.',
        icon: ShieldCheck,
        tab: 'preventive-actions',
        tone: 'cyan',
    },
];

const workflow = [
    ['01', 'DETECT', 'Collect or access available disaster-related information.', Radio],
    ['02', 'ANALYZE', 'Examine observations and contributing hazard factors.', Activity],
    ['03', 'PREDICT', 'Assess potential downstream hazards using available rules or models.', Waves],
    ['04', 'SIMULATE', 'Explore hypothetical conditions through the scenario engine.', Layers3],
    ['05', 'PLAN', 'Review preventive-action recommendations.', ShieldCheck],
    ['06', 'ALERT', 'Present risk-related alerts according to implemented logic.', BellRing],
    ['07', 'MONITOR', 'Review available information and reassess with updated inputs.', Wind],
];

const stack = [
    {
        group: 'Frontend',
        detail: 'User interface and interactive views',
        items: ['React 19', 'Vite 7', 'Recharts', 'Framer Motion', 'Lucide'],
        icon: Layers3,
    },
    {
        group: 'Backend',
        detail: 'API and application services',
        items: ['Python', 'FastAPI', 'Pydantic'],
        icon: Route,
    },
    {
        group: 'Weather and Data',
        detail: 'Connected weather data and visualization',
        items: ['Open-Meteo API', 'Hourly forecast fields'],
        icon: CloudSun,
    },
    {
        group: 'AI and Analytics',
        detail: 'Provider-backed assistant and implemented models',
        items: ['Optional Groq / OpenAI-compatible API', 'Rule-based fallback', 'Python cascade engine', 'Illustrative scenarios'],
        icon: Bot,
    },
];

const About = ({ onNavigate }) => {
    const reduceMotion = useReducedMotion();
    const reveal = reduceMotion ? {} : { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.16 }, transition: { duration: 0.45 } };

    const exploreCapabilities = () => {
        document.getElementById('about-capabilities')?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
    };

    return (
        <div className="about-page">
            <section className="about-hero" aria-labelledby="about-title">
                <div className="about-hero-grid" aria-hidden="true" />
                <div className="about-orbit about-orbit-one" aria-hidden="true"><span /><span /><span /></div>
                <div className="about-orbit about-orbit-two" aria-hidden="true"><span /><span /></div>
                <div className="about-hero-content">
                    <div className="about-eyebrow"><span className="about-live-dot" />ABOUT CRISISCHAIN AI</div>
                    <h1 id="about-title">Understanding Disasters.<br /><span>Connecting the Dots.</span><br />Enabling Prevention.</h1>
                    <p className="about-hero-description">CRISISCHAIN AI is an AI-assisted disaster-intelligence platform designed to connect weather information, hazard analysis, cascading-risk simulation, and preventive planning in one unified interface.</p>
                    <p className="about-tagline">From Detection to Preventive Action.</p>
                    <div className="about-hero-actions">
                        <button className="about-primary-button" type="button" onClick={exploreCapabilities}>Explore Capabilities <ArrowDown size={16} /></button>
                        <button className="about-quiet-button" type="button" onClick={() => onNavigate('command-center')}><ArrowLeft size={15} /> Return to Command Center</button>
                    </div>
                </div>
                <div className="about-hero-index" aria-hidden="true"><span>FIELD NOTES</span><strong>01 — 07</strong><small>CONNECTED INTELLIGENCE</small></div>
            </section>

            <section className="about-intro about-section" aria-labelledby="about-what-title">
                <motion.div {...reveal} className="about-section-heading">
                    <span className="about-kicker">THE IDEA</span>
                    <h2 id="about-what-title">One Incident Can<br /><span>Trigger Another.</span></h2>
                </motion.div>
                <motion.div {...reveal} className="about-intro-copy">
                    <p>Natural disasters can interact and create cascading consequences. For example, prolonged rainfall may contribute to slope instability, which may lead to a landslide and potentially affect rivers, roads, or downstream communities.</p>
                    <p>CRISISCHAIN AI brings available weather information, hazard relationships, risk assessments, scenario simulation, and AI-assisted analysis together to help users explore these potential connections and consider preventive actions.</p>
                    <div className="about-prototype-note"><ShieldCheck size={17} /><span>A decision-support prototype. Outputs depend on available data and implemented models.</span></div>
                </motion.div>
            </section>

            <section id="about-capabilities" className="about-capabilities about-section" aria-labelledby="about-capabilities-title">
                <motion.div {...reveal} className="about-section-title-row">
                    <div><span className="about-kicker">PLATFORM CAPABILITIES</span><h2 id="about-capabilities-title">Intelligence Across the<br /><span>Disaster Lifecycle</span></h2></div>
                    <span className="about-section-count">06 MODULES</span>
                </motion.div>
                <div className="about-capability-grid">
                    {capabilities.map((item, index) => {
                        const Icon = item.icon;
                        return (
                            <motion.button {...reveal} custom={index} key={item.title} type="button" className={`about-capability-card tone-${item.tone}`} onClick={() => onNavigate(item.tab)} aria-label={`Open ${item.title}`}>
                                <div className="about-card-top"><span className="about-icon-frame"><Icon size={20} /></span><span className="about-card-index">0{index + 1}</span></div>
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>
                                <span className="about-card-link">Open module <span aria-hidden="true">↗</span></span>
                            </motion.button>
                        );
                    })}
                </div>
            </section>

            <section className="about-workflow about-section" aria-labelledby="about-workflow-title">
                <motion.div {...reveal} className="about-section-title-row">
                    <div><span className="about-kicker">A CONNECTED PROCESS</span><h2 id="about-workflow-title">From Detection to<br /><span>Preventive Action</span></h2></div>
                    <p className="about-side-caption">A practical sequence for exploring information, models, and response planning.</p>
                </motion.div>
                <div className="about-workflow-list">
                    {workflow.map(([number, title, description, Icon], index) => (
                        <motion.div {...reveal} key={number} className="about-workflow-step" style={{ '--step-index': index }}>
                            <div className="about-step-marker"><span>{number}</span><Icon size={17} /></div>
                            <div className="about-step-copy"><strong>{title}</strong><p>{description}</p></div>
                        </motion.div>
                    ))}
                </div>
            </section>

            <section className="about-stack about-section" aria-labelledby="about-stack-title">
                <motion.div {...reveal} className="about-section-title-row">
                    <div><span className="about-kicker">UNDER THE HOOD</span><h2 id="about-stack-title">Built with Modern<br /><span>Technology</span></h2></div>
                    <p className="about-side-caption">A transparent view of the tools and integrations present in this project.</p>
                </motion.div>
                <div className="about-stack-grid">
                    {stack.map((group) => {
                        const Icon = group.icon;
                        return <motion.article {...reveal} key={group.group} className="about-stack-card"><div className="about-stack-heading"><span className="about-icon-frame"><Icon size={18} /></span><div><h3>{group.group}</h3><p>{group.detail}</p></div></div><div className="about-badges">{group.items.map((item) => <span className="about-tech-badge" key={item}>{item}</span>)}</div></motion.article>;
                    })}
                </div>
                <p className="about-stack-caveat"><Database size={14} /> The India map is a custom SVG projection. The assistant uses a hosted model only when configured; otherwise it falls back to rule-based responses. Scenario outputs come from the existing rules-based engine.</p>
            </section>

            <section className="about-vision about-section" aria-labelledby="about-vision-title">
                <motion.div {...reveal} className="about-vision-panel">
                    <div className="about-vision-mark"><Waves size={25} /></div>
                    <div><span className="about-kicker">PROJECT VISION</span><h2 id="about-vision-title">Built for Better-Informed Decisions</h2><p>CRISISCHAIN AI aims to help users understand relationships between hazards, inspect contributing factors, explore scenarios, and organize preventive actions.</p><div className="about-vision-disclaimer">Risk assessments and simulation outputs depend on the available information and the models implemented. Demonstration scenarios are illustrative and are not validated emergency forecasts.</div></div>
                </motion.div>
            </section>

            <section className="about-signoff" aria-label="Project signature">
                <div className="about-signoff-rule" />
                <p className="about-made">Made with <span className="about-heart" aria-label="love">❤️</span> by <strong>Prabhat Singh</strong></p>
                <h2>CRISISCHAIN AI</h2>
                <p className="about-signoff-tagline">From Detection to Preventive Action.</p>
                <p className="about-signoff-note">Designed to explore how connected intelligence can support better disaster preparedness.</p>
                <button className="about-quiet-button" type="button" onClick={() => onNavigate('command-center')}><ArrowLeft size={15} /> Back to the Command Center</button>
            </section>
        </div>
    );
};

export default About;
