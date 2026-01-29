import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import ModelsPage from './pages/ModelsPage';
import ConfigureFieldsPage from './pages/ConfigureFieldsPage';
import GeneratePage from './pages/GeneratePage';
import ExportImportPage from './pages/ExportImportPage';

function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Navigate to="/models" replace />} />
                    <Route path="models" element={<ModelsPage />} />
                    <Route path="models/:id/configure" element={<ConfigureFieldsPage />} />
                    <Route path="generate" element={<GeneratePage />} />
                    <Route path="backup" element={<ExportImportPage />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
