import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, LayoutDashboard, MessageSquare, ListTodo, Award, FileText, Settings, User } from 'lucide-react';

export const SidebarNav: React.FC = () => {
  const { t } = useTranslation();

  const menuItems = [
    { path: '/', label: t('nav_home'), icon: <Home size={20} /> },
    { path: '/dashboard', label: t('nav_dashboard'), icon: <LayoutDashboard size={20} /> },
    { path: '/chat', label: t('nav_chat'), icon: <MessageSquare size={20} /> },
    { path: '/services', label: t('nav_services'), icon: <ListTodo size={20} /> },
    { path: '/schemes', label: t('explore_schemes'), icon: <Award size={20} /> },
    { path: '/complaints', label: t('nav_complaints'), icon: <FileText size={20} /> },
    { path: '/profile', label: t('nav_profile'), icon: <User size={20} /> },
    { path: '/settings', label: t('nav_settings'), icon: <Settings size={20} /> },
  ];

  return (
    <aside className="sidebar-nav" style={{
      width: '260px',
      backgroundColor: 'var(--color-surface)',
      borderRight: '1px solid var(--color-border)',
      height: 'calc(100vh - 70px)',
      position: 'fixed',
      top: '70px',
      left: 0,
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 16px',
      zIndex: 90
    }}>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: 600,
              color: isActive ? '#FFFFFF' : 'var(--color-text-secondary)',
              backgroundColor: isActive ? 'var(--color-primary)' : 'transparent',
              transition: 'background-color 0.2s, color 0.2s'
            })}
            className="sidebar-link"
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Trust Badge at the bottom of the sidebar */}
      <div style={{
        marginTop: 'auto',
        padding: '16px',
        backgroundColor: 'var(--color-bg)',
        borderRadius: '12px',
        border: '1px dashed var(--color-border)',
        textAlign: 'center'
      }}>
        <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, margin: 0 }}>
          🔒 Secure Gov-Tech Connection
        </p>
        <span style={{ fontSize: '10px', color: 'var(--color-text-muted)' }}>
          Powered by SevaSaathi AI
        </span>
      </div>
    </aside>
  );
};
export default SidebarNav;
