import React, { useState } from 'react';
import { X, Car, Home, MoreHorizontal } from 'lucide-react';

const tabs = [
  { id: 'cars', label: 'Coches', icon: Car },
  { id: 'houses', label: 'Casas', icon: Home },
  { id: 'more', label: 'Más', icon: MoreHorizontal }
];

export default function PropertiesMenu({ onClose }) {
  const [activeTab, setActiveTab] = useState('cars');

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.8)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: '#1a1a2e',
        borderRadius: '16px',
        width: '90%',
        maxWidth: '600px',
        maxHeight: '80vh',
        overflow: 'hidden'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 20px',
          borderBottom: '1px solid #333'
        }}>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '1.3rem' }}>Propiedades</h2>
          <button onClick={onClose} style={{
            background: 'none',
            border: 'none',
            color: '#888',
            cursor: 'pointer'
          }}>
            <X size={24} />
          </button>
        </div>

        <div style={{
          display: 'flex',
          borderBottom: '1px solid #333'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                flex: 1,
                padding: '12px',
                background: activeTab === tab.id ? '#2d2d44' : 'transparent',
                border: 'none',
                color: activeTab === tab.id ? '#4ade80' : '#888',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                borderBottom: activeTab === tab.id ? '2px solid #4ade80' : '2px solid transparent'
              }}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ padding: '20px', minHeight: '300px', color: '#888', textAlign: 'center' }}>
          {activeTab === 'cars' && <p>No tienes coches.</p>}
          {activeTab === 'houses' && <p>No tienes casas.</p>}
          {activeTab === 'more' && <p>Próximamente...</p>}
        </div>
      </div>
    </div>
  );
}
