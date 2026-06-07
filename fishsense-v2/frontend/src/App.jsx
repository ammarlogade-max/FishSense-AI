import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/UI/Navbar';
import HomePage       from './pages/HomePage';
import MapPage        from './pages/MapPage';
import SpotPage       from './pages/SpotPage';
import SpeciesPage    from './pages/SpeciesPage';
import WaterAnalyzer  from './pages/WaterAnalyzer';
import DashboardPage  from './pages/DashboardPage';
import JournalPage    from './pages/JournalPage';
import CommunityPage  from './pages/CommunityPage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';

const Private = ({ children }) => {
  const token = localStorage.getItem('fs_token');
  return token ? children : <Navigate to="/login" replace />;
};

export default function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#091724', color: '#d4eaf8', border: '1px solid #1a3550', fontFamily: 'DM Sans, sans-serif' },
          success: { iconTheme: { primary: '#00ff88', secondary: '#000' } },
          error:   { iconTheme: { primary: '#ff3d5a', secondary: '#000' } },
        }}
      />
      <Navbar />
      <Routes>
        <Route path="/"         element={<HomePage />} />
        <Route path="/map"      element={<MapPage />} />
        <Route path="/spot"     element={<SpotPage />} />
        <Route path="/species"  element={<SpeciesPage />} />
        <Route path="/water"    element={<WaterAnalyzer />} />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/dashboard"  element={<Private><DashboardPage /></Private>} />
        <Route path="/journal"    element={<Private><JournalPage /></Private>} />
        <Route path="/community"  element={<Private><CommunityPage /></Private>} />
        <Route path="*"           element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
