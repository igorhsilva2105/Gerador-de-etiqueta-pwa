/* Ferramenta: nfe */
MAG.tool({
  id:'nfe',icon:'📄',name:'Notas Fiscais (XML)',desc:'Gera e imprime etiquetas a partir do XML da nota.',actions:'nfeActions',badge:'sizeBadge',
  badgeHtml:`        <span id="sizeBadge" class="size-badge">6×4 cm</span>`,
  actionsHtml:`          <div id="nfeActions" class="flex items-center gap-2">
            <button id="cnfPrint" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100">Configurações</button>
            <button id="btnPreview" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100">Visualizar Impressão</button>
            <button id="btnMainNfe" class="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-black">Imprimir</button>
          </div>`,
  panelHtml:`    <div id="tab-nfe" class="tab-panel hidden space-y-6">
      <section class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <div class="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div>
            <h1 class="text-lg font-semibold">Carregar XMLs das NF-e</h1>
            <p class="text-sm text-slate-600">Arraste e solte os arquivos XML das notas fiscais do dia, ou clique no botão para selecionar vários arquivos.</p>
            <p class="text-xs text-slate-500 mt-1">Compatível com XML padrão NF-e. <a href="#" id="showXmlExample" class="text-blue-500 underline">Ver exemplo de XML válido</a></p>
          </div>
          <div class="ml-auto flex items-center gap-2">
            <input id="xmlInput" type="file" multiple accept=".xml" class="hidden" />
            <button id="btnSelect" class="px-4 py-2 rounded-xl border border-slate-300 bg-slate-100 hover:bg-slate-200">Selecionar XMLs…</button>
            <button id="btnClear" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100">Limpar</button>
          </div>
        </div>
        <div id="drop" class="mt-2 flex items-center justify-center w-full">
          <label for="xmlInput" class="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
            <div class="flex flex-col items-center justify-center pt-5 pb-6">
              <svg class="w-8 h-8 mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v9"></path></svg>
              <p class="mb-2 text-sm text-gray-500"><span class="font-semibold">Clique para carregar</span> ou arraste e solte</p>
              <p id="file-name" class="text-xs text-gray-500">Nenhum arquivo selecionado</p>
            </div>
          </label>
        </div>
        <div id="dateFilters" class="date-filters hidden">
          <h3 class="font-medium mb-2">Filtrar por data e hora de emissão</h3>
          <div class="date-filter-row">
            <label>
              <span class="block text-sm text-slate-600 mb-1">Data inicial</span>
              <input type="date" id="filterStartDate" class="block w-full rounded-md border border-slate-300 p-2">
              <div class="time-input">
                <label for="filterStartTime" class="block text-sm text-slate-600 mb-1">Hora inicial</label>
                <input type="time" id="filterStartTime" value="00:00" class="block w-full rounded-md border border-slate-300 p-2">
              </div>
            </label>
            <label>
              <span class="block text-sm text-slate-600 mb-1">Data final</span>
              <input type="date" id="filterEndDate" class="block w-full rounded-md border border-slate-300 p-2">
              <div class="time-input">
                <label for="filterEndTime" class="block text-sm text-slate-600 mb-1">Hora final</label>
                <input type="time" id="filterEndTime" value="23:59" class="block w-full rounded-md border border-slate-300 p-2">
              </div>
            </label>
            <div style="display:flex; flex-direction:column; justify-content:flex-end;">
              <button id="applyDateFilter" class="px-4 py-2 rounded-md bg-slate-800 text-white text-sm h-[42px] mb-2">Aplicar</button>
              <button id="clearDateFilter" class="px-4 py-2 rounded-md border border-slate-300 text-sm h-[42px]">Limpar</button>
            </div>
          </div>
          <div class="date-summary" id="dateRangeSummary">Nenhum filtro aplicado</div>
          <div class="date-range-tags" id="dateRangeTags"></div>
        </div>
      </section>

      <section class="grid md:grid-cols-3 gap-4">
        <div class="md:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
          <div class="flex items-center justify-between mb-3">
            <h2 class="font-semibold">Etiquetas geradas</h2>
            <div class="text-sm text-slate-500"><span id="countLabels">0</span> etiquetas</div>
          </div>
          <div id="labels" class="labels-grid"></div>
        </div>
        <aside class="bg-white rounded-2xl shadow-sm border border-slate-200 p-4" id="erroPanel">
          <h2 class="font-semibold mb-2">Avisos / Itens com pendências</h2>
          <ul id="issues" class="list-disc list-inside text-sm text-slate-700 space-y-1">
            <li class="no-issues">Sem erros</li>
          </ul>
        </aside>
      </section>
    </div>`,
  modalsHtml:`  <div id="printPreviewModal">
    <div class="print-preview-header">
      <h2 class="text-xl font-bold">Visualização de Impressão</h2>
      <div class="print-preview-controls">
        <button id="closePreview" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100">Fechar</button>
        <button id="printFromPreview" class="px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-black">Imprimir</button>
      </div>
    </div>
    <div id="printPreviewContent"><div id="previewLabels" class="labels-grid"></div></div>
  </div>  <div id="xmlExampleModal">
    <div id="xmlExampleContent">
      <div class="xml-example-header">
        <h2 class="text-xl font-bold">Exemplo de XML Válido</h2>
        <button id="closeXmlExample" class="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-100">Fechar</button>
      </div>
      <p class="mb-4 text-sm text-slate-600">Exemplo de XML no formato NF-e compatível:</p>
      <pre>&lt;?xml version="1.0" encoding="UTF-8"?&gt;
&lt;nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"&gt;
  &lt;NFe&gt;&lt;infNFe Id="NFe35210600000000000125550010000000011234567890"&gt;
    &lt;ide&gt;&lt;nNF&gt;123456&lt;/nNF&gt;&lt;dhEmi&gt;2021-06-01T10:00:00-03:00&lt;/dhEmi&gt;&lt;/ide&gt;
    &lt;emit&gt;&lt;CNPJ&gt;00000000000100&lt;/CNPJ&gt;&lt;xNome&gt;Empresa Exemplo Ltda&lt;/xNome&gt;&lt;/emit&gt;
    &lt;dest&gt;&lt;xNome&gt;Cliente Exemplo SA&lt;/xNome&gt;&lt;/dest&gt;
    &lt;det nItem="1"&gt;&lt;prod&gt;&lt;cProd&gt;PROD001&lt;/cProd&gt;&lt;cEAN&gt;7891234567890&lt;/cEAN&gt;
      &lt;xProd&gt;Produto Exemplo A&lt;/xProd&gt;&lt;uCom&gt;UN&lt;/uCom&gt;&lt;qCom&gt;10.0000&lt;/qCom&gt;
      &lt;vUnCom&gt;100.00&lt;/vUnCom&gt;&lt;/prod&gt;&lt;/det&gt;
  &lt;/infNFe&gt;&lt;/NFe&gt;
&lt;/nfeProc&gt;</pre>
    </div>
  </div>  <div id="cfgModal" class="config-modal">
    <div class="modal-backdrop"></div>
    <div class="config-container">
      <div class="config-header"><h3 class="text-lg font-semibold">Configurações de geração</h3></div>
      <div class="config-content">
        <div class="space-y-3">
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Modo de saída principal</legend>
              <select id="cfgOutputMode" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                <option value="app">Imprimir direto da página do app</option>
                <option value="download">Baixar como PDF</option>
                <option value="blank">Imprimir via nova janela (about:blank)</option>
              </select>
              <p class="hint-text">Define a ação do botão principal no topo.</p>
            </fieldset>
          </div>
          <div class="compact-field">
            <label class="block text-sm font-medium text-slate-700 mb-1">Logo (URL ou data URI)</label>
            <div class="logo-input-container">
              <input id="cfgLogo" type="text" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              <input type="file" id="logoUpload" accept="image/*" class="hidden">
              <button id="logoUploadButton" type="button" class="px-3 py-2 rounded-md border border-slate-300 bg-slate-100 hover:bg-slate-200 text-sm whitespace-nowrap">Upload</button>
            </div>
            <img id="logoPreview" class="logo-preview mt-2" alt="Preview da logo">
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Unidade de medida</legend>
              <select id="cfgUnit" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                <option value="cm">Centímetros (cm)</option>
                <option value="mm">Milímetros (mm)</option>
                <option value="in">Polegadas (in)</option>
                <option value="px">Pixels (px)</option>
                <option value="%">Porcentagem (%)</option>
              </select>
            </fieldset>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Orientação da etiqueta</legend>
              <select id="cfgOrientation" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                <option value="portrait">Retrato</option>
                <option value="landscape">Paisagem</option>
              </select>
            </fieldset>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Dimensões da etiqueta</legend>
              <div class="flex gap-2">
                <label class="flex-1"><span class="text-sm text-slate-600">Largura</span>
                  <input type="number" id="cfgLabelWidth" value="6" min="0.1" max="999" step="0.5" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
                <label class="flex-1"><span class="text-sm text-slate-600">Altura</span>
                  <input type="number" id="cfgLabelHeight" value="4" min="0.1" max="999" step="0.5" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
              </div>
            </fieldset>
          </div>
          <div class="compact-field">
            <div class="flex gap-2">
              <label class="flex-1"><span class="block text-sm font-medium text-slate-700 mb-1">Colunas por folha</span>
                <input type="number" id="cfgColsPerPage" value="3" min="1" max="6" step="1" class="block w-full rounded-md border border-slate-300 p-2 text-sm"></label>
              <label class="flex-1"><span class="block text-sm font-medium text-slate-700 mb-1">Linhas por folha</span>
                <input type="number" id="cfgRowsPerPage" value="0" min="0" max="20" step="1" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                <p class="text-xs text-slate-500 mt-1">0 = automático</p></label>
            </div>
            <p id="colsRowsFitHint" class="text-xs text-slate-500 mt-2"></p>
          </div>
          <div class="compact-field">
            <div class="flex gap-2 items-end">
              <div class="flex-1">
                <label class="block text-sm font-medium text-slate-700 mb-1">Regra de fracionamento</label>
                <select id="cfgFracRule" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
                  <option value="none">Sem fracionamento</option>
                  <option value="fixed">Fracionar em N etiquetas por item</option>
                  <option value="perQty">1 etiqueta por unidade</option>
                </select>
              </div>
              <div style="width:70px">
                <label class="block text-sm font-medium text-slate-700 mb-1">N</label>
                <input id="cfgFracN" type="number" min="1" value="1" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              </div>
            </div>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Campos exibidos</legend>
              <div class="compact-checkbox-group">
                <label class="text-sm"><input type="checkbox" class="cfgField" value="xProd" checked> Nome do produto</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="cEAN"> EAN</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="cProd"> Código</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="nNF" checked> Nº da nota</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="qCom" checked> Quantidade</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="uCom" checked> Unidade</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="vUnCom"> Preço</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="emit"> Emitente</label>
                <label class="text-sm"><input type="checkbox" class="cfgField" value="dest"> Destinatário</label>
              </div>
            </fieldset>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Configurações de erros</legend>
              <div class="space-y-1">
                <label class="text-sm flex items-center"><input type="checkbox" id="cfgShowErrors" checked class="mr-2"> Exibir itens com erro (na tela)</label>
                <label class="text-sm flex items-center"><input type="checkbox" id="cfgPrintErrors" class="mr-2"> Imprimir itens com erro</label>
                <label class="text-sm flex items-center"><input type="checkbox" id="cfgMaskPrintErrors" class="mr-2"> Mascarar erros na impressão/PDF</label>
              </div>
            </fieldset>
          </div>
          <div class="compact-field">
            <label class="block text-sm font-medium text-slate-700 mb-1">Ordenar etiquetas por</label>
            <select id="cfgSortOrder" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              <option value="nNF-asc">Nota Fiscal (Crescente)</option>
              <option value="nNF-desc">Nota Fiscal (Decrescente)</option>
              <option value="date-asc">Data de Emissão (Mais Antiga)</option>
              <option value="date-desc">Data de Emissão (Mais Recente)</option>
            </select>
          </div>
          <div class="compact-field">
            <label class="block text-sm font-medium text-slate-700 mb-1">Destacar campo</label>
            <select id="cfgHighlightField" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              <option value="">Nenhum</option>
              <option value="nNF" selected>Nota Fiscal</option>
              <option value="xProd">Nome do produto</option>
              <option value="cEAN">EAN</option>
              <option value="cProd">Código</option>
              <option value="qCom">Quantidade</option>
              <option value="uCom">Unidade</option>
              <option value="vUnCom">Preço</option>
              <option value="emit">Emitente</option>
              <option value="dest">Destinatário</option>
            </select>
          </div>
          <div class="compact-field">
            <label class="block text-sm font-medium text-slate-700 mb-1">Destacar campo (regra específica)</label>
            <select id="cfgHighlightFieldRule" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              <option value="">Nenhum</option>
              <option value="nNF">Nota Fiscal</option>
              <option value="xProd">Nome do produto</option>
              <option value="cEAN">EAN</option>
              <option value="cProd">Código</option>
              <option value="qCom" selected>Quantidade</option>
              <option value="uCom">Unidade</option>
              <option value="vUnCom">Preço</option>
              <option value="emit">Emitente</option>
              <option value="dest">Destinatário</option>
            </select>
          </div>
          <div id="ruleConfig" class="rule-config compact-field">
            <label class="block text-sm font-medium text-slate-700 mb-1">Condição para destacar</label>
            <select id="cfgRuleCondition" class="block w-full rounded-md border border-slate-300 p-2 text-sm">
              <option value="qtyGreaterThan1">Quantidade maior que 1</option>
              <option value="qtyGreaterThan10">Quantidade maior que 10</option>
              <option value="qtyGreaterThan100">Quantidade maior que 100</option>
              <option value="custom">Personalizada</option>
            </select>
            <div id="customRuleConfig" class="mt-2 hidden">
              <label class="block text-sm font-medium text-slate-700 mb-1">Regra personalizada (JavaScript)</label>
              <input type="text" id="cfgCustomRule" class="block w-full rounded-md border border-slate-300 p-2 text-sm" placeholder="Ex: value > 1">
            </div>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Destaque por termo</legend>
              <div id="termHighlightContainer" class="space-y-1 mb-2"></div>
              <button id="addTermHighlight" type="button" class="px-3 py-1 rounded-md border border-slate-300 bg-slate-100 hover:bg-slate-200 text-sm">+ Adicionar termo</button>
              <p class="text-xs text-slate-500 mt-1">Aplica-se na tela, na impressão e no PDF.</p>
            </fieldset>
          </div>
          <div class="compact-field">
            <fieldset>
              <legend class="block text-sm font-medium text-slate-700 mb-1">Offline & Backup</legend>
              <div class="space-y-2">
                <div class="flex gap-2 flex-wrap">
                  <button id="createOfflineCopy" type="button" class="px-3 py-2 rounded-md border border-slate-300 bg-slate-100 text-sm">📀 Criar versão offline</button>
                  <button id="backupSettings" type="button" class="px-3 py-2 rounded-md border border-slate-300 bg-green-100 text-sm">💾 Salvar Backup</button>
                  <button id="restoreBackup" type="button" class="px-3 py-2 rounded-md border border-slate-300 bg-amber-100 text-sm">📂 Restaurar Backup</button>
                </div>
                <div id="offlineStatus" class="offline-status"></div>
              </div>
            </fieldset>
          </div>
        </div>
      </div>
      <div class="config-footer">
        <button id="cfgCancel" class="px-4 py-2 rounded-md border border-slate-300 hover:bg-slate-100 text-sm">Cancelar</button>
        <button id="cfgSave" class="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-900 text-sm">Salvar</button>
      </div>
    </div>
  </div>`
});


const state = {
  labels: [], availableDates: [],
  dateFilter: { startDate:null, endDate:null, startTime:"00:00", endTime:"23:59" },
  cfg: {
    logo:"", density:60, fields:["xProd","qCom","uCom","nNF"],
    showErrors:true, printErrors:false, maskPrintErrors:false,
    fracRule:"none", fracN:1, sortOrder:"nNF-asc",
    highlightField:"nNF", highlightFieldRule:"qCom",
    ruleCondition:"qtyGreaterThan1", customRule:"", termHighlights:[],
    labelWidth:6, labelHeight:4, colsPerPage:3, rowsPerPage:0,
    unit:"cm", orientation:"portrait", outputMode:"app"
  }
};

function num(v,f=0){const n=typeof v==='number'?v:parseFloat(String(v).replace(',','.'));return Number.isFinite(n)?n:f;}
function onlyDigits(s){return (s||'').toString().replace(/\D/g,'');}
function formatCNPJ(s){
  const d=onlyDigits(s);
  if(d.length===14) return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,'$1.$2.$3/$4-$5');
  if(d.length===11) return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/,'$1.$2.$3-$4');
  return s||'-';
}
const CM_PER_UNIT={cm:1,mm:0.1,in:2.54,px:2.54/96};
const PRINT_AREA_CM={width:19,height:27.7};
function roundTo(n,d){const f=Math.pow(10,d);return Math.round(n*f)/f;}
function convertPhysicalUnit(v,from,to){
  if(from===to) return v;
  if(!(from in CM_PER_UNIT)||!(to in CM_PER_UNIT)) return null;
  return (v*CM_PER_UNIT[from])/CM_PER_UNIT[to];
}
function getLabelSizeCm(cfg){
  const w=cfg.labelWidth||0,h=cfg.labelHeight||0;
  if(cfg.unit==='%') return {wCm:(w/100)*PRINT_AREA_CM.width,hCm:(h/100)*PRINT_AREA_CM.height};
  const f=CM_PER_UNIT[cfg.unit]??1;
  return {wCm:w*f,hCm:h*f};
}
function cmToCss(cm){return `${roundTo(cm,3)}cm`;}

function findFirstByLocalName(root,name){if(!root)return null;const all=root.getElementsByTagName('*');for(let i=0;i<all.length;i++)if(all[i].localName===name)return all[i];return null;}
function findAllByLocalName(root,name){const out=[];if(!root)return out;const all=root.getElementsByTagName('*');for(let i=0;i<all.length;i++)if(all[i].localName===name)out.push(all[i]);return out;}
function findTextInsensitive(root,tag){if(!root)return'';const all=root.getElementsByTagName('*'),low=tag.toLowerCase();for(let i=0;i<all.length;i++){const ln=(all[i].localName||'').toLowerCase();if(ln===low)return (all[i].textContent||'').trim();}return'';}
function text(el){return el?(el.textContent||'').trim():'';}
function parseXml(xml){const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.getElementsByTagName('parsererror')[0])throw new Error('XML inválido');return doc;}

function extractFromDoc(doc){
  const emit=findFirstByLocalName(doc,'emit');
  const dest=findFirstByLocalName(doc,'dest');
  const ide=findFirstByLocalName(doc,'ide')||doc;
  const emitName=text(findFirstByLocalName(emit||doc,'xNome'));
  let emitCnpj=findTextInsensitive(emit||doc,'CNPJ')||findTextInsensitive(emit||doc,'cnpj')||findTextInsensitive(emit||doc,'CPF')||'';
  if(!emitCnpj){try{const s=(new XMLSerializer()).serializeToString(doc);const m=s.match(/<\s*(?:CNPJ|cnpj|CPF|cpf)\b[^>]*>([\d\.\-\/\s]*)<\/\s*(?:CNPJ|cnpj|CPF|cpf)\s*>/i);if(m&&m[1])emitCnpj=(m[1]||'').replace(/\D/g,'');}catch(e){}}
  const destName=text(findFirstByLocalName(dest||doc,'xNome'));
  const nNF=text(findFirstByLocalName(ide,'nNF')||findFirstByLocalName(doc,'nNF'));
  let dataEmissao='',horaEmissao='';
  const dhEmi=text(findFirstByLocalName(ide,'dhEmi'));
  if(dhEmi){const p=dhEmi.split('T');if(p.length>0)dataEmissao=p[0];if(p.length>1)horaEmissao=p[1].split('-')[0].split('+')[0].substring(0,8);}
  const items=findAllByLocalName(doc,'det').map(det=>{
    const prod=findFirstByLocalName(det,'prod')||det;
    const qComStr=text(findFirstByLocalName(prod,'qCom'));
    return{
      xProd:text(findFirstByLocalName(prod,'xProd')),
      cEAN:text(findFirstByLocalName(prod,'cEAN')),
      cProd:text(findFirstByLocalName(prod,'cProd')),
      qCom:num(qComStr,NaN),qComStr,
      uCom:text(findFirstByLocalName(prod,'uCom')),
      vUnCom:text(findFirstByLocalName(prod,'vUnCom')),
      emit:emitName,emitCnpj,dest:destName,nNF,dataEmissao,horaEmissao
    };
  });
  return{emitName,emitCnpj,destName,nNF,dataEmissao,horaEmissao,items};
}

function expandByFracionamento(item){
  const r=state.cfg.fracRule;
  if(r==='fixed'){const n=Math.max(1,Math.floor(state.cfg.fracN||1));return Array.from({length:n},()=>({...item}));}
  if(r==='perQty'){const q=Number.isFinite(item.qCom)?Math.max(1,Math.round(item.qCom)):1;return Array.from({length:q},(_,i)=>({...item,fracIndex:i+1,fracTotal:q}));}
  return[{...item}];
}

function validateLabel(data){
  const errs=[];
  if(data._fatalError)return['Erro no processamento do arquivo'];
  if(!data.xProd||data.xProd.includes('(Erro no arquivo'))errs.push('Produto sem nome');
  if(!Number.isFinite(data.qCom)&&!data.qComStr)errs.push('Quantidade ausente');
  if(Number.isFinite(data.qCom)&&data.qCom<=0)errs.push('Quantidade inválida');
  if(data.cEAN&&![8,12,13,14].includes(String(data.cEAN).replace(/\D/g,'').length))errs.push('EAN com tamanho incomum');
  return errs;
}

function checkRuleCondition(field,value){
  if(!state.cfg.highlightFieldRule||state.cfg.highlightFieldRule==='')return false;
  if(field!==state.cfg.highlightFieldRule)return false;
  const c=state.cfg.ruleCondition,nv=num(value,0);
  switch(c){
    case'qtyGreaterThan1':return nv>1;
    case'qtyGreaterThan10':return nv>10;
    case'qtyGreaterThan100':return nv>100;
    case'custom':if(state.cfg.customRule){try{return(new Function('value',`return ${state.cfg.customRule}`))(nv);}catch(e){console.error(e);return false;}}return false;
    default:return false;
  }
}

function sortLabels(labels){
  const s=state.cfg.sortOrder||'nNF-asc';
  return[...labels].sort((a,b)=>{
    switch(s){
      case'nNF-asc':return num(a.nNF)-num(b.nNF);
      case'nNF-desc':return num(b.nNF)-num(a.nNF);
      case'date-asc':return new Date(a.dataEmissao+'T'+(a.horaEmissao||'00:00:00'))-new Date(b.dataEmissao+'T'+(b.horaEmissao||'00:00:00'));
      case'date-desc':return new Date(b.dataEmissao+'T'+(b.horaEmissao||'00:00:00'))-new Date(a.dataEmissao+'T'+(a.horaEmissao||'00:00:00'));
      default:return 0;
    }
  });
}

function escapeRegex(s){return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
function hexToRgb(hex){
  const m=hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if(m)return[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];
  return[0,0,0];
}

function loadImageInfo(src){
  return new Promise(resolve=>{
    if(!src){resolve(null);return;}
    const img=new Image();
    img.onload=()=>{
      const format=src.startsWith('data:image/png')?'PNG':src.startsWith('data:image/webp')?'WEBP':'JPEG';
      resolve({src,w:img.naturalWidth||1,h:img.naturalHeight||1,format});
    };
    img.onerror=()=>resolve(null);
    img.src=src;
  });
}

function drawProductNameWithHighlights(doc, productText, x, y, maxWidth, termHighlights){
  doc.setFont('helvetica','bold');
  doc.setFontSize(11);
  const lines=doc.splitTextToSize(productText||'(Sem nome)',maxWidth).slice(0,2);
  const lineHeight=0.36;
  const baseRgb=[15,23,42];
  for(let li=0;li<lines.length;li++){
    const line=lines[li];
    const lineY=y+li*lineHeight;
    const matches=[];
    if(termHighlights&&termHighlights.length){
      for(const h of termHighlights){
        if(!h.term)continue;
        const rx=new RegExp(escapeRegex(h.term),'gi');
        let m;
        while((m=rx.exec(line))!==null){matches.push({start:m.index,end:m.index+m[0].length,color:h.color});}
      }
    }
    matches.sort((a,b)=>a.start-b.start);
    const picked=[];let lastEnd=-1;
    for(const m of matches){if(m.start>=lastEnd){picked.push(m);lastEnd=m.end;}}
    let cursorX=x,pos=0;
    for(const m of picked){
      if(pos<m.start){const chunk=line.slice(pos,m.start);doc.setTextColor(baseRgb[0],baseRgb[1],baseRgb[2]);doc.text(chunk,cursorX,lineY);cursorX+=doc.getTextWidth(chunk);}
      const chunk=line.slice(m.start,m.end);const rgb=hexToRgb(m.color);doc.setTextColor(rgb[0],rgb[1],rgb[2]);doc.text(chunk,cursorX,lineY);cursorX+=doc.getTextWidth(chunk);
      pos=m.end;
    }
    if(pos<line.length){const chunk=line.slice(pos);doc.setTextColor(baseRgb[0],baseRgb[1],baseRgb[2]);doc.text(chunk,cursorX,lineY);}
  }
  return lines;
}

function drawLabelInPdf(doc,x,y,w,h,data,errs,isErr,logoInfo){
  const pad=0.18;
  const maskErr=isErr&&state.cfg.maskPrintErrors;
  if(isErr&&!maskErr){doc.setDrawColor(248,113,113);doc.setFillColor(254,242,242);doc.setLineDashPattern([0.15,0.1],0);}
  else{doc.setDrawColor(203,213,225);doc.setFillColor(255,255,255);doc.setLineDashPattern([],0);}
  doc.setLineWidth(0.02);
  doc.roundedRect(x,y,w,h,0.15,0.15,'FD');
  doc.setLineDashPattern([],0);
  let cursorY=y+pad;
  const innerW=w-2*pad;
  if(logoInfo){
    const maxH=0.9,r=logoInfo.w/logoInfo.h;
    let lh=maxH,lw=lh*r;
    if(lw>innerW){lw=innerW;lh=lw/r;}
    try{doc.addImage(logoInfo.src,logoInfo.format,x+(w-lw)/2,cursorY,lw,lh);}catch(e){}
    cursorY+=lh+0.08;
  }
  if(state.cfg.fields.includes('xProd')){
    const rawName=data.xProd||'(Sem nome)';
    const lines=drawProductNameWithHighlights(doc,rawName,x+pad,cursorY+0.32,innerW,state.cfg.termHighlights||[]);
    cursorY+=0.32+lines.length*0.36+0.06;
  }
  const defs=[
    ['cEAN','EAN',data.cEAN||'-'],['cProd','Código',data.cProd||'-'],['nNF','NF',data.nNF||'-'],
    ['qCom','Qtd',Number.isFinite(data.qCom)?data.qCom:(data.qComStr||'-')],
    ['uCom','Un',data.uCom||'-'],['vUnCom','Preço',data.vUnCom?('R$ '+data.vUnCom):'-'],
    ['emit','Emitente',data.emit||'-'],['dest','Dest',data.dest||'-']
  ].filter(([f])=>state.cfg.fields.includes(f));
  const colGap=0.2,colW=(innerW-colGap)/2,rowH=0.34;
  doc.setFont('helvetica','normal');doc.setFontSize(7);
  defs.forEach(([f,label,val],i)=>{
    const fx=x+pad+(i%2)*(colW+colGap);
    const fy=cursorY+Math.floor(i/2)*rowH;
    const t=`${label}: ${val}`;
    const fixH=state.cfg.highlightField===f;
    const ruleH=checkRuleCondition(f,val);
    if(fixH||ruleH){
      const c=ruleH?[239,68,68]:[0,0,0];
      doc.setFillColor(...c);
      const tw=doc.getTextWidth(t)+0.12;
      doc.roundedRect(fx,fy-0.24,Math.min(tw,colW),0.3,0.05,0.05,'F');
      doc.setTextColor(255,255,255);doc.setFont('helvetica','bold');
    }else{doc.setTextColor(51,65,85);doc.setFont('helvetica','normal');}
    const clipped=doc.splitTextToSize(t,colW-0.06)[0]||t;
    doc.text(clipped,fx+0.06,fy-0.04);
  });
  const footerY=y+h-pad-0.05;
  doc.setDrawColor(226,232,240);
  doc.setLineDashPattern([0.05,0.05],0);
  doc.line(x+pad,footerY-0.12,x+w-pad,footerY-0.12);
  doc.setLineDashPattern([],0);
  doc.setFont('helvetica','normal');doc.setFontSize(6);
  let ft;
  if(isErr&&!maskErr){doc.setTextColor(185,28,28);ft='ERRO: '+errs.join('; ');}
  else{doc.setTextColor(100,116,139);ft=`produto original • fracionado pelo CNPJ: ${data.emitCnpj?formatCNPJ(data.emitCnpj):'-'}`;}
  doc.text(doc.splitTextToSize(ft,innerW)[0]||ft,x+w/2,footerY,{align:'center'});
}

function buildNfeItems(opts){
  const isForPrint=!!(opts&&opts.forPrint);
  const allowErrors=isForPrint?state.cfg.printErrors:state.cfg.showErrors;
  let arr=sortLabels(state.labels);
  if(state.dateFilter.startDate&&state.dateFilter.endDate){
    arr=arr.filter(it=>{
      if(!it.dataEmissao)return false;
      const dt=new Date(it.dataEmissao+'T'+(it.horaEmissao||'00:00:00'));
      const a=new Date(state.dateFilter.startDate+'T'+state.dateFilter.startTime);
      const b=new Date(state.dateFilter.endDate+'T'+state.dateFilter.endTime);
      return dt>=a&&dt<=b;
    });
  }
  const items=[];
  for(const data of arr){
    const errs=validateLabel(data),isErr=errs.length>0;
    if(isErr&&!allowErrors)continue;
    items.push({data,errs,isErr});
  }
  return items;
}

async function generateLabelsPDFBlob(){
  if(typeof window.jspdf==='undefined')throw new Error('jsPDF ainda carregando.');
  const{jsPDF}=window.jspdf;
  const{wCm,hCm}=getLabelSizeCm(state.cfg);
  if(!(wCm>0)||!(hCm>0))throw new Error('Configure dimensões válidas.');
  const m=1,gap=0.35;
  const doc=new jsPDF({unit:'cm',format:'a4',orientation:'portrait'});
  const pageW=doc.internal.pageSize.getWidth();
  const pageH=doc.internal.pageSize.getHeight();
  const maxC=Math.max(1,Math.floor((pageW-2*m+gap)/(wCm+gap)));
  const maxR=Math.max(1,Math.floor((pageH-2*m+gap)/(hCm+gap)));
  const cols=Math.min(state.cfg.colsPerPage||1,maxC);
  const rows=state.cfg.rowsPerPage>0?Math.min(state.cfg.rowsPerPage,maxR):maxR;
  const items=buildNfeItems({forPrint:true});
  if(!items.length)throw new Error('Nenhuma etiqueta.');
  const logoInfo=await loadImageInfo(state.cfg.logo);
  const perPage=cols*rows;
  let col=0,row=0;
  items.forEach((it,idx)=>{
    if(idx>0&&idx%perPage===0){doc.addPage();col=0;row=0;}
    const x=m+col*(wCm+gap);
    const y=m+row*(hCm+gap);
    drawLabelInPdf(doc,x,y,wCm,hCm,it.data,it.errs,it.isErr,logoInfo);
    col++;
    if(col>=cols){col=0;row++;}
  });
  return doc.output('blob');
}

/* ============ NF-e: IMPRIMIR DA PÁGINA (via appPrintContainer) ============ */
function handlePrintNfeFromApp() {
  const originalLabels = document.querySelectorAll('#labels > *');
  if (!originalLabels.length) { alert('Nenhuma etiqueta para imprimir.'); return; }

  const { wCm, hCm } = getLabelSizeCm(state.cfg);
  const W = cmToCss(wCm), H = cmToCss(hCm);
  const cols = state.cfg.colsPerPage || 3;

  const container = document.createElement('div');
  container.id = 'appPrintContainer';
  container.style.cssText = `--label-width:${W};--label-height:${H};--cols:${cols};--gap:0.35cm;`;

  const grid = document.createElement('div');
  grid.className = 'print-grid';

  originalLabels.forEach(el => grid.appendChild(el.cloneNode(true)));
  container.appendChild(grid);
  document.body.appendChild(container);

  document.body.classList.remove('print-errors', 'mask-print-errors', 'printing-labels');
  document.body.classList.add('printing-labels');
  if (state.cfg.printErrors) document.body.classList.add('print-errors');
  if (state.cfg.printErrors && state.cfg.maskPrintErrors) document.body.classList.add('mask-print-errors');

  installAppPrintCleanup();
  window.print();
}

/* ============ NF-e: BAIXAR PDF ============ */
async function handleDownloadNfePdf(){
  try{
    const blob=await generateLabelsPDFBlob();
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=`etiquetas-${new Date().toISOString().slice(0,10)}.pdf`;
    document.body.appendChild(a);a.click();document.body.removeChild(a);
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }catch(e){
    if(e&&e.message==='canceled')return;
    console.error(e);alert(e&&e.message?e.message:'Erro ao gerar PDF.');
  }
}

/* ============ NF-e: NOVA JANELA ============ */
async function handlePrintNfeViaBlank(){
  try{
    const blob=await generateLabelsPDFBlob();
    const url=URL.createObjectURL(blob);
    const win=window.open(url,'_blank');
    if(!win){alert('Permita pop-ups para imprimir.');return;}
    setTimeout(()=>{try{win.print();}catch(e){}},900);
    setTimeout(()=>URL.revokeObjectURL(url),120000);
  }catch(e){
    if(e&&e.message==='canceled')return;
    console.error(e);alert(e&&e.message?e.message:'Erro ao gerar PDF.');
  }
}

function getNfeOutputMode(){return state.cfg.outputMode||'app';}
function updateNfeMainButton(){
  const btn=document.getElementById('btnMainNfe');
  if(!btn)return;
  btn.textContent=OUTPUT_LABELS[getNfeOutputMode()]||'Imprimir';
}
function handleNfeMainClick(){
  const mode=getNfeOutputMode();
  if(mode==='download')return handleDownloadNfePdf();
  if(mode==='blank')return handlePrintNfeViaBlank();
  return handlePrintNfeFromApp();
}

function highlightTerms(txt,hs){
  if(!hs||!hs.length)return txt;
  const sorted=[...hs].sort((a,b)=>b.term.length-a.term.length);
  let out=txt;
  for(const h of sorted){
    if(!h.term)continue;
    const rx=new RegExp(`(${escapeRegex(h.term)})`,'gi');
    out=out.replace(rx,`<span style="color:${h.color};">$1</span>`);
  }
  return out;
}

function updateDateFilters(){
  const df=$('#dateFilters');
  if(state.availableDates.length>0){df.classList.remove('hidden');updateDateRangeTags();}
  else df.classList.add('hidden');
  updateDateFilterSummary();
}
function updateDateRangeTags(){
  const c=$('#dateRangeTags');c.innerHTML='';
  const groups={};
  state.availableDates.forEach(d=>{const k=d.slice(0,7);(groups[k]=groups[k]||[]).push(d);});
  Object.keys(groups).sort().reverse().forEach(k=>{
    const[y,mo]=k.split('-');
    const names=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
    const tag=document.createElement('div');
    tag.className='date-tag';
    tag.textContent=`${names[parseInt(mo)-1]}/${y}`;
    tag.dataset.start=groups[k][0];
    tag.dataset.end=groups[k][groups[k].length-1];
    tag.addEventListener('click',()=>{
      $('#filterStartDate').value=tag.dataset.start;
      $('#filterEndDate').value=tag.dataset.end;
      $('#filterStartTime').value='00:00';
      $('#filterEndTime').value='23:59';
      applyDateFilter();
    });
    c.appendChild(tag);
  });
}
function updateDateFilterSummary(){
  const s=$('#dateRangeSummary');
  if(state.dateFilter.startDate&&state.dateFilter.endDate){
    const a=new Date(state.dateFilter.startDate+'T'+state.dateFilter.startTime);
    const b=new Date(state.dateFilter.endDate+'T'+state.dateFilter.endTime);
    const o={day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'};
    s.textContent=`Filtrando de ${a.toLocaleDateString('pt-BR',o)} até ${b.toLocaleDateString('pt-BR',o)}`;
  }else s.textContent='Nenhum filtro aplicado';
}
function applyDateFilter(){
  const sd=$('#filterStartDate').value,ed=$('#filterEndDate').value;
  const st=$('#filterStartTime').value,et=$('#filterEndTime').value;
  if(sd&&ed&&sd>ed){alert('Data inicial maior que final.');return;}
  state.dateFilter={startDate:sd||null,endDate:ed||null,startTime:st,endTime:et};
  render();updateDateFilterSummary();
}
function clearDateFilter(){
  $('#filterStartDate').value='';$('#filterEndDate').value='';
  $('#filterStartTime').value='00:00';$('#filterEndTime').value='23:59';
  state.dateFilter={startDate:null,endDate:null,startTime:'00:00',endTime:'23:59'};
  render();updateDateFilterSummary();
}

function applyOrientation(){
  const o=state.cfg.orientation;
  let w=state.cfg.labelWidth,h=state.cfg.labelHeight;
  if(o==='portrait'&&w>h){state.cfg.labelWidth=h;state.cfg.labelHeight=w;}
  else if(o==='landscape'&&h>w){state.cfg.labelWidth=h;state.cfg.labelHeight=w;}
}
function updateBadge(){
  const b=document.getElementById('sizeBadge');if(!b)return;
  const{wCm,hCm}=getLabelSizeCm(state.cfg);
  b.textContent=state.cfg.unit==='cm'
    ?`${state.cfg.labelWidth}×${state.cfg.labelHeight} cm`
    :`${state.cfg.labelWidth}×${state.cfg.labelHeight} ${state.cfg.unit} (${roundTo(wCm,2)}×${roundTo(hCm,2)} cm)`;
}

function render(){
  const mount=$('#labels');
  const{wCm,hCm}=getLabelSizeCm(state.cfg);
  const W=cmToCss(wCm),H=cmToCss(hCm);
  mount.style.setProperty('--label-width',W);
  mount.style.setProperty('--label-height',H);
  mount.style.setProperty('--cols',state.cfg.colsPerPage);
  mount.style.setProperty('--rows',state.cfg.rowsPerPage);
  mount.style.setProperty('--gap','0.35cm');
  updateBadge();
  mount.innerHTML='';
  const issues=[];
  const items=buildNfeItems();
  const rows=state.cfg.rowsPerPage||0;
  const cols=state.cfg.colsPerPage||3;
  const perPage=rows>0?rows*cols:Infinity;

  items.forEach((it,i)=>{
    const{data,errs,isErr}=it;
    const card=document.createElement('div');
    card.className='label'+(isErr?' problem':'');
    card.style.width=W;card.style.height=H;
    const hd=document.createElement('div');hd.className='label-header';
    if(state.cfg.logo){
      const im=document.createElement('img');
      im.src=state.cfg.logo;im.alt='';
      im.style.maxHeight='34px';im.style.width='100%';im.style.objectFit='contain';
      im.onerror=function(){this.style.display='none';};
      hd.appendChild(im);
    }
    card.appendChild(hd);
    if(state.cfg.fields.includes('xProd')){
      const h3=document.createElement('h3');
      const raw=data.xProd||'(Sem nome)';
      if(state.cfg.termHighlights&&state.cfg.termHighlights.length>0)h3.innerHTML=highlightTerms(raw,state.cfg.termHighlights);
      else h3.textContent=raw;
      card.appendChild(h3);
    }
    const meta=document.createElement('div');meta.className='meta';
    function addLine(f,label,v){
      if(!state.cfg.fields.includes(f))return;
      const d=document.createElement('div');
      d.textContent=label+': '+(v??'-');
      if(state.cfg.highlightField===f)d.classList.add('highlighted');
      if(checkRuleCondition(f,v))d.classList.add('highlighted-rule');
      meta.appendChild(d);
    }
    addLine('cEAN','EAN',data.cEAN||'-');
    addLine('cProd','Código',data.cProd||'-');
    addLine('nNF','NF',data.nNF||'-');
    addLine('qCom','Qtd',Number.isFinite(data.qCom)?data.qCom:(data.qComStr||'-'));
    addLine('uCom','Un',data.uCom||'-');
    addLine('vUnCom','Preço',data.vUnCom?('R$ '+data.vUnCom):'-');
    addLine('emit','Emitente',data.emit||'-');
    addLine('dest','Dest',data.dest||'-');
    card.appendChild(meta);
    const ft=document.createElement('div');ft.className='footer';
    if(isErr)ft.textContent='ERRO: '+errs.join('; ');
    else ft.textContent=`produto original • fracionado pelo CNPJ: ${data.emitCnpj?formatCNPJ(data.emitCnpj):'-'}`;
    card.appendChild(ft);
    mount.appendChild(card);
    if(isErr)issues.push({title:data.xProd||'(sem nome)',errs});
    if(rows>0&&(i+1)%perPage===0&&i<items.length-1){
      const br=document.createElement('div');br.className='label-page-break';mount.appendChild(br);
    }
  });
  $('#countLabels').textContent=`${items.length} de ${state.labels.length} etiquetas`;
  const ul=$('#issues');ul.innerHTML='';
  if(!issues.length){
    const li=document.createElement('li');li.textContent='Sem erros';li.className='no-issues';ul.appendChild(li);
  }else{
    issues.forEach(it=>{const li=document.createElement('li');li.textContent=`${it.title} — ${it.errs.join('; ')}`;ul.appendChild(li);});
  }
  const ep=$('#erroPanel');
  if(!issues.length){ep.classList.add('bg-green-50','border-green-200');ep.classList.remove('bg-yellow-50','border-yellow-200');}
  else{ep.classList.add('bg-yellow-50','border-yellow-200');ep.classList.remove('bg-green-50','border-green-200');}
}

function renderPrintPreview(){
  const pm=$('#previewLabels');pm.innerHTML='';
  const src=$('#labels').children;
  const{wCm,hCm}=getLabelSizeCm(state.cfg);
  const W=cmToCss(wCm),H=cmToCss(hCm);
  pm.style.display='grid';
  pm.style.gridTemplateColumns=`repeat(${state.cfg.colsPerPage}, ${W})`;
  pm.style.gap='0.35cm';
  pm.style.justifyContent='center';
  pm.style.width='100%';pm.style.margin='0 auto';
  const pc=$('#printPreviewContent');
  pc.classList.toggle('mask-print-errors',state.cfg.printErrors&&state.cfg.maskPrintErrors);
  for(let i=0;i<src.length;i++)pm.appendChild(src[i].cloneNode(true));
  $('#printPreviewModal').style.display='block';
}

async function readFilesAsText(files){
  return Promise.all(Array.from(files).map(f=>new Promise((res,rej)=>{
    const fr=new FileReader();
    fr.onload=()=>res({name:f.name,text:String(fr.result||'')});
    fr.onerror=()=>rej(fr.error);
    fr.readAsText(f);
  })));
}

async function handleFiles(files){
  if(!files||!files.length)return;
  $('#file-name').textContent=`${files.length} arquivo(s) pronto(s) para processar`;
  try{
    const texts=await readFilesAsText(files);
    const all=[],dates=new Set();
    for(const{name,text:t}of texts){
      try{
        if(!t||(!t.trim().startsWith('<?xml')&&!t.trim().startsWith('<nfe')))throw new Error('XML inválido');
        const doc=parseXml(t);
        const data=extractFromDoc(doc);
        if(data.dataEmissao)dates.add(data.dataEmissao);
        for(const item of data.items)all.push(...expandByFracionamento({...item,dataEmissao:data.dataEmissao,horaEmissao:data.horaEmissao}));
      }catch(e){
        all.push({xProd:`(Erro no arquivo ${name})`,qComStr:'-',uCom:'-',vUnCom:'-',cEAN:'',cProd:'',emit:'',emitCnpj:'',dest:'',nNF:'',dataEmissao:'',horaEmissao:'',_fatalError:String(e.message||e)});
      }
    }
    state.availableDates=Array.from(dates).sort();
    state.labels=all;
    updateDateFilters();render();
  }catch(e){console.error(e);alert('Falha ao ler arquivos.');}
}

function handleLogoUpload(ev){
  const f=ev.target.files[0];if(!f)return;
  if(!f.type.match('image.*')){alert('Selecione uma imagem.');return;}
  const fr=new FileReader();
  fr.onload=(e)=>{const b64=e.target.result;$('#cfgLogo').value=b64;$('#logoPreview').src=b64;$('#logoPreview').style.display='block';updateLogoButtonState(true);};
  fr.readAsDataURL(f);
}
function updateLogoButtonState(has){
  const b=$('#logoUploadButton');
  if(has){b.textContent='Remover';b.classList.remove('bg-slate-100','hover:bg-slate-200');b.classList.add('btn-remove');b.setAttribute('data-state','remove');}
  else{b.textContent='Upload';b.classList.remove('btn-remove');b.classList.add('bg-slate-100','hover:bg-slate-200');b.setAttribute('data-state','upload');}
}
function removeLogo(){$('#cfgLogo').value='';$('#logoPreview').style.display='none';$('#logoPreview').src='';updateLogoButtonState(false);}
function createTermHighlightRow(term='',color='#ff0000'){
  const row=document.createElement('div');row.className='term-highlight-row';
  const ti=document.createElement('input');ti.type='text';ti.placeholder='Termo';ti.value=term;ti.className='term-input';
  const ci=document.createElement('input');ci.type='color';ci.value=color;ci.className='color-input';
  const rb=document.createElement('button');rb.type='button';rb.innerHTML='&times;';rb.className='btn-remove-term';rb.title='Remover';
  rb.addEventListener('click',()=>row.remove());
  row.append(ti,ci,rb);return row;
}
function populateTermHighlights(){
  const c=$('#termHighlightContainer');c.innerHTML='';
  if(state.cfg.termHighlights&&state.cfg.termHighlights.length>0)state.cfg.termHighlights.forEach(h=>c.appendChild(createTermHighlightRow(h.term,h.color)));
  else c.appendChild(createTermHighlightRow());
}
function collectTermHighlights(){
  const rows=$('#termHighlightContainer').querySelectorAll('.term-highlight-row');
  const out=[];
  rows.forEach(r=>{
    const t=r.querySelector('.term-input')?.value.trim()||'';
    const c=r.querySelector('.color-input')?.value||'#000000';
    if(t)out.push({term:t,color:c});
  });
  return out;
}

/* ============ OFFLINE & BACKUP ============ */
const DB_NAME='EtiquetadoraOfflineDB',DB_VERSION=1,STORE_NAME='handles';
let db=null;
function openIndexedDB(){return new Promise((res,rej)=>{if(db)return res(db);const r=indexedDB.open(DB_NAME,DB_VERSION);r.onerror=()=>rej(r.error);r.onsuccess=()=>{db=r.result;res(db);};r.onupgradeneeded=(e)=>{const d=e.target.result;if(!d.objectStoreNames.contains(STORE_NAME))d.createObjectStore(STORE_NAME);};});}
async function saveFolderHandle(h){const idb=await openIndexedDB();const tx=idb.transaction(STORE_NAME,'readwrite');tx.objectStore(STORE_NAME).put(h,'offlineFolder');return new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});}
async function getFolderHandle(){const idb=await openIndexedDB();const tx=idb.transaction(STORE_NAME,'readonly');const r=tx.objectStore(STORE_NAME).get('offlineFolder');return new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
async function saveFileToFolder(folder,path,content,isBin=false){
  if(!isBin&&typeof content!=='string')content=String(content);
  const parts=path.split('/');const name=parts.pop();let cur=folder;
  for(const p of parts)if(p)cur=await cur.getDirectoryHandle(p,{create:true});
  const fh=await cur.getFileHandle(name,{create:true});
  const w=await fh.createWritable();
  try{await w.write(content);}finally{await w.close();}
}
async function getAllResourcePaths(){
  const base=['index.html','manifest.json','sw.js','tools/tools.js',...MAG.tools.map(t=>'tools/'+t.id+'.js')];let icons=[];
  try{const res=await fetch('/Gerador-de-etiqueta-pwa/manifest.json');const m=await res.json();if(m.icons)icons.push(...m.icons.map(i=>i.src));if(m.screenshots)icons.push(...m.screenshots.map(s=>s.src));}catch(e){}
  const all=[...new Set([...base,...icons])];
  return all.map(p=>p.replace(/^\//,'')).filter(Boolean);
}
async function fetchTailwindCss(){
  const urls=['https://cdn.tailwindcss.com','https://cdn.jsdelivr.net/npm/tailwindcss@2/dist/tailwind.min.css','https://unpkg.com/tailwindcss@^1/dist/tailwind.min.css'];
  for(const u of urls){
    try{const c=new AbortController();const t=setTimeout(()=>c.abort(),8000);const r=await fetch(u,{signal:c.signal});clearTimeout(t);if(r.ok){const txt=await r.text();if(txt&&txt.length>100)return txt;}}catch(e){}
  }
  return `/* Fallback */ .flex{display:flex}.grid{display:grid}.p-4{padding:1rem}`;
}
async function copyAppToLocalFolder(folder,cb){
  cb('⏳ Buscando lista...');const paths=await getAllResourcePaths();let i=0;
  cb('⏳ Baixando Tailwind...');const css=await fetchTailwindCss();
  await saveFileToFolder(folder,'tailwind.css',css);
  for(const p of paths){
    i++;cb(`⏳ Copiando ${p} (${i}/${paths.length})...`);
    let url=`/Gerador-de-etiqueta-pwa/${p}`;
    try{let r=await fetch(url);if(!r.ok){url=`/${p}`;r=await fetch(url);}if(!r.ok)continue;
      const ct=r.headers.get('content-type')||'';const isBin=ct.startsWith('image/')||ct.startsWith('application/octet-stream');
      if(isBin)await saveFileToFolder(folder,p,await r.blob(),true);
      else await saveFileToFolder(folder,p,await r.text());
    }catch(e){console.error(e);}
  }
  cb('⏳ Adaptando index.html...');
  const res=await fetch('/Gerador-de-etiqueta-pwa/index.html');let html=await res.text();
  html=html.replace(/<script src="https:\/\/cdn\.tailwindcss\.com"><\/script>/,'<link rel="stylesheet" href="tailwind.css">');
  await saveFileToFolder(folder,'index.html',html);
  cb('✅ Cópia offline concluída!');
}
async function requestOfflineFolder(){
  if(!window.showDirectoryPicker){alert('Use Chrome/Edge/Opera.');return null;}
  try{const h=await window.showDirectoryPicker();const p=await h.requestPermission({mode:'readwrite'});if(p==='granted'){await saveFolderHandle(h);return h;}return null;}catch(e){return null;}
}
async function createOfflineCopy(){
  let h=await getFolderHandle();
  if(!h)h=await requestOfflineFolder();
  else{try{if((await h.requestPermission({mode:'readwrite'}))!=='granted')h=await requestOfflineFolder();}catch(e){h=await requestOfflineFolder();}}
  if(!h)return;
  await copyAppToLocalFolder(h,msg=>{$('#offlineStatus').innerHTML=msg;});
}
async function saveBackupToFolder(){
  const h=await getFolderHandle();
  if(!h){alert('Configure uma pasta offline primeiro.');return;}
  if((await h.requestPermission({mode:'readwrite'}))!=='granted'){alert('Permissão negada.');return;}
  try{
    const bdir=await h.getDirectoryHandle('backup',{create:true});
    const data={};
    for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);data[k]=localStorage.getItem(k);}
    if(!Object.keys(data).length){alert('Sem dados.');return;}
    const n=new Date();
    const ts=`${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}_${String(n.getHours()).padStart(2,'0')}-${String(n.getMinutes()).padStart(2,'0')}-${String(n.getSeconds()).padStart(2,'0')}`;
    const fn=`backup_${ts}.json`;
    const content=JSON.stringify(data,null,2);
    await saveFileToFolder(bdir,fn,content);
    $('#offlineStatus').innerHTML=`✅ Backup: backup/${fn} (${content.length} bytes)`;
    alert('Backup salvo!');
  }catch(e){alert('Falha: '+e.message);}
}
async function restoreBackupFromFolder(){
  const h=await getFolderHandle();
  if(!h){alert('Configure pasta offline primeiro.');return;}
  if((await h.requestPermission({mode:'readwrite'}))!=='granted'){alert('Permissão negada.');return;}
  try{
    const bdir=await h.getDirectoryHandle('backup',{create:false});
    const files=[];
    for await(const e of bdir.values())if(e.kind==='file'&&e.name.endsWith('.json'))files.push(e);
    if(!files.length){alert('Sem backups.');return;}
    files.sort((a,b)=>b.name.localeCompare(a.name));
    const sel=prompt(`Escolha um backup:\n${files.map((f,i)=>`${i+1} - ${f.name}`).join('\n')}`,'1');
    if(!sel)return;
    const idx=parseInt(sel)-1;
    if(isNaN(idx)||idx<0||idx>=files.length){alert('Inválido.');return;}
    const fh=await bdir.getFileHandle(files[idx].name);
    const txt=await(await fh.getFile()).text();
    const data=JSON.parse(txt);
    for(const[k,v]of Object.entries(data))localStorage.setItem(k,v);
    const saved=localStorage.getItem('mag_labels_cfg');
    if(saved)Object.assign(state.cfg,JSON.parse(saved));
    applyOrientation();updateNfeMainButton();render();
    alert('Backup restaurado!');
    $('#cfgModal').classList.remove('active');
  }catch(e){alert('Falha: '+e.message);}
}

document.addEventListener('DOMContentLoaded',()=>{
  const saved=localStorage.getItem('mag_labels_cfg');
  if(saved){
    const s=JSON.parse(saved);Object.assign(state.cfg,s);
    if(typeof s.labelWidth==='undefined')state.cfg.labelWidth=6;
    if(typeof s.labelHeight==='undefined')state.cfg.labelHeight=4;
    if(typeof s.colsPerPage==='undefined')state.cfg.colsPerPage=3;
    if(typeof s.rowsPerPage==='undefined')state.cfg.rowsPerPage=0;
    if(typeof s.unit==='undefined')state.cfg.unit='cm';
    if(typeof s.orientation==='undefined')state.cfg.orientation='portrait';
    if(typeof s.printErrors==='undefined')state.cfg.printErrors=false;
    if(typeof s.showErrors==='undefined')state.cfg.showErrors=true;
    if(typeof s.sortOrder==='undefined')state.cfg.sortOrder='nNF-asc';
    if(typeof s.highlightField==='undefined')state.cfg.highlightField='nNF';
    if(typeof s.highlightFieldRule==='undefined')state.cfg.highlightFieldRule='qCom';
    if(typeof s.ruleCondition==='undefined')state.cfg.ruleCondition='qtyGreaterThan1';
    if(typeof s.customRule==='undefined')state.cfg.customRule='';
    if(typeof s.termHighlights==='undefined')state.cfg.termHighlights=[];
    if(typeof s.maskPrintErrors==='undefined')state.cfg.maskPrintErrors=false;
    if(typeof s.outputMode==='undefined')state.cfg.outputMode='app';
    applyOrientation();
  }

  $('#btnSelect').addEventListener('click',()=>$('#xmlInput').click());
  $('#xmlInput').addEventListener('change',e=>{const f=e.target.files;if(f&&f.length)handleFiles(f);});
  const drop=document.getElementById('drop');
  ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('ring','ring-2','ring-slate-300');}));
  ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('ring','ring-2','ring-slate-300');}));
  drop.addEventListener('drop',e=>{e.preventDefault();const dt=e.dataTransfer;if(dt&&dt.files&&dt.files.length)handleFiles(dt.files);});
  $('#btnClear').addEventListener('click',()=>{state.labels=[];state.availableDates=[];render();$('#file-name').textContent='Nenhum arquivo selecionado';updateDateFilters();});
  $('#btnMainNfe').addEventListener('click',handleNfeMainClick);
  updateNfeMainButton();
  $('#btnPreview').addEventListener('click',renderPrintPreview);
  $('#closePreview').addEventListener('click',()=>{$('#printPreviewModal').style.display='none';});
  $('#printFromPreview').addEventListener('click',()=>handlePrintNfeFromApp());
  $('#applyDateFilter').addEventListener('click',applyDateFilter);
  $('#clearDateFilter').addEventListener('click',clearDateFilter);

  $('#cfgRuleCondition').addEventListener('change',function(){$('#customRuleConfig').classList.toggle('hidden',this.value!=='custom');});
  $('#cfgOrientation').addEventListener('change',function(){
    const o=this.value;let w=parseFloat($('#cfgLabelWidth').value)||6;let h=parseFloat($('#cfgLabelHeight').value)||4;
    if(o==='portrait'&&w>h){$('#cfgLabelWidth').value=h;$('#cfgLabelHeight').value=w;}
    else if(o==='landscape'&&h>w){$('#cfgLabelWidth').value=h;$('#cfgLabelHeight').value=w;}
    updateColsRowsFitHint();
  });
  $('#cfgUnit').addEventListener('change',function(){
    const n=this.value,o=this.dataset.prevUnit||'cm';
    const wi=$('#cfgLabelWidth'),hi=$('#cfgLabelHeight');
    const w=parseFloat(wi.value)||0,h=parseFloat(hi.value)||0;
    if(o!=='%'&&n!=='%'){
      const nw=convertPhysicalUnit(w,o,n),nh=convertPhysicalUnit(h,o,n);
      if(nw!==null)wi.value=roundTo(nw,3);
      if(nh!==null)hi.value=roundTo(nh,3);
    }
    this.dataset.prevUnit=n;updateColsRowsFitHint();
  });
  ['#cfgLabelWidth','#cfgLabelHeight','#cfgColsPerPage','#cfgRowsPerPage'].forEach(s=>{$(s).addEventListener('input',updateColsRowsFitHint);});
  function updateColsRowsFitHint(){
    const el=$('#colsRowsFitHint');if(!el)return;
    const u=$('#cfgUnit').value;
    const w=parseFloat($('#cfgLabelWidth').value)||0;
    const h=parseFloat($('#cfgLabelHeight').value)||0;
    const c=parseInt($('#cfgColsPerPage').value)||1;
    const r=parseInt($('#cfgRowsPerPage').value)||0;
    const gap=0.35;
    const{wCm,hCm}=getLabelSizeCm({labelWidth:w,labelHeight:h,unit:u});
    if(wCm<=0||hCm<=0){el.textContent='';return;}
    const mc=Math.max(1,Math.floor((PRINT_AREA_CM.width+gap)/(wCm+gap)));
    const mr=Math.max(1,Math.floor((PRINT_AREA_CM.height+gap)/(hCm+gap)));
    el.textContent=`Tamanho real: ${roundTo(wCm,2)}×${roundTo(hCm,2)} cm — cabem até ${mc} coluna(s) e ${mr} linha(s) por folha A4.`;
  }
  function openCfg(){
    $('#cfgOutputMode').value=state.cfg.outputMode||'app';
    $('#cfgLogo').value=state.cfg.logo||'';
    $('#cfgFracRule').value=state.cfg.fracRule||'none';
    $('#cfgFracN').value=state.cfg.fracN||1;
    $('#cfgLabelWidth').value=state.cfg.labelWidth||6;
    $('#cfgLabelHeight').value=state.cfg.labelHeight||4;
    $('#cfgColsPerPage').value=state.cfg.colsPerPage||3;
    $('#cfgRowsPerPage').value=state.cfg.rowsPerPage||0;
    $('#cfgUnit').value=state.cfg.unit||'cm';
    $('#cfgUnit').dataset.prevUnit=state.cfg.unit||'cm';
    $('#cfgOrientation').value=state.cfg.orientation||'portrait';
    $$('.cfgField').forEach(el=>el.checked=state.cfg.fields.includes(el.value));
    $('#cfgShowErrors').checked=state.cfg.showErrors;
    $('#cfgPrintErrors').checked=state.cfg.printErrors;
    $('#cfgMaskPrintErrors').checked=state.cfg.maskPrintErrors;
    $('#cfgSortOrder').value=state.cfg.sortOrder||'nNF-asc';
    $('#cfgHighlightField').value=state.cfg.highlightField||'nNF';
    $('#cfgHighlightFieldRule').value=state.cfg.highlightFieldRule||'qCom';
    $('#cfgRuleCondition').value=state.cfg.ruleCondition||'qtyGreaterThan1';
    $('#cfgCustomRule').value=state.cfg.customRule||'';
    $('#customRuleConfig').classList.toggle('hidden',state.cfg.ruleCondition!=='custom');
    if(state.cfg.logo&&state.cfg.logo.startsWith('data:image')){$('#logoPreview').src=state.cfg.logo;$('#logoPreview').style.display='block';updateLogoButtonState(true);}
    else{$('#logoPreview').style.display='none';updateLogoButtonState(false);}
    populateTermHighlights();updateColsRowsFitHint();
    $('#cfgModal').classList.add('active');
  }
  function closeCfg(){$('#cfgModal').classList.remove('active');}
  $('#cnfPrint').addEventListener('click',openCfg);
  $('#cfgCancel').addEventListener('click',closeCfg);
  $('#cfgSave').addEventListener('click',()=>{
    state.cfg.outputMode=$('#cfgOutputMode').value;
    state.cfg.logo=$('#cfgLogo').value.trim();
    state.cfg.fracRule=$('#cfgFracRule').value;
    state.cfg.fracN=num($('#cfgFracN').value,1);
    state.cfg.fields=$$('.cfgField').filter(n=>n.checked).map(n=>n.value);
    state.cfg.showErrors=$('#cfgShowErrors').checked;
    state.cfg.printErrors=$('#cfgPrintErrors').checked;
    state.cfg.maskPrintErrors=$('#cfgMaskPrintErrors').checked;
    state.cfg.sortOrder=$('#cfgSortOrder').value;
    state.cfg.highlightField=$('#cfgHighlightField').value;
    state.cfg.highlightFieldRule=$('#cfgHighlightFieldRule').value;
    state.cfg.ruleCondition=$('#cfgRuleCondition').value;
    state.cfg.customRule=$('#cfgCustomRule').value;
    state.cfg.termHighlights=collectTermHighlights();
    state.cfg.labelWidth=parseFloat($('#cfgLabelWidth').value)||6;
    state.cfg.labelHeight=parseFloat($('#cfgLabelHeight').value)||4;
    state.cfg.colsPerPage=parseInt($('#cfgColsPerPage').value)||3;
    state.cfg.rowsPerPage=parseInt($('#cfgRowsPerPage').value)||0;
    state.cfg.unit=$('#cfgUnit').value;
    state.cfg.orientation=$('#cfgOrientation').value;
    applyOrientation();
    localStorage.setItem('mag_labels_cfg',JSON.stringify(state.cfg));
    closeCfg();render();updateNfeMainButton();
  });
  $('#addTermHighlight').addEventListener('click',()=>{$('#termHighlightContainer').appendChild(createTermHighlightRow());});
  $('#logoUploadButton').addEventListener('click',function(){
    if(this.getAttribute('data-state')==='upload')$('#logoUpload').click();
    else removeLogo();
  });
  $('#logoUpload').addEventListener('change',handleLogoUpload);
  $('#showXmlExample').addEventListener('click',e=>{e.preventDefault();$('#xmlExampleModal').style.display='block';});
  $('#closeXmlExample').addEventListener('click',()=>{$('#xmlExampleModal').style.display='none';});
  window.addEventListener('click',e=>{
    if(e.target===$('#xmlExampleModal'))$('#xmlExampleModal').style.display='none';
    if(e.target===$('#cfgModal')||e.target.classList.contains('modal-backdrop'))closeCfg();
  });
  $('#cfgModal').addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeCfg();});
  $('#createOfflineCopy').addEventListener('click',createOfflineCopy);
  $('#backupSettings').addEventListener('click',saveBackupToFolder);
  $('#restoreBackup').addEventListener('click',restoreBackupFromFolder);

  updateNfeMainButton();
  render();
});

