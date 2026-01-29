import { useState, useEffect } from 'react';
import { Template, FieldConfig, FormData } from '../types';
import { getTemplates, getTemplate } from '../services/storage';
import { renderDocument } from '../services/docx';
import {
    validateCPF,
    validateCNPJ,
    validateCEP,
    validateEmail,
    validatePhoneBR,
    validateDateBR,
    validateMoedaBR,
    formatCPF,
    formatCNPJ,
    formatCEP,
    formatPhoneBR,
    formatMoedaBR,
    maskCPF,
    maskCNPJ,
    maskCEP,
    maskPhoneBR,
    maskDateBR,
    maskMoedaBR,
} from '../services/validators';

function GeneratePage() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [selectedId, setSelectedId] = useState<string>('');
    const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
    const [formData, setFormData] = useState<FormData>({});
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [globalError, setGlobalError] = useState<string | null>(null);

    useEffect(() => {
        loadTemplates();
    }, []);

    useEffect(() => {
        if (selectedId) {
            loadSelectedTemplate(selectedId);
        } else {
            setSelectedTemplate(null);
            setFormData({});
        }
    }, [selectedId]);

    async function loadTemplates() {
        try {
            const data = await getTemplates();
            setTemplates(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function loadSelectedTemplate(id: string) {
        try {
            const template = await getTemplate(id);
            if (template) {
                setSelectedTemplate(template);
                // Initialize form with default values
                const initialData: FormData = {};
                Object.values(template.fieldConfig).forEach(field => {
                    if (field.type === 'checkbox') {
                        initialData[field.key] = field.defaultValue === 'true';
                    } else {
                        initialData[field.key] = field.defaultValue || '';
                    }
                });
                setFormData(initialData);
                setErrors({});
            }
        } catch (err) {
            console.error(err);
        }
    }

    function getSortedFields(): FieldConfig[] {
        if (!selectedTemplate) return [];
        return Object.values(selectedTemplate.fieldConfig).sort(
            (a, b) => a.orderIndex - b.orderIndex
        );
    }

    function handleInputChange(key: string, value: string | boolean, type: string) {
        let maskedValue = value;

        // Apply input masks
        if (typeof value === 'string') {
            switch (type) {
                case 'cpf':
                    maskedValue = maskCPF(value);
                    break;
                case 'cnpj':
                    maskedValue = maskCNPJ(value);
                    break;
                case 'cep':
                    maskedValue = maskCEP(value);
                    break;
                case 'phone_br':
                    maskedValue = maskPhoneBR(value);
                    break;
                case 'date_br':
                    maskedValue = maskDateBR(value);
                    break;
                case 'moeda_br':
                    maskedValue = maskMoedaBR(value);
                    break;
            }
        }

        setFormData(prev => ({ ...prev, [key]: maskedValue }));

        // Clear error on change
        if (errors[key]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[key];
                return newErrors;
            });
        }
    }

    function validateField(_key: string, value: string | boolean, config: FieldConfig): string | null {
        const strValue = String(value).trim();

        // Required validation
        if (config.required && !strValue && config.type !== 'checkbox') {
            return 'Campo obrigatório';
        }

        if (!strValue || config.type === 'checkbox') return null;

        // Type-specific validation
        switch (config.type) {
            case 'cpf':
                if (!validateCPF(strValue)) return 'CPF inválido';
                break;
            case 'cnpj':
                if (!validateCNPJ(strValue)) return 'CNPJ inválido';
                break;
            case 'cep':
                if (!validateCEP(strValue)) return 'CEP inválido (8 dígitos)';
                break;
            case 'email':
                if (!validateEmail(strValue)) return 'E-mail inválido';
                break;
            case 'phone_br':
                if (!validatePhoneBR(strValue)) return 'Telefone inválido';
                break;
            case 'date_br':
                if (!validateDateBR(strValue)) return 'Data inválida (dd/mm/aaaa)';
                break;
            case 'moeda_br':
                if (!validateMoedaBR(strValue)) return 'Valor inválido';
                break;
            case 'number':
                if (isNaN(Number(strValue.replace(',', '.')))) return 'Número inválido';
                break;
        }

        return null;
    }

    function validateAllFields(): boolean {
        if (!selectedTemplate) return false;

        const newErrors: Record<string, string> = {};
        let isValid = true;

        Object.values(selectedTemplate.fieldConfig).forEach(config => {
            const value = formData[config.key] ?? '';
            const error = validateField(config.key, value, config);
            if (error) {
                newErrors[config.key] = error;
                isValid = false;
            }
        });

        setErrors(newErrors);
        return isValid;
    }

    function prepareDocumentData(): Record<string, string> {
        if (!selectedTemplate) return {};

        const data: Record<string, string> = {};

        Object.values(selectedTemplate.fieldConfig).forEach(config => {
            const value = formData[config.key];
            let formattedValue = String(value ?? '');

            // Apply formatters for document output
            switch (config.type) {
                case 'cpf':
                    formattedValue = formatCPF(formattedValue);
                    break;
                case 'cnpj':
                    formattedValue = formatCNPJ(formattedValue);
                    break;
                case 'cep':
                    formattedValue = formatCEP(formattedValue);
                    break;
                case 'phone_br':
                    formattedValue = formatPhoneBR(formattedValue);
                    break;
                case 'moeda_br':
                    formattedValue = formatMoedaBR(formattedValue);
                    break;
                case 'checkbox':
                    formattedValue = value ? 'Sim' : 'Não';
                    break;
            }

            data[config.key] = formattedValue;
        });

        return data;
    }

    async function handleGenerate() {
        if (!selectedTemplate) return;

        if (!validateAllFields()) {
            setGlobalError('Por favor, corrija os erros no formulário');
            return;
        }

        setGenerating(true);
        setGlobalError(null);

        try {
            const data = prepareDocumentData();
            await renderDocument(
                selectedTemplate.templateFile,
                data,
                selectedTemplate.name.replace(/\s+/g, '_')
            );
        } catch (err) {
            setGlobalError(err instanceof Error ? err.message : 'Erro ao gerar documento');
            console.error(err);
        } finally {
            setGenerating(false);
        }
    }

    function renderField(config: FieldConfig) {
        const value = formData[config.key] ?? '';
        const error = errors[config.key];

        const commonProps = {
            id: config.key,
            className: `form-control ${error ? 'is-invalid' : ''}`,
        };

        switch (config.type) {
            case 'textarea':
                return (
                    <textarea
                        {...commonProps}
                        value={String(value)}
                        onChange={e => handleInputChange(config.key, e.target.value, config.type)}
                        rows={4}
                    />
                );

            case 'select':
                return (
                    <select
                        {...commonProps}
                        value={String(value)}
                        onChange={e => handleInputChange(config.key, e.target.value, config.type)}
                    >
                        <option value="">Selecione...</option>
                        {config.options?.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                );

            case 'checkbox':
                return (
                    <label className="checkbox-field">
                        <input
                            type="checkbox"
                            checked={Boolean(value)}
                            onChange={e => handleInputChange(config.key, e.target.checked, config.type)}
                        />
                        <span>{config.label}</span>
                    </label>
                );

            default:
                return (
                    <input
                        {...commonProps}
                        type={config.type === 'email' ? 'email' : 'text'}
                        value={String(value)}
                        onChange={e => handleInputChange(config.key, e.target.value, config.type)}
                        placeholder={getPlaceholder(config.type)}
                    />
                );
        }
    }

    function getPlaceholder(type: string): string {
        switch (type) {
            case 'cpf': return '000.000.000-00';
            case 'cnpj': return '00.000.000/0000-00';
            case 'cep': return '00000-000';
            case 'phone_br': return '(00) 00000-0000';
            case 'date_br': return 'dd/mm/aaaa';
            case 'moeda_br': return 'R$ 0,00';
            case 'email': return 'email@exemplo.com';
            default: return '';
        }
    }

    if (loading) {
        return <div className="page-loading">Carregando...</div>;
    }

    return (
        <div className="page generate-page">
            <header className="page-header">
                <div>
                    <h2>Gerar Documento</h2>
                    <p>Selecione um modelo e preencha os campos</p>
                </div>
            </header>

            {globalError && (
                <div className="alert alert-error">
                    {globalError}
                    <button onClick={() => setGlobalError(null)}>×</button>
                </div>
            )}

            <div className="form-group">
                <label htmlFor="template-select">Selecione o Modelo</label>
                <select
                    id="template-select"
                    className="form-control template-select"
                    value={selectedId}
                    onChange={e => setSelectedId(e.target.value)}
                >
                    <option value="">-- Selecione um modelo --</option>
                    {templates.map(t => (
                        <option key={t.id} value={t.id}>
                            {t.name} ({t.category})
                        </option>
                    ))}
                </select>
            </div>

            {templates.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">📄</div>
                    <h3>Nenhum modelo disponível</h3>
                    <p>Adicione um modelo na seção "Modelos" primeiro.</p>
                </div>
            )}

            {selectedTemplate && (
                <div className="document-form">
                    <div className="form-header">
                        <h3>{selectedTemplate.name}</h3>
                        <span className="category-badge">{selectedTemplate.category}</span>
                    </div>

                    <div className="fields-grid">
                        {getSortedFields().map(config => (
                            <div
                                key={config.key}
                                className={`form-group ${config.type === 'textarea' ? 'full-width' : ''}`}
                            >
                                {config.type !== 'checkbox' && (
                                    <label htmlFor={config.key}>
                                        {config.label}
                                        {config.required && <span className="required">*</span>}
                                    </label>
                                )}

                                {renderField(config)}

                                {config.helpText && (
                                    <small className="help-text">{config.helpText}</small>
                                )}

                                {errors[config.key] && (
                                    <span className="error-text">{errors[config.key]}</span>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="form-actions">
                        <button
                            className="btn btn-primary btn-large"
                            onClick={handleGenerate}
                            disabled={generating}
                        >
                            {generating ? '⏳ Gerando...' : '📥 Gerar e Baixar DOCX'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GeneratePage;
