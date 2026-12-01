import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteMode, MODES } from '../contexts/SiteModeContext';
import { FiSettings, FiX, FiZap, FiEye, FiType, FiActivity, FiLayers } from 'react-icons/fi';
import './SiteModeSwitcher.css';

export const SiteModePanel = ({ inline = false, onClose }) => {
  const { mode, setMode, a11y, toggleA11y } = useSiteMode();

  const modes = [
    { key: MODES.BETA,         icon: <FiActivity size={16} />, label: 'Default (Modern)', desc: 'Swiss editorial & interactive GSAP experience' },
    { key: MODES.NORMAL,       icon: <FiLayers size={16} />,   label: 'OG Legacy',        desc: 'Original classic portfolio layout' },
    { key: MODES.EXPERIMENTAL, icon: <FiZap size={16} />,      label: 'Experimental Lab', desc: 'Bleeding-edge lab & visualizers' },
  ];

  const accessibilitySettings = [
    { key: 'reducedMotion',   icon: <FiEye size={14} />,  label: 'Reduced Motion' },
    { key: 'highReadability', icon: <FiType size={14} />, label: 'High Readability' },
  ];

  return (
    <div className={`smp-content ${inline ? 'smp-inline' : ''}`}>
      <div className="smp-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="smp-label">SITE MODE</span>
        </div>
        {onClose && (
          <button
            className="smp-close-btn"
            onClick={onClose}
            aria-label="Close site mode panel"
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 0 }}
          >
            <FiX size={18} />
          </button>
        )}
      </div>

      <div className="smp-modes">
        {modes.map((m) => (
          <button
            key={m.key}
            className={`smp-mode-btn ${mode === m.key ? 'smp-active' : ''}`}
            onClick={() => setMode(m.key)}
          >
            <span className="smp-mode-icon">{m.icon}</span>
            <div className="smp-mode-text">
              <span className="smp-mode-label">{m.label}</span>
              <span className="smp-mode-desc">{m.desc}</span>
            </div>
          </button>
        ))}
      </div>

      <div className="smp-divider" />
      <div className="smp-header">
        <span className="smp-label">ACCESSIBILITY</span>
      </div>
      <div className="smp-a11y">
        {accessibilitySettings.map((f) => (
          <button
            key={f.key}
            className={`smp-a11y-btn ${a11y[f.key] ? 'smp-a11y-active' : ''}`}
            onClick={() => toggleA11y(f.key)}
          >
            {f.icon}
            <span>{f.label}</span>
            <span className="smp-toggle-dot" />
          </button>
        ))}
      </div>
    </div>
  );
};

const SiteModeSwitcher = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setIsOpen(prev => !prev);
    window.addEventListener('toggle-site-mode', handleToggle);
    return () => window.removeEventListener('toggle-site-mode', handleToggle);
  }, []);

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        className="site-mode-fab"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{ rotate: isOpen ? 135 : 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        title="Site Mode Switcher"
        aria-label="Open Site Mode Switcher"
      >
        {isOpen ? <FiX size={20} /> : <FiSettings size={20} />}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="site-mode-panel"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <SiteModePanel onClose={() => setIsOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default SiteModeSwitcher;
