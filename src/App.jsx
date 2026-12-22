import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import FrontPage from './pages/FrontPage';
import ThemeSelectionPage from './pages/ThemeSelectionPage';
import PhotoboothPage from './pages/PhotoboothPage';
import DecoratePage from './pages/DecoratePage';
import DownloadPage from './pages/DownloadPage';
import SingleStripPage from './pages/SingleStripPage';
import GalleryPage from './pages/GalleryPage';

/**
 * Main Application Router
 * Configures the kiosk photobooth navigation flow:
 * / -> /themes -> /booth -> /design -> /download
 * Plus community / backend-practice preview routes:
 * /strip/:id -> View a single strip
 * /gallery -> Public strip gallery
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FrontPage />} />
        <Route path="/themes" element={<ThemeSelectionPage />} />
        <Route path="/booth" element={<PhotoboothPage />} />
        <Route path="/design" element={<DecoratePage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/strip/:id" element={<SingleStripPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
