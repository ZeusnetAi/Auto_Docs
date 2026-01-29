# Auto Docs - Automação de Documentos

Sistema 100% client-side para automação de documentos DOCX para contratos de crédito rural.

![Auto Docs](https://img.shields.io/badge/Status-Pronto-success)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Funcionalidades

- 📁 **Biblioteca de Modelos**: Cadastre modelos DOCX com placeholders `{{campo}}`
- 🔍 **Detecção Automática**: Placeholders são detectados automaticamente ao fazer upload
- ⚙️ **Configuração Visual**: Configure labels, tipos, validação e ordem dos campos pela UI
- 📝 **Formulário Dinâmico**: Geração automática de formulário baseado na configuração
- ✅ **Validação Completa**: CPF, CNPJ, CEP, data, moeda e mais
- 📥 **Download DOCX**: Baixe o documento preenchido instantaneamente
- 💾 **Backup**: Exporte/importe sua biblioteca em arquivo ZIP
- 🔒 **100% Offline**: Funciona sem internet após carregar (dados no navegador)

## 🚀 Como Usar

### Rodar Localmente

```bash
# Navegar até a pasta do projeto
cd "Auto docs"

# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

Acesse: http://localhost:5173

### Build para Produção

```bash
npm run build
npm run preview
```

### Deploy no GitHub Pages

1. Crie um repositório no GitHub
2. Atualize `base` no `vite.config.ts` com o nome do seu repositório:
   ```ts
   base: process.env.NODE_ENV === 'production' ? '/seu-repo/' : '/',
   ```
3. Faça push para o branch `main`
4. O GitHub Actions fará o deploy automaticamente

## 📄 Como Criar Placeholders no Word

### Formato Correto

Use o formato `{{nome_do_campo}}` onde:
- Apenas letras, números e underscore (`_`)
- Sem espaços ou caracteres especiais
- Case-sensitive

**Exemplos válidos:**
- `{{comprador_nome}}`
- `{{comprador_cpf}}`
- `{{valor_total}}`
- `{{data_contrato}}`

### ⚠️ Dicas Importantes

1. **Digite o placeholder como texto simples**
   - NÃO formate (negrito/itálico) dentro do placeholder
   - Aplique formatação DEPOIS de digitar

2. **Evite copiar/colar de outras fontes**
   - O Word pode inserir caracteres invisíveis
   - Digite diretamente no documento

3. **Se o placeholder não for detectado**
   - Delete e redigite manualmente
   - Verifique se não há espaços extras

## 🔧 Tipos de Campo Suportados

| Tipo | Descrição | Validação |
|------|-----------|-----------|
| `text` | Texto simples | - |
| `cpf` | CPF brasileiro | Dígitos verificadores |
| `cnpj` | CNPJ brasileiro | Dígitos verificadores |
| `rg` | RG | - |
| `date_br` | Data | Formato dd/mm/aaaa |
| `moeda_br` | Moeda | Formato R$ |
| `number` | Número | Numérico |
| `email` | E-mail | Formato de e-mail |
| `phone_br` | Telefone | 10-11 dígitos |
| `cep` | CEP | 8 dígitos |
| `textarea` | Texto longo | - |
| `select` | Lista de opções | - |
| `checkbox` | Sim/Não | - |

## 💾 Import/Export

### Exportar Biblioteca
1. Vá em "Backup"
2. Clique "Exportar Biblioteca"
3. Um arquivo ZIP será baixado com todos os modelos

### Importar Biblioteca
1. Vá em "Backup"
2. Selecione se quer substituir ou manter modelos existentes
3. Selecione o arquivo ZIP de backup
4. Os modelos serão restaurados

## 🏗️ Estrutura do Projeto

```
Auto docs/
├── .github/
│   └── workflows/
│       └── deploy.yml      # GitHub Actions
├── public/
│   ├── favicon.svg
│   └── examples/           # Modelos de exemplo
├── src/
│   ├── components/
│   │   └── Layout.tsx
│   ├── pages/
│   │   ├── ModelsPage.tsx
│   │   ├── ConfigureFieldsPage.tsx
│   │   ├── GeneratePage.tsx
│   │   └── ExportImportPage.tsx
│   ├── services/
│   │   ├── storage.ts      # IndexedDB
│   │   ├── docx.ts         # Processamento DOCX
│   │   ├── validators.ts   # Validações
│   │   └── export.ts       # Import/Export ZIP
│   ├── types.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🔍 Como Funciona a Extração de Placeholders

1. O arquivo DOCX é um ZIP contendo arquivos XML
2. O conteúdo principal está em `word/document.xml`
3. O sistema:
   - Descompacta o DOCX usando PizZip
   - Extrai todo o texto concatenando elementos `<w:t>`
   - Aplica regex para encontrar `{{...}}`
   - Retorna lista única de placeholders

### Limitações

- Se `{{` e `}}` estiverem em parágrafos diferentes, não será detectado
- Formatação aplicada dentro do placeholder pode dividir o texto em múltiplos elementos XML
- **Solução**: Digite placeholders como texto simples, formate depois

## 📱 Tecnologias

- **React 18** + TypeScript
- **Vite** - Build tool
- **docxtemplater** + **pizzip** - Processamento DOCX
- **idb** - IndexedDB wrapper
- **file-saver** - Download de arquivos
- **jszip** - Compactação ZIP

## 📝 Licença

MIT
