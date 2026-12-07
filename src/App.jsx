import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminLayout from './layout/AdminLayout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import HeroSlider from './pages/HeroSlider.jsx';
import Infrastructure from './pages/Infrastructure.jsx';
import PageBanners from './pages/PageBanners.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/hero-slider" element={<HeroSlider />} />
        <Route path="/infrastructure" element={<Infrastructure />} />
        <Route path="/page-banners" element={<PageBanners />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
