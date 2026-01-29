import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { saveAs } from 'file-saver';
import { FormData } from '../types';

/**
 * Extracts all placeholders from a DOCX file.
 * Handles Word's XML fragmentation by concatenating all w:t elements.
 */
export async function extractPlaceholders(file: File | Blob): Promise<string[]> {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const zip = new PizZip(arrayBuffer);

        // Get the main document XML
        const documentXml = zip.file('word/document.xml');
        if (!documentXml) {
            throw new Error('Arquivo DOCX inválido: document.xml não encontrado');
        }

        const xmlContent = documentXml.asText();

        // Strategy: Extract text from all paragraphs, concatenating w:t elements
        // This handles cases where Word splits text across multiple runs
        const placeholders = new Set<string>();

        // First, try direct extraction with regex on the full XML
        // Remove XML tags to get clean text, then find placeholders
        const textContent = extractTextFromXml(xmlContent);

        // Match placeholders: {{key}} where key is alphanumeric with underscores
        const regex = /\{\{([a-zA-Z0-9_]+)\}\}/g;
        let match;

        while ((match = regex.exec(textContent)) !== null) {
            placeholders.add(match[1]);
        }

        // Also check headers and footers
        const headerFooterFiles = [
            'word/header1.xml', 'word/header2.xml', 'word/header3.xml',
            'word/footer1.xml', 'word/footer2.xml', 'word/footer3.xml'
        ];

        for (const fileName of headerFooterFiles) {
            const xmlFile = zip.file(fileName);
            if (xmlFile) {
                const content = extractTextFromXml(xmlFile.asText());
                let m;
                // Reset regex index
                regex.lastIndex = 0;
                while ((m = regex.exec(content)) !== null) {
                    placeholders.add(m[1]);
                }
            }
        }

        return Array.from(placeholders).sort();
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Erro ao processar arquivo DOCX: ${error.message}`);
        }
        throw new Error('Erro desconhecido ao processar arquivo DOCX');
    }
}

/**
 * Extracts plain text from DOCX XML by concatenating all w:t elements
 */
function extractTextFromXml(xml: string): string {
    // Remove all XML tags except w:t content
    // First, extract all w:t content
    const textParts: string[] = [];

    // Match <w:t> or <w:t xml:space="preserve"> tags and their content
    const wtRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
    let match;

    while ((match = wtRegex.exec(xml)) !== null) {
        textParts.push(match[1]);
    }

    return textParts.join('');
}

/**
 * Renders a DOCX template with the provided data
 */
export async function renderDocument(
    templateBlob: Blob,
    data: FormData,
    fileName: string
): Promise<void> {
    const arrayBuffer = await templateBlob.arrayBuffer();
    const zip = new PizZip(arrayBuffer);

    const doc = new Docxtemplater(zip, {
        delimiters: { start: '{{', end: '}}' },
        paragraphLoop: true,
        linebreaks: true,
    });

    try {
        doc.render(data as Record<string, unknown>);
    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Erro ao renderizar documento: ${error.message}`);
        }
        throw error;
    }

    const output = doc.getZip().generate({
        type: 'blob',
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    // Generate filename with timestamp
    const now = new Date();
    const timestamp = now.toISOString().slice(0, 16).replace('T', '_').replace(':', 'h');
    const finalFileName = `${fileName}_${timestamp}.docx`;

    saveAs(output, finalFileName);
}

/**
 * Validates that the template has all required placeholders configured
 */
export function validateTemplatePlaceholders(
    detectedKeys: string[],
    fieldConfig: Record<string, unknown>
): string[] {
    const missingConfigs: string[] = [];

    for (const key of detectedKeys) {
        if (!fieldConfig[key]) {
            missingConfigs.push(key);
        }
    }

    return missingConfigs;
}
