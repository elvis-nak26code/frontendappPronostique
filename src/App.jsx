import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext.jsx';
import { PublicLayout } from './components/Layout.jsx';
import { Loading } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import MatchesPage from './pages/Matches.jsx';
import MatchDetail from './pages/MatchDetail.jsx';
import { PredictionDetail, PredictionsPage } from './pages/Predictions.jsx';
import { CouponDetail, CouponsPage } from './pages/Coupons.jsx';
import { About, Contact, Legal, NotFound } from './pages/Informational.jsx';

// Chargement à la demande : les graphiques et l'administration ne pèsent pas sur l'accueil.
const Statistics = lazy(() => import('./pages/Statistics.jsx'));
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'));
const AdminLogin = lazy(() => import('./admin/AdminLogin.jsx'));
const AdminDashboard = lazy(() => import('./admin/AdminDashboard.jsx'));
const ResourcePage = lazy(() => import('./admin/ResourcePage.jsx'));
const History = lazy(() => import('./admin/History.jsx'));
const SettingsPage = lazy(() => import('./admin/SettingsPage.jsx'));
const ApiConfig = lazy(() => import('./admin/ApiConfig.jsx'));
const Logs = lazy(() => import('./admin/Logs.jsx'));

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Suspense fallback={<Loading label="Chargement de la page..." />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="live" element={<MatchesPage mode="live" />} />
              <Route path="matchs" element={<MatchesPage mode="upcoming" />} />
              <Route path="resultats" element={<MatchesPage mode="results" />} />
              <Route path="match/:id" element={<MatchDetail />} />
              <Route path="pronostics" element={<PredictionsPage />} />
              <Route path="pronostics/:id" element={<PredictionDetail />} />
              <Route path="coupons" element={<CouponsPage />} />
              <Route path="coupons/:id" element={<CouponDetail />} />
              <Route path="statistiques" element={<Statistics />} />
              <Route path="a-propos" element={<About />} />
              <Route path="contact" element={<Contact />} />
              <Route path="mentions-legales" element={<Legal />} />
              <Route path="*" element={<NotFound />} />
            </Route>

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="pronostics" element={<ResourcePage resource="predictions" />} />
              <Route path="coupons" element={<ResourcePage resource="coupons" />} />
              <Route path="resultats" element={<History />} />
              <Route path="promotions" element={<ResourcePage resource="promotions" />} />
              <Route path="championnats" element={<ResourcePage resource="competitions" />} />
              <Route path="sports" element={<ResourcePage resource="sports" />} />
              <Route path="parametres" element={<SettingsPage />} />
              <Route path="api" element={<ApiConfig />} />
              <Route path="administrateurs" element={<ResourcePage resource="admins" />} />
              <Route path="journal" element={<Logs />} />
              <Route path="*" element={<AdminDashboard />} />
            </Route>
          </Routes>
        </Suspense>
      </AppProvider>
    </BrowserRouter>
  );
}
