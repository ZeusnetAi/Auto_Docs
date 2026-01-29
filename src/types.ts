export type FieldType =
    | 'text'
    | 'cpf'
    | 'cnpj'
    | 'rg'
    | 'date_br'
    | 'moeda_br'
    | 'number'
    | 'email'
    | 'phone_br'
    | 'cep'
    | 'textarea'
    | 'select'
    | 'checkbox';

export interface FieldConfig {
    key: string;
    label: string;
    type: FieldType;
    required: boolean;
    orderIndex: number;
    helpText?: string;
    options?: string[];
    defaultValue?: string;
}

export interface Template {
    id: string;
    name: string;
    category: string;
    templateFile: Blob;
    detectedKeys: string[];
    fieldConfig: Record<string, FieldConfig>;
    createdAt: Date;
}

export interface FormData {
    [key: string]: string | boolean;
}

export const CATEGORIES = [
    'Compra e Venda',
    'Comodato',
    'SCR/SICOR',
    'Ficha Cadastro',
    'Crédito Rural',
    'Outro'
] as const;

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
    text: 'Texto',
    cpf: 'CPF',
    cnpj: 'CNPJ',
    rg: 'RG',
    date_br: 'Data (dd/mm/aaaa)',
    moeda_br: 'Moeda (R$)',
    number: 'Número',
    email: 'E-mail',
    phone_br: 'Telefone',
    cep: 'CEP',
    textarea: 'Texto Longo',
    select: 'Seleção',
    checkbox: 'Checkbox'
};
