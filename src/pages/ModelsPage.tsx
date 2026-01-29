import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Template, CATEGORIES, FieldConfig } from '../types';
import { getTemplates, saveTemplate, deleteTemplate, generateId } from '../services/storage';
import { extractPlaceholders } from '../services/docx';

function ModelsPage() {
    const navigate = useNavigate();
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [filterCategory, setFilterCategory] = useState<string>('');

    // Form state for new template
    const [newName, setNewName] = useState('');
    const [newCategory, setNewCategory] = useState<string>(CATEGORIES[0]);
    const [newFile, setNewFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        loadTemplates();
    }, []);

    async function loadTemplates() {
        try {
            const data = await getTemplates();
            setTemplates(data);
        } catch (err) {
            setError('Erro ao carregar modelos');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddTemplate(e: React.FormEvent) {
        e.preventDefault();
        if (!newFile || !newName.trim()) {
            setError('Nome e arquivo são obrigatórios');
            return;
        }

        // Validate file size (10MB max)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (newFile.size > maxSize) {
            setError('O arquivo é muito grande. Tamanho máximo: 10MB');
            return;
        }

        // Validate file type
        if (!newFile.name.toLowerCase().endsWith('.docx')) {
            setError('Por favor, selecione um arquivo .docx válido');
            return;
        }

        setUploading(true);
        setError(null);

        try {
            // Use setTimeout to allow UI to update before heavy processing
            await new Promise(resolve => setTimeout(resolve, 100));

            // Extract placeholders from the DOCX
            const detectedKeys = await extractPlaceholders(newFile);

            if (detectedKeys.length === 0) {
                setError('Nenhum placeholder {{...}} encontrado no documento. Certifique-se de usar o formato {{campo}}.');
                setUploading(false);
                return;
            }

            // Create default field config for each placeholder
            const fieldConfig: Record<string, FieldConfig> = {};
            detectedKeys.forEach((key, index) => {
                fieldConfig[key] = {
                    key,
                    label: key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                    type: 'text',
                    required: false,
                    orderIndex: index,
                };
            });

            const template: Template = {
                id: generateId(),
                name: newName.trim(),
                category: newCategory,
                templateFile: newFile,
                detectedKeys,
                fieldConfig,
                createdAt: new Date(),
            };

            await saveTemplate(template);

            // Reset form
            setNewName('');
            setNewCategory(CATEGORIES[0]);
            setNewFile(null);
            setShowAddModal(false);

            // Reload and navigate to configure
            await loadTemplates();
            navigate(`/models/${template.id}/configure`);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro ao adicionar modelo');
            console.error(err);
        } finally {
            setUploading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Tem certeza que deseja excluir este modelo?')) return;

        try {
            await deleteTemplate(id);
            setTemplates(templates.filter(t => t.id !== id));
        } catch (err) {
            setError('Erro ao excluir modelo');
            console.error(err);
        }
    }

    const filteredTemplates = filterCategory
        ? templates.filter(t => t.category === filterCategory)
        : templates;

    if (loading) {
        return <div className="page-loading">Carregando...</div>;
    }

    return (
        <div className="page models-page">
            <header className="page-header">
                <div>
                    <h2>Modelos de Documentos</h2>
                    <p>Gerencie seus modelos DOCX com placeholders</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    + Adicionar Modelo
                </button>
            </header>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            <div className="filter-bar">
                <label>Filtrar por categoria:</label>
                <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                    <option value="">Todas</option>
                    {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                    ))}
                </select>
            </div>

            {filteredTemplates.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📄</div>
                    <h3>Nenhum modelo encontrado</h3>
                    <p>Adicione um modelo DOCX com placeholders no formato {'{{campo}}'}</p>
                </div>
            ) : (
                <div className="templates-grid">
                    {filteredTemplates.map(template => (
                        <div key={template.id} className="template-card">
                            <div className="template-header">
                                <span className="template-icon">📄</span>
                                <span className="template-category">{template.category}</span>
                            </div>
                            <h3>{template.name}</h3>
                            <p className="template-meta">
                                {template.detectedKeys.length} campos •
                                Criado em {new Date(template.createdAt).toLocaleDateString('pt-BR')}
                            </p>
                            <div className="template-fields">
                                {template.detectedKeys.slice(0, 5).map(key => (
                                    <span key={key} className="field-tag">{key}</span>
                                ))}
                                {template.detectedKeys.length > 5 && (
                                    <span className="field-tag more">+{template.detectedKeys.length - 5}</span>
                                )}
                            </div>
                            <div className="template-actions">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate(`/models/${template.id}/configure`)}
                                >
                                    Configurar Campos
                                </button>
                                <button
                                    className="btn btn-danger"
                                    onClick={() => handleDelete(template.id)}
                                >
                                    Excluir
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Adicionar Modelo</h3>
                            <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
                        </div>

                        <form onSubmit={handleAddTemplate}>
                            <div className="form-group">
                                <label>Nome do Modelo *</label>
                                <input
                                    type="text"
                                    value={newName}
                                    onChange={e => setNewName(e.target.value)}
                                    placeholder="Ex: Contrato de Compra e Venda"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Categoria</label>
                                <select value={newCategory} onChange={e => setNewCategory(e.target.value)}>
                                    {CATEGORIES.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Arquivo DOCX *</label>
                                <input
                                    type="file"
                                    accept=".docx"
                                    ref={fileInputRef}
                                    style={{ display: 'none' }}
                                    onChange={e => {
                                        const file = e.target.files?.[0];
                                        if (file) setNewFile(file);
                                    }}
                                />
                                <div
                                    className={`file-drop-zone ${isDragging ? 'dragging' : ''} ${newFile ? 'has-file' : ''}`}
                                    onClick={() => fileInputRef.current?.click()}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setIsDragging(false);
                                    }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setIsDragging(false);
                                        const file = e.dataTransfer.files?.[0];
                                        if (file && file.name.toLowerCase().endsWith('.docx')) {
                                            setNewFile(file);
                                        } else if (file) {
                                            setError('Por favor, selecione um arquivo .docx válido');
                                        }
                                    }}
                                    style={{
                                        border: `2px dashed ${isDragging ? '#3498db' : newFile ? '#2ecc71' : '#95a5a6'}`,
                                        borderRadius: '8px',
                                        padding: '24px',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        backgroundColor: isDragging ? 'rgba(52, 152, 219, 0.1)' : newFile ? 'rgba(46, 204, 113, 0.1)' : 'rgba(0, 0, 0, 0.02)',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    {newFile ? (
                                        <div>
                                            <span style={{ fontSize: '24px' }}>📎</span>
                                            <div style={{ marginTop: '8px', fontWeight: 500 }}>{newFile.name}</div>
                                            <div style={{ fontSize: '12px', color: '#95a5a6' }}>
                                                ({(newFile.size / 1024).toFixed(2)} KB) - Clique para trocar
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <span style={{ fontSize: '32px' }}>📂</span>
                                            <div style={{ marginTop: '8px' }}>
                                                <strong>Clique para selecionar</strong> ou arraste o arquivo aqui
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#95a5a6', marginTop: '4px' }}>
                                                Apenas arquivos .docx
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <small style={{ display: 'block', marginTop: '8px' }}>
                                    O arquivo deve conter placeholders no formato {'{{campo}}'}.
                                    Use apenas letras, números e underscore nos nomes.
                                </small>
                            </div>

                            <div className="info-box">
                                <strong>⚠️ Dica para criar placeholders:</strong>
                                <ul>
                                    <li>Digite o placeholder como texto simples: {'{{nome_comprador}}'}</li>
                                    <li>Evite formatar (negrito/itálico) dentro do placeholder</li>
                                    <li>Use apenas: letras, números e underscore (_)</li>
                                </ul>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                                    Cancelar
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={uploading}>
                                    {uploading ? 'Processando...' : 'Adicionar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ModelsPage;
