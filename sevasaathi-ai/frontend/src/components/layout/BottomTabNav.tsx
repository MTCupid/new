import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, MessageSquare, ListTodo, FileText, User } from 'lucide-react';

export const BottomTabNav: React.FC = () => {
  const { t } = useTranslation();

  const tabs = [
    { path: '/', label: t('nav_home'), icon: <Home size={22} /> },
    { path: '/chat', label: t('nav_chat'), icon: <MessageSquare size={22} /> },
    { path: '/services', label: t('nav_services'), icon: <ListTodo size={22} /> },
    { path: '/complaints', label: t('nav_complaints'), icon: <FileText size={22} /> },
    { path: '/profile', label: t('nav_profile'), icon: <User size={22} /> },
  ];

  return (
    <nav className="bottom-tab-nav" style={{
      position: 'fixed',
      bottom: 0,
      left: 0,
      width: '100%',
      height: '65px',
      backgroundColor: 'var(--color-surface)',
      borderTop: '1px solid var(--color-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      zIndex: 100,
      boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
    }}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          style={({ isActive }) => ({
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '10px',
            fontWeight: 700,
            textDecoration: 'none',
            color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)',
            flex: 1,
            height: '100%',
            gap: '2px',
            transition: 'color 0.2s'
          })}
        >
          {({ isActive }) => (
            <>
              <span style={{ 
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                transform: isActive ? 'scale(1.08)' : 'scale(1)',
                transition: 'transform 0.1s'
              }}>
                {tab.icon}
              </span>
              <span style={{
                color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
              }}>{tab.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
export default BottomTabNav;
