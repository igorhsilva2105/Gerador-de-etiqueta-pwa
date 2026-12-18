# Gerador de Etiqueta PWA

**Automatizador de Etiquetas 6×4 cm** — uma PWA (Progressive Web App) para gerar etiquetas de envio (Correios) a partir de XMLs de NF-e, com suporte a pareamento, unificação de volumes e outras ferramentas auxiliares.

[![PWA](https://img.shields.io/badge/PWA-ready-2563eb?logo=pwa&logoColor=white)](https://igorhsilva2105.github.io/Gerador-de-etiqueta-pwa/)
[![Licença](https://img.shields.io/github/license/igorhsilva2105/Gerador-de-etiqueta-pwa)](LICENSE)

## 📋 Sobre

O projeto nasceu da necessidade de automatizar a criação de etiquetas de envio a partir dos dados já disponíveis nas Notas Fiscais Eletrônicas (NF-e). Em vez de preencher etiquetas manualmente, o usuário carrega o XML da NF-e e a aplicação extrai as informações relevantes (destinatário, produtos, volumes, etc.) e monta as etiquetas no formato **6×4 cm**, prontas para impressão.

Por ser uma **PWA**, pode ser instalada no computador ou celular e continua funcionando mesmo sem conexão à internet, graças ao cache offline gerenciado pelo Service Worker.

## ✨ Funcionalidades

- **Leitura de XML de NF-e** — extrai automaticamente os dados do destinatário, itens e volumes.
- **Geração de etiquetas 6×4 cm** — layout otimizado para impressão em folha A4 ou impressora térmica de etiquetas.
- **Visualização de impressão** — pré-visualização antes de gerar o PDF.
- **Ferramentas auxiliares** (pasta `tools/`):
  - `pareador.js` — pareamento de etiquetas.
  - `unificador.js` — unificação de volumes.
  - `volumes.js` — controle e agrupamento de volumes.
  - `nfe.js` — manipulação e validação de XMLs de NF-e.
  - `shopee.js` — suporte a etiquetas no padrão Shopee.
  - `etiquetamaior.js` — variante para etiquetas de maior dimensão.
  - `proximos.js` — geração de etiquetas para envios próximos.
- **Funcionamento offline** — após a primeira visita, os recursos essenciais ficam em cache.
- **Instalável** — pode ser adicionada à tela inicial como um aplicativo nativo (standalone).

## 🛠 Tecnologias

| Camada | Tecnologia |
|--------|------------|
| Front-end | HTML, CSS (Tailwind CSS via CDN), JavaScript |
| Geração de PDF | [jsPDF](https://github.com/parallax/jsPDF) (versão UMD minificada em `lib/`) |
| PWA | Web App Manifest (`manifest.json`) + Service Worker (`sw.js`) |
| Cache offline | Cache API (Service Worker) |
| Hospedagem | GitHub Pages |

## 🚀 Como usar

### Online

Acesse diretamente:  
👉 **https://igorhsilva2105.github.io/Gerador-de-etiqueta-pwa/**

### Instalar como aplicativo

1. Abra o link acima no Chrome, Edge ou navegador compatível com PWA.
2. Na barra de endereços, clique no ícone de **instalação** (ou “Adicionar à tela inicial” no celular).
3. O aplicativo será adicionado como um app independente.

### Uso básico

1. Na seção **Ferramentas**, escolha a ferramenta desejada (ex.: gerador principal, pareador, unificador).
2. Carregue o **XML da NF-e** (há um exemplo de XML válido na própria página).
3. Ajuste as opções (se houver) e clique em **Visualizar Impressão**.
4. Gere o PDF e imprima as etiquetas no formato 6×4 cm.

> **Dica:** use o ícone de estrela ao lado de cada ferramenta para fixá-la na barra superior e agilizar o acesso.

## 📁 Estrutura do projeto

```
Gerador-de-etiqueta-pwa/
├── img/                  # Ícones e imagens da PWA (Windows tiles, etc.)
├── lib/
│   └── jspdf.umd.min.js  # Biblioteca jsPDF para geração de PDFs
├── tools/
│   ├── etiquetamaior.js  # Ferramenta para etiquetas maiores
│   ├── nfe.js            # Processamento de XML de NF-e
│   ├── pareador.js       # Pareamento de etiquetas
│   ├── proximos.js       # Etiquetas para envios próximos
│   ├── shopee.js         # Suporte a etiquetas Shopee
│   ├── tools.js          # Utilitários gerais
│   ├── unificador.js     # Unificação de volumes
│   └── volumes.js        # Controle de volumes
├── index.html            # Página principal (interface da PWA)
├── manifest.json         # Manifesto da PWA
├── sw.js                 # Service Worker (cache offline)
├── LICENSE               # Licença do projeto
└── README.md
```

## 🔧 Desenvolvimento local

Como o projeto é estático, basta servir os arquivos com qualquer servidor HTTP local. Exemplo com Python:

```bash
# Na raiz do projeto
python3 -m http.server 8080
```

Depois acesse `http://localhost:8080/Gerador-de-etiqueta-pwa/` (ajuste o caminho conforme o diretório em que os arquivos estão).

> O Service Worker só será registrado em `localhost` ou em domínios HTTPS, conforme exigido pelos navegadores.

## 📄 Licença

Este projeto está licenciado sob a licença disponível no arquivo [LICENSE](LICENSE). Consulte o arquivo para mais detalhes.

### Licenças de terceiros

Este projeto utiliza bibliotecas de código aberto. Os avisos de copyright e os
textos completos das licenças estão disponíveis no arquivo
[THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md), em conformidade com os termos
de cada licença.

| Biblioteca | Licença | Copyright |
|------------|---------|-----------|
| [Tailwind CSS](https://tailwindcss.com) | MIT | © Tailwind Labs, Inc. |
| [jsPDF](https://github.com/parallax/jsPDF) | MIT | © 2010-2023 James Hall, Lukas Hollaender, Martin Peterke |

> **Nota:** a licença MIT exige que o aviso de copyright e a permissão sejam
> incluídos em todas as cópias ou partes substanciais do software. Por isso, o
> texto completo de cada licença é mantido no arquivo
> `THIRD-PARTY-LICENSES.md` na raiz do repositório.

## 👤 Autor

- **Igor H. Silva** — [@igorhsilva2105](https://github.com/igorhsilva2105)

---

**Contribuições?** Sinta-se à vontade para abrir uma *issue* ou enviar um *pull request*.
