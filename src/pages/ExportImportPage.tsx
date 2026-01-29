import { useState, useRef } from 'react';
import { exportLibrary, importLibrary } from '../services/export';

function ExportImportPage() {
    const [exporting, setExporting] = useState(false);
    const [importing, setImporting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [replaceExisting, setReplaceExisting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    async function handleExport() {
        setExporting(true);
        setMessage(null);

        try {
            await exportLibrary();
            setMessage({ type: 'success', text: 'Biblioteca exportada com sucesso!' });
        } catch (err) {
            setMessage({
                type: 'error',
                text: err instanceof Error ? err.message : 'Erro ao exportar'
            });
        } finally {
            setExporting(false);
        }
    }

    async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;

        setImporting(true);
        setMessage(null);

        try {
            const count = await importLibrary(file, replaceExisting);
            setMessage({
                type: 'success',
                text: `${count} modelo(s) importado(s) com sucesso!`
            });

            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err) {
            setMessage({
                type: 'error',
                text: err instanceof Error ? err.message : 'Erro ao importar'
            });
        } finally {
            setImporting(false);
        }
    }

    return (
        <div className="page backup-page">
            <header className="page-header">
                <div>
                    <h2>Backup da Biblioteca</h2>
                    <p>Exporte e importe seus modelos para backup</p>
                </div>
            </header>

            {message && (
                <div className={`alert alert-${message.type}`}>
                    {message.text}
                    <button onClick={() => setMessage(null)}>×</button>
                </div>
            )}

            <div className="backup-cards">
                <div className="backup-card">
                    <div className="backup-icon">📤</div>
                    <h3>Exportar Biblioteca</h3>
                    <p>
                        Baixe um arquivo ZIP com todos os seus modelos e configurações.
                        Use para fazer backup ou transferir para outro computador.
                    </p>
                    <button
                        className="btn btn-primary"
                        onClick={handleExport}
                        disabled={exporting}
                    >
                        {exporting ? 'Exportando...' : 'Exportar Biblioteca'}
                    </button>
                </div>

                <div className="backup-card">
                    <div className="backup-icon">📥</div>
                    <h3>Importar Biblioteca</h3>
                    <p>
                        Restaure seus modelos a partir de um arquivo ZIP de backup.
                    </p>

                    <div className="import-options">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                checked={replaceExisting}
                                onChange={e => setReplaceExisting(e.target.checked)}
                            />
                            Substituir modelos existentes
                        </label>
                        <small>
                            {replaceExisting
                                ? '⚠️ Todos os modelos atuais serão apagados antes da importação'
                                : 'Novos modelos serão adicionados aos existentes'}
                        </small>
                    </div>

                    <label className="btn btn-secondary file-upload-btn">
                        {importing ? 'Importando...' : 'Selecionar Arquivo ZIP'}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".zip"
                            onChange={handleImport}
                            disabled={importing}
                            hidden
                        />
                    </label>
                </div>
            </div>

            <div className="info-section">
                <h3>ℹ️ Informações Importantes</h3>
                <ul>
                    <li>
                        <strong>Onde os dados ficam salvos?</strong><br />
                        Todos os modelos são salvos no navegador (IndexedDB). Se você limpar
                        os dados do navegador, os modelos serão perdidos.
                    </li>
                    <li>
                        <strong>Faça backups regularmente!</strong><br />
                        Use a função de exportar para manter uma cópia dos seus modelos.
                    </li>
                    <li>
                        <strong>Transferir para outro computador?</strong><br />
                        Exporte a biblioteca neste computador, copie o arquivo ZIP e
                        importe no outro computador.
                    </li>
                </ul>
            </div>
        </div>
    );
}

export default ExportImportPage;
