import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Template } from '../types';
import { getTemplates, saveTemplate, clearAllTemplates, generateId } from './storage';

interface ExportedTemplate {
    id: string;
    name: string;
    category: string;
    detectedKeys: string[];
    fieldConfig: Record<string, unknown>;
    createdAt: string;
}

/**
 * Exports all templates to a ZIP file
 */
export async function exportLibrary(): Promise<void> {
    const templates = await getTemplates();

    if (templates.length === 0) {
        throw new Error('Nenhum modelo para exportar');
    }

    const zip = new JSZip();
    const templatesFolder = zip.folder('templates');

    if (!templatesFolder) {
        throw new Error('Erro ao criar pasta de templates');
    }

    for (const template of templates) {
        // Save DOCX file
        const arrayBuffer = await template.templateFile.arrayBuffer();
        templatesFolder.file(`${template.id}.docx`, arrayBuffer);

        // Save metadata JSON
        const metadata: ExportedTemplate = {
            id: template.id,
            name: template.name,
            category: template.category,
            detectedKeys: template.detectedKeys,
            fieldConfig: template.fieldConfig,
            createdAt: template.createdAt.toISOString(),
        };
        templatesFolder.file(`${template.id}.json`, JSON.stringify(metadata, null, 2));
    }

    // Add manifest
    const manifest = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        templateCount: templates.length,
        templates: templates.map(t => ({ id: t.id, name: t.name })),
    };
    zip.file('manifest.json', JSON.stringify(manifest, null, 2));

    const content = await zip.generateAsync({ type: 'blob' });
    const timestamp = new Date().toISOString().slice(0, 10);
    saveAs(content, `auto-docs-backup_${timestamp}.zip`);
}

/**
 * Imports templates from a ZIP file
 */
export async function importLibrary(file: File, replaceExisting: boolean = false): Promise<number> {
    const zip = await JSZip.loadAsync(file);

    // Check for manifest
    const manifestFile = zip.file('manifest.json');
    if (!manifestFile) {
        throw new Error('Arquivo de backup inválido: manifest.json não encontrado');
    }

    if (replaceExisting) {
        await clearAllTemplates();
    }

    const templatesFolder = zip.folder('templates');
    if (!templatesFolder) {
        throw new Error('Arquivo de backup inválido: pasta templates não encontrada');
    }

    let importedCount = 0;
    const processedIds = new Set<string>();

    // Find all JSON metadata files
    const jsonFiles = Object.keys(zip.files).filter(
        name => name.startsWith('templates/') && name.endsWith('.json')
    );

    for (const jsonPath of jsonFiles) {
        const jsonFile = zip.file(jsonPath);
        if (!jsonFile) continue;

        const metadataText = await jsonFile.async('text');
        const metadata: ExportedTemplate = JSON.parse(metadataText);

        if (processedIds.has(metadata.id)) continue;
        processedIds.add(metadata.id);

        // Find corresponding DOCX file
        const docxPath = `templates/${metadata.id}.docx`;
        const docxFile = zip.file(docxPath);
        if (!docxFile) {
            console.warn(`DOCX não encontrado para template ${metadata.id}`);
            continue;
        }

        const docxBlob = await docxFile.async('blob');

        const template: Template = {
            id: replaceExisting ? metadata.id : generateId(),
            name: metadata.name,
            category: metadata.category,
            templateFile: new Blob([docxBlob], {
                type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
            }),
            detectedKeys: metadata.detectedKeys,
            fieldConfig: metadata.fieldConfig as Template['fieldConfig'],
            createdAt: new Date(metadata.createdAt),
        };

        await saveTemplate(template);
        importedCount++;
    }

    return importedCount;
}
