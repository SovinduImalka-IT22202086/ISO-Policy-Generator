import React from 'react';

export default function Layout({ children }){
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F9FAFB' }}>
      <main style={{ padding: '1rem' }}>
        {children}
      </main>
    </div>
  );
}
