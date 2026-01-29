import { NavLink, Outlet } from 'react-router-dom';

function Layout() {
    return (
        <div className="app-layout">
            <nav className="sidebar">
                <div className="sidebar-header">
                    <h1>📄 Auto Docs</h1>
                    <p>Automação de Documentos</p>
                </div>

                <ul className="nav-menu">
                    <li>
                        <NavLink to="/models" className={({ isActive }) => isActive ? 'active' : ''}>
                            <span className="nav-icon">📁</span>
                            Modelos
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/generate" className={({ isActive }) => isActive ? 'active' : ''}>
                            <span className="nav-icon">✨</span>
                            Gerar Documento
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/backup" className={({ isActive }) => isActive ? 'active' : ''}>
                            <span className="nav-icon">💾</span>
                            Backup
                        </NavLink>
                    </li>
                </ul>

                <div className="sidebar-footer">
                    <p>100% Offline</p>
                    <small>Dados salvos no navegador</small>
                </div>
            </nav>

            <main className="main-content">
                <Outlet />
            </main>
        </div>
    );
}

export default Layout;
