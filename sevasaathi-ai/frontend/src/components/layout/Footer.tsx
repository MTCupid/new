import React from 'react';
import { ShieldCheck, Info } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="footer" style={{
      marginTop: 'auto',
      backgroundColor: 'var(--color-surface)',
      borderTop: '1px solid var(--color-border)',
      padding: '24px',
      fontSize: '12px',
      color: 'var(--color-text-secondary)',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      textAlign: 'center'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span>© 2026 SevaSaathi AI.</span>
        <span>•</span>
        <a href="#about" style={{ color: 'var(--color-text-secondary)' }}>About Platform</a>
        <span>•</span>
        <a href="#privacy" style={{ color: 'var(--color-text-secondary)' }}>Privacy Policy</a>
        <span>•</span>
        <a href="#accessibility" style={{ color: 'var(--color-text-secondary)' }}>Accessibility Statement</a>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: 'var(--color-text-muted)', fontSize: '11px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <ShieldCheck size={14} /> National e-Governance Standards Compliant (Demo)
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Info size={14} /> AI guidance does not constitute legal eligibility guarantees.
        </span>
      </div>
    </footer>
  );
};
export default Footer;
