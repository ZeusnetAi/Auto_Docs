# Modelos de Exemplo

Como arquivos DOCX são binários, siga as instruções abaixo para criar modelos de exemplo.

## 1. Contrato de Compra e Venda (Simples)

Crie um arquivo Word com o seguinte conteúdo:

---

**CONTRATO DE COMPRA E VENDA DE IMÓVEL RURAL**

**VENDEDOR(A):** {{vendedor_nome}}, inscrito(a) no CPF sob nº {{vendedor_cpf}}, residente e domiciliado(a) em {{vendedor_endereco}}, CEP {{vendedor_cep}}.

**COMPRADOR(A):** {{comprador_nome}}, inscrito(a) no CPF sob nº {{comprador_cpf}}, residente e domiciliado(a) em {{comprador_endereco}}, CEP {{comprador_cep}}.

**OBJETO:** O VENDEDOR vende ao COMPRADOR o imóvel rural denominado {{imovel_nome}}, localizado em {{imovel_cidade}}/{{imovel_estado}}, com área total de {{imovel_area}} hectares, registrado sob matrícula nº {{imovel_matricula}} no Cartório de Registro de Imóveis de {{imovel_cartorio}}.

**VALOR:** O preço total da venda é de {{valor_total}}, a ser pago da seguinte forma: {{forma_pagamento}}.

**DATA DE ENTREGA:** A posse do imóvel será transferida ao COMPRADOR em {{data_entrega}}.

**OBSERVAÇÕES:** {{observacoes}}

{{cidade}}, {{data_contrato}}.

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
{{vendedor_nome}}
VENDEDOR

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
{{comprador_nome}}
COMPRADOR

---

### Placeholders deste modelo:
- `vendedor_nome`
- `vendedor_cpf`
- `vendedor_endereco`
- `vendedor_cep`
- `comprador_nome`
- `comprador_cpf`
- `comprador_endereco`
- `comprador_cep`
- `imovel_nome`
- `imovel_cidade`
- `imovel_estado`
- `imovel_area`
- `imovel_matricula`
- `imovel_cartorio`
- `valor_total`
- `forma_pagamento`
- `data_entrega`
- `observacoes`
- `cidade`
- `data_contrato`

---

## 2. Contrato de Comodato

Crie um arquivo Word com o seguinte conteúdo:

---

**CONTRATO DE COMODATO DE IMÓVEL RURAL**

Pelo presente instrumento particular, as partes abaixo qualificadas:

**COMODANTE:** {{comodante_nome}}, CPF {{comodante_cpf}}, residente em {{comodante_endereco}}.

**COMODATÁRIO:** {{comodatario_nome}}, CPF {{comodatario_cpf}}, residente em {{comodatario_endereco}}.

Têm entre si justo e contratado o presente CONTRATO DE COMODATO, que se regerá pelas seguintes cláusulas:

**CLÁUSULA 1ª - DO OBJETO**
O COMODANTE cede ao COMODATÁRIO, a título gratuito, o uso e gozo do imóvel rural denominado {{imovel_nome}}, localizado em {{imovel_endereco}}, com área de {{imovel_area}} hectares.

**CLÁUSULA 2ª - DO PRAZO**
O presente comodato terá vigência de {{prazo_meses}} meses, com início em {{data_inicio}} e término em {{data_fim}}.

**CLÁUSULA 3ª - DA DESTINAÇÃO**
O imóvel será destinado exclusivamente para {{finalidade}}.

**CLÁUSULA 4ª - DAS OBRIGAÇÕES DO COMODATÁRIO**
O COMODATÁRIO se compromete a:
a) Conservar o imóvel como se seu fosse;
b) Pagar todas as despesas ordinárias;
c) Não sublocar ou ceder o imóvel a terceiros.

{{cidade}}, {{data_contrato}}.

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
{{comodante_nome}}
COMODANTE

\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
{{comodatario_nome}}
COMODATÁRIO

---

### Placeholders deste modelo:
- `comodante_nome`
- `comodante_cpf`
- `comodante_endereco`
- `comodatario_nome`
- `comodatario_cpf`
- `comodatario_endereco`
- `imovel_nome`
- `imovel_endereco`
- `imovel_area`
- `prazo_meses`
- `data_inicio`
- `data_fim`
- `finalidade`
- `cidade`
- `data_contrato`

---

## Como Criar o Arquivo DOCX

1. Abra o Microsoft Word (ou LibreOffice Writer)
2. Copie o texto do modelo acima
3. **IMPORTANTE**: Os placeholders `{{...}}` devem ser digitados diretamente
   - Não copie de sites que possam adicionar formatação oculta
   - Digite: abre-chaves, abre-chaves, nome_campo, fecha-chaves, fecha-chaves
4. Salve como `.docx`
5. Faça upload no sistema Auto Docs

## Dicas

- Use nomes de campos descritivos em português
- Mantenha consistência: use sempre underscore para separar palavras
- Campos relacionados devem ter prefixo comum (ex: `vendedor_nome`, `vendedor_cpf`)
