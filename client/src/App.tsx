import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { Navbar } from './layouts/Navbar';
import { Footer } from './layouts/Footer';
import { AppRoutes } from './routes/AppRoutes';
import { Toast } from './components/Toast';

const AppContent: React.FC = () => {
  const [darkMode, setDarkMode] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' } | null>(null);

  // Sync dark mode class with HTML tag
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleShowToast = (message: string, type: 'success' | 'info') => {
    setToast({ message, type });
  };

  return (
    <Router>
      <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
        darkMode ? 'bg-dark-950 text-dark-50' : 'bg-zinc-50 text-zinc-900'
      }`}>
        {/* Header Navigation */}
        <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

        {/* Dynamic Route Pages */}
        <div className="flex-grow">
          <AppRoutes darkMode={darkMode} onShowToast={handleShowToast} />
        </div>

        {/* Global Footer */}
        <Footer darkMode={darkMode} />

        {/* Custom animated Toast portal notifications */}
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </Router>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
