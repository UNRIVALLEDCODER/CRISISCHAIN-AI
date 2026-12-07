import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  CloudRain,
  Database,
  Info,
  LayoutDashboard,
  Map,
  ShieldCheck
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'command-center', label: 'Command Center', icon: LayoutDashboard, badge: 'Overview' },
  { id: 'intelligence-map', label: 'Intelligence Map', icon: Map, badge: 'Geospatial' },
  { id: 'cascade-simulator', label: 'Cascade Simulator', icon: Activity, badge: 'Simulation' },
  { id: 'alert-center', label: 'Alert Center', icon: AlertTriangle, badge: 'Early Warning' },
  { id: 'weather-intelligence', label: 'Weather Intelligence', icon: CloudRain, badge: 'Live Telemetry' },
  { id: 'preventive-actions', label: 'Preventive Actions', icon: ShieldCheck, badge: 'SOPs' },
  { id: 'data-sources', label: 'Data Sources', icon: Database, badge: 'Feeds' },
  { id: 'about', label: 'About', icon: Info, badge: 'Project' },
];

const Navigation = ({ activeTab, onSelectTab, alertCount = 2 }) => {
  return (
    <nav
      aria-label="Main navigation"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: '4px',
        padding: '6px',
        background: 'var(--surface-elevated)',
        backdropFilter: 'blur(10px)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--glass-border)',
        marginBottom: 'var(--spacing-lg)',
        flexWrap: 'nowrap',
        overflowX: 'auto',
        overflowY: 'hidden',
        scrollbarWidth: 'thin',
        boxShadow: 'var(--glass-shadow)',
        position: 'sticky',
        top: '10px',
        zIndex: 50
      }}
    >
      {NAV_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        const IconComponent = item.icon;

        return (
          <motion.button
            key={item.id}
            onClick={() => onSelectTab(item.id)}
            aria-current={isActive ? 'page' : undefined}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            title={item.badge}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '7px',
              padding: '9px 10px',
              borderRadius: 'var(--radius-md)',
              background: isActive ? 'var(--nav-active-background)' : 'transparent',
              border: isActive
                ? '1px solid var(--nav-active-border)'
                : '1px solid transparent',
              color: isActive ? 'var(--nav-active-text)' : 'var(--text-secondary)',
              fontWeight: isActive ? '650' : '500',
              fontSize: '0.82rem',
              whiteSpace: 'nowrap',
              flex: '0 0 auto',
              cursor: 'pointer',
              position: 'relative',
              transition: 'background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease',
              boxShadow: 'none'
            }}
          >
            <IconComponent
              size={16}
              color={isActive ? 'var(--color-accent-primary)' : 'var(--text-muted)'}
              strokeWidth={isActive ? 2.5 : 2}
            />
            <span>{item.label}</span>

            {item.id === 'alert-center' && alertCount > 0 && (
              <span
                style={{
                  background: 'color-mix(in srgb, var(--color-accent-danger), transparent 88%)',
                  color: 'var(--color-accent-danger)',
                  fontSize: '0.7rem',
                  fontWeight: '700',
                  padding: '1px 5px',
                  borderRadius: '8px',
                  border: '1px solid color-mix(in srgb, var(--color-accent-danger), transparent 68%)'
                }}
              >
                {alertCount}
              </span>
            )}

            {item.id === 'cascade-simulator' && (
              <span
                style={{
                  background: 'rgba(192, 132, 252, 0.2)',
                  color: 'var(--color-accent-tertiary)',
                  border: '1px solid rgba(192, 132, 252, 0.4)',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  letterSpacing: '0.5px'
                }}
              >
                SIM
              </span>
            )}
          </motion.button>
        );
      })}
    </nav>
  );
};

export default Navigation;
