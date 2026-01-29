import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Template, FieldConfig, FieldType, FIELD_TYPE_LABELS } from '../types';
import { getTemplate, updateFieldConfig } from '../services/storage';

const FIELD_TYPES: FieldType[] = [
    'text', 'cpf', 'cnpj', 'rg', 'date_br', 'moeda_br',
    'number', 'email', 'phone_br', 'cep', 'textarea', 'select', 'checkbox'
];

function ConfigureFieldsPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [template, setTemplate] = useState<Template | null>(null);
    const [fieldConfig, setFieldConfig] = useState<Record<string, FieldConfig>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        loadTemplate();
    }, [id]);

    async function loadTemplate() {
        if (!id) return;

        try {
            const data = await getTemplate(id);
            if (!data) {
                setError('Modelo não encontrado');
                return;
            }
            setTemplate(data);
            setFieldConfig({ ...data.fieldConfig });
        } catch (err) {
            setError('Erro ao carregar modelo');
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    function updateField(key: string, updates: Partial<FieldConfig>) {
        setFieldConfig(prev => ({
            ...prev,
            [key]: { ...prev[key], ...updates }
        }));
        setSuccess(false);
    }

    function moveField(key: string, direction: 'up' | 'down') {
        const sortedKeys = getSortedKeys();
        const currentIndex = sortedKeys.indexOf(key);
        const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;

        if (newIndex < 0 || newIndex >= sortedKeys.length) return;

        const otherKey = sortedKeys[newIndex];
        const currentOrder = fieldConfig[key].orderIndex;
        const otherOrder = fieldConfig[otherKey].orderIndex;

        setFieldConfig(prev => ({
            ...prev,
            [key]: { ...prev[key], orderIndex: otherOrder },
            [otherKey]: { ...prev[otherKey], orderIndex: currentOrder }
        }));
        setSuccess(false);
    }

    async function handleSave() {
        if (!id) return;

        setSaving(true);
        setError(null);

        try {
            await updateFieldConfig(id, fieldConfig);
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError('Erro ao salvar configuração');
            console.error(err);
        } finally {
            setSaving(false);
        }
    }

    function getSortedKeys(): string[] {
        return Object.keys(fieldConfig).sort(
            (a, b) => fieldConfig[a].orderIndex - fieldConfig[b].orderIndex
        );
    }

    if (loading) {
        return <div className="page-loading">Carregando...</div>;
    }

    if (!template) {
        return (
            <div className="page">
                <div className="alert alert-error">Modelo não encontrado</div>
                <button className="btn btn-secondary" onClick={() => navigate('/models')}>
                    Voltar para Modelos
                </button>
            </div>
        );
    }

    const sortedKeys = getSortedKeys();

    return (
        <div className="page configure-page">
            <header className="page-header">
                <div>
                    <button className="btn-back" onClick={() => navigate('/models')}>
                        ← Voltar
                    </button>
                    <h2>Configurar Campos</h2>
                    <p>{template.name}</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? 'Salvando...' : 'Salvar Configuração'}
                </button>
            </header>

            {error && (
                <div className="alert alert-error">
                    {error}
                    <button onClick={() => setError(null)}>×</button>
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    Configuração salva com sucesso!
                </div>
            )}

            <div className="info-box">
                <strong>📋 Placeholders detectados:</strong> {template.detectedKeys.length} campos
                <p>Configure cada campo abaixo. A ordem pode ser alterada usando as setas.</p>
            </div>

            <div className="fields-list">
                {sortedKeys.map((key, index) => {
                    const config = fieldConfig[key];
                    return (
                        <div key={key} className="field-config-card">
                            <div className="field-order">
                                <button
                                    className="btn-order"
                                    onClick={() => moveField(key, 'up')}
                                    disabled={index === 0}
                                >
                                    ▲
                                </button>
                                <span>{index + 1}</span>
                                <button
                                    className="btn-order"
                                    onClick={() => moveField(key, 'down')}
                                    disabled={index === sortedKeys.length - 1}
                                >
                                    ▼
                                </button>
                            </div>

                            <div className="field-config-content">
                                <div className="field-key">
                                    <code>{`{{${key}}}`}</code>
                                </div>

                                <div className="field-config-grid">
                                    <div className="form-group">
                                        <label>Label (nome exibido)</label>
                                        <input
                                            type="text"
                                            value={config.label}
                                            onChange={e => updateField(key, { label: e.target.value })}
                                            placeholder="Nome do campo"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Tipo</label>
                                        <select
                                            value={config.type}
                                            onChange={e => updateField(key, { type: e.target.value as FieldType })}
                                        >
                                            {FIELD_TYPES.map(type => (
                                                <option key={type} value={type}>
                                                    {FIELD_TYPE_LABELS[type]}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                checked={config.required}
                                                onChange={e => updateField(key, { required: e.target.checked })}
                                            />
                                            Obrigatório
                                        </label>
                                    </div>

                                    <div className="form-group">
                                        <label>Texto de ajuda</label>
                                        <input
                                            type="text"
                                            value={config.helpText || ''}
                                            onChange={e => updateField(key, { helpText: e.target.value })}
                                            placeholder="Dica para o usuário"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Valor padrão</label>
                                        <input
                                            type="text"
                                            value={config.defaultValue || ''}
                                            onChange={e => updateField(key, { defaultValue: e.target.value })}
                                            placeholder="Valor inicial"
                                        />
                                    </div>

                                    {config.type === 'select' && (
                                        <div className="form-group full-width">
                                            <label>Opções (uma por linha)</label>
                                            <textarea
                                                value={config.options?.join('\n') || ''}
                                                onChange={e => updateField(key, {
                                                    options: e.target.value.split('\n').filter(o => o.trim())
                                                })}
                                                placeholder="Opção 1&#10;Opção 2&#10;Opção 3"
                                                rows={4}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default ConfigureFieldsPage;
