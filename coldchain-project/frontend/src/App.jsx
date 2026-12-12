import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastProvider';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ShipmentListPage from './pages/ShipmentListPage';
import ShipmentFormPage from './pages/ShipmentFormPage';
import ShipmentDetailPage from './pages/ShipmentDetailPage';
import ProductsPage from './pages/master/ProductsPage';
import BatchesPage from './pages/master/BatchesPage';
import FacilitiesPage from './pages/master/FacilitiesPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/shipments" element={<ShipmentListPage />} />
            <Route path="/shipments/new" element={<ShipmentFormPage />} />
            <Route path="/shipments/:id" element={<ShipmentDetailPage />} />
            <Route path="/master/products" element={<ProductsPage />} />
            <Route path="/master/batches" element={<BatchesPage />} />
            <Route path="/master/facilities" element={<FacilitiesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
