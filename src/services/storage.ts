import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Template, FieldConfig } from '../types';

interface AutoDocsDB extends DBSchema {
    templates: {
        key: string;
        value: Template;
        indexes: { 'by-category': string };
    };
}

const DB_NAME = 'auto-docs-db';
const DB_VERSION = 1;

let dbInstance: IDBPDatabase<AutoDocsDB> | null = null;

export async function initDB(): Promise<IDBPDatabase<AutoDocsDB>> {
    if (dbInstance) return dbInstance;

    dbInstance = await openDB<AutoDocsDB>(DB_NAME, DB_VERSION, {
        upgrade(db) {
            const store = db.createObjectStore('templates', { keyPath: 'id' });
            store.createIndex('by-category', 'category');
        },
    });

    return dbInstance;
}

export async function saveTemplate(template: Template): Promise<void> {
    const db = await initDB();
    await db.put('templates', template);
}

export async function getTemplates(): Promise<Template[]> {
    const db = await initDB();
    return db.getAll('templates');
}

export async function getTemplate(id: string): Promise<Template | undefined> {
    const db = await initDB();
    return db.get('templates', id);
}

export async function deleteTemplate(id: string): Promise<void> {
    const db = await initDB();
    await db.delete('templates', id);
}

export async function updateFieldConfig(
    id: string,
    fieldConfig: Record<string, FieldConfig>
): Promise<void> {
    const db = await initDB();
    const template = await db.get('templates', id);
    if (template) {
        template.fieldConfig = fieldConfig;
        await db.put('templates', template);
    }
}

export async function clearAllTemplates(): Promise<void> {
    const db = await initDB();
    await db.clear('templates');
}

export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
