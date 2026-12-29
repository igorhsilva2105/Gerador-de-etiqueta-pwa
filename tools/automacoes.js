/* Sessão Automações — item 1: criador/executor de fluxos (a saída de uma ferramenta vira entrada da próxima) */
MAG.tool({
  id:'automacoes',section:'auto',icon:'🛠️',name:'Criador de Automações',
  desc:'Monte fluxos que ligam várias ferramentas, passando o resultado de uma para a próxima, e execute-os.',
  panelHtml:`<div id="tab-automacoes" class="tab-panel hidden"><div id="autoRoot"></div></div>`
});

(function(){
  const KEY='mag_automacoes';
  const uid=()=>Math.random().toString(36).slice(2,9);
  const toolOf=id=>MAG.tools.find(t=>t.id===id);
  const usaveis=()=>MAG.tools.filter(t=>MAG.auto[t.id]);
  const rotulo=t=>t.icon+' '+t.name;
  let autos=[],editing=null,stop=null;

  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function btn(text,cls,fn){const b=el('button','px-3 py-1.5 rounded-lg text-sm '+cls,text);b.type='button';b.addEventListener('click',fn);return b;}
  const CLS={pri:'bg-slate-900 text-white hover:bg-black',sec:'border border-slate-300 hover:bg-slate-100',bad:'bg-red-100 text-red-700 hover:bg-red-200'};
  const card=()=>el('div','bg-white border border-slate-200 rounded-xl p-4 mb-3');
  const root=()=>document.getElementById('autoRoot');
  const show=(...n)=>root().replaceChildren(...n);

  function salvar(){try{localStorage.setItem(KEY,JSON.stringify(autos));}catch(e){}}
  function carregar(){
    try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v)){autos=v;return;}}catch(e){}
    /* exemplo inicial: o fluxo Unificador + Etiqueta Maior -> Pareador */
    autos=[{id:'ex1',name:'Automação 1',steps:[
      {uid:'s1',tool:'unificador',inputs:{pdf:'ask'}},
      {uid:'s2',tool:'etiquetamaior',inputs:{xml:'ask'}},
      {uid:'s3',tool:'pareador',inputs:{env:'s1:pdf',nf:'s2:pdf'}}]}];
  }
  const valida=a=>a.steps.every(s=>MAG.auto[s.tool]);

  /* ---------- lista ---------- */
  function lista(){
    const head=el('div','flex items-center justify-between mb-4');
    const t=el('div');t.append(el('h2','text-lg font-semibold','Automações'),el('p','text-sm text-slate-500','Cada passo roda uma ferramenta; o resultado pode alimentar o passo seguinte.'));
    head.append(t,btn('＋ Nova automação',CLS.pri,()=>editar({id:uid(),name:'',steps:[]},true)));
    const itens=autos.map(a=>{
      const c=card(),row=el('div','flex flex-wrap items-center justify-between gap-3');
      const info=el('div');
      info.append(el('div','font-semibold',a.name||'(sem nome)'),
        el('div','text-sm text-slate-500',a.steps.map(s=>{const t=toolOf(s.tool);return t?rotulo(t):'⚠️ '+s.tool;}).join('  →  ')||'Sem passos'));
      const acoes=el('div','flex gap-2');
      const ok=a.steps.length&&valida(a);
      const run=btn('▶ Executar',CLS.pri,()=>executar(a));run.disabled=!ok;
      if(!ok)run.title='Alguma ferramenta deste fluxo não está instalada';
      acoes.append(run,btn('Editar',CLS.sec,()=>editar(JSON.parse(JSON.stringify(a)),false)),
        btn('Excluir',CLS.bad,()=>{if(confirm('Excluir "'+a.name+'"?')){autos=autos.filter(x=>x!==a);salvar();lista();}}));
      row.append(info,acoes);c.append(row);return c;
    });
    if(!itens.length)itens.push(el('p','text-sm text-slate-500','Nenhuma automação ainda. Crie a primeira.'));
    show(head,...itens);
  }

  /* ---------- editor ---------- */
  function opcoesFonte(a,i,inp){
    const o=[['ask','📎 Pedir o arquivo ao usuário']];
    a.steps.slice(0,i).forEach((s,k)=>{
      const def=MAG.auto[s.tool],t=toolOf(s.tool);if(!def)return;
      def.outputs.filter(x=>x.kind===inp.kind).forEach(x=>o.push([s.uid+':'+x.id,'Resultado do passo '+(k+1)+' · '+rotulo(t)+' — '+x.label]));
    });
    return o;
  }
  function editar(a,novo){
    editing=a;
    const nome=el('input','w-full max-w-md rounded-md border border-slate-300 p-2 text-sm');
    nome.placeholder='Nome da automação';nome.value=a.name;nome.addEventListener('input',()=>{a.name=nome.value;});
    const passos=el('div','mt-4');
    const redesenhar=()=>{
      /* referências a passos que ficaram depois (ou sumiram) voltam para "pedir arquivo" */
      a.steps.forEach((s,i)=>Object.keys(s.inputs).forEach(k=>{
        const inp=MAG.auto[s.tool].inputs.find(x=>x.id===k);
        if(!opcoesFonte(a,i,inp).some(o=>o[0]===s.inputs[k]))s.inputs[k]='ask';
      }));
      passos.replaceChildren(...a.steps.map((s,i)=>{
        const c=card(),h=el('div','flex flex-wrap items-center gap-2 mb-2');
        h.append(el('span','font-semibold','Passo '+(i+1)));
        const sel=el('select','rounded-md border border-slate-300 p-1.5 text-sm');
        usaveis().forEach(t=>{const o=el('option','',rotulo(t));o.value=t.id;sel.append(o);});
        sel.value=s.tool;
        sel.addEventListener('change',()=>{s.tool=sel.value;s.inputs=Object.fromEntries(MAG.auto[s.tool].inputs.map(x=>[x.id,'ask']));redesenhar();});
        const sp=el('span','flex-1');
        h.append(sel,sp,
          btn('↑',CLS.sec,()=>{if(i){[a.steps[i-1],a.steps[i]]=[a.steps[i],a.steps[i-1]];redesenhar();}}),
          btn('↓',CLS.sec,()=>{if(i<a.steps.length-1){[a.steps[i+1],a.steps[i]]=[a.steps[i],a.steps[i+1]];redesenhar();}}),
          btn('✕',CLS.bad,()=>{a.steps.splice(i,1);redesenhar();}));
        c.append(h);
        MAG.auto[s.tool].inputs.forEach(inp=>{
          const r=el('div','flex flex-wrap items-center gap-2 mt-1');
          r.append(el('span','text-sm text-slate-600 w-48','Entrada: '+inp.label));
          const f=el('select','rounded-md border border-slate-300 p-1.5 text-sm');
          opcoesFonte(a,i,inp).forEach(([v,t])=>{const o=el('option','',t);o.value=v;f.append(o);});
          f.value=s.inputs[inp.id]||'ask';
          f.addEventListener('change',()=>{s.inputs[inp.id]=f.value;});
          r.append(f);c.append(r);
        });
        return c;
      }));
      if(!a.steps.length)passos.append(el('p','text-sm text-slate-500','Adicione o primeiro passo.'));
    };
    const add=el('select','rounded-md border border-slate-300 p-1.5 text-sm');
    usaveis().forEach(t=>{const o=el('option','',rotulo(t));o.value=t.id;add.append(o);});
    const barra=el('div','flex flex-wrap items-center gap-2 mt-2');
    barra.append(add,btn('＋ Adicionar passo',CLS.sec,()=>{
      a.steps.push({uid:uid(),tool:add.value,inputs:Object.fromEntries(MAG.auto[add.value].inputs.map(x=>[x.id,'ask']))});redesenhar();}));
    const fim=el('div','flex gap-2 mt-4');
    fim.append(btn('Salvar',CLS.pri,()=>{
      if(!a.name.trim())return alert('Dê um nome para a automação.');
      if(!a.steps.length)return alert('Adicione pelo menos um passo.');
      const i=autos.findIndex(x=>x.id===a.id);if(i<0)autos.push(a);else autos[i]=a;
      salvar();lista();}),btn('Cancelar',CLS.sec,lista));
    show(el('h2','text-lg font-semibold mb-3',novo?'Nova automação':'Editar automação'),nome,passos,barra,fim);
    redesenhar();
  }

  /* ---------- execução ---------- */
  const baixar=f=>{const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();};
  const aceita=(f,kind)=>new RegExp('\\.'+kind+'$','i').test(f.name);
  /* pede ao usuário os arquivos deste passo e espera ele confirmar */
  function pedir(box,step,tool,inputs){
    return new Promise((ok,cancel)=>{
      const got={},c=card();
      c.append(el('div','font-semibold mb-2','Envie os arquivos do passo: '+rotulo(tool)));
      const go=btn('Executar passo',CLS.pri,()=>{c.remove();ok(got);});go.disabled=true;
      inputs.forEach(inp=>{
        const z=el('label','block border-2 border-dashed border-slate-300 rounded-lg p-4 text-center cursor-pointer mb-2');
        const msg=el('span','text-sm text-slate-600','Clique ou solte: '+inp.label+' (.'+inp.kind+')');
        const fi=el('input');fi.type='file';fi.accept='.'+inp.kind;fi.multiple=!!inp.multiple;fi.hidden=true;
        const set=list=>{
          const fs=[...list].filter(f=>aceita(f,inp.kind));if(!fs.length)return;
          got[inp.id]=inp.multiple?fs:[fs[0]];msg.textContent='✅ '+inp.label+': '+fs.length+' arquivo(s)';
          go.disabled=!inputs.every(x=>got[x.id]);
        };
        fi.addEventListener('change',()=>set(fi.files));
        z.addEventListener('dragover',e=>e.preventDefault());
        z.addEventListener('drop',e=>{e.preventDefault();set(e.dataTransfer.files);});
        z.append(msg,fi);c.append(z);
      });
      const fimC=el('div','flex gap-2 mt-2');
      fimC.append(go,btn('Cancelar automação',CLS.bad,()=>{c.remove();cancel(new Error('Automação cancelada.'));}));
      c.append(fimC);
      box.append(c);
    });
  }
  async function executar(a){
    const status=a.steps.map(()=>'⏳'),notas=a.steps.map(()=>'');
    const lst=el('div'),box=el('div'),fim=el('div');
    const pintar=()=>lst.replaceChildren(...a.steps.map((s,i)=>{
      const r=el('div','py-1 text-sm');r.append(el('span','',status[i]+' Passo '+(i+1)+' · '+rotulo(toolOf(s.tool))+' '),el('span','text-slate-500',notas[i]));return r;}));
    const topo=el('div','flex items-center justify-between mb-3');
    topo.append(el('h2','text-lg font-semibold','▶ '+a.name),btn('← Voltar',CLS.sec,lista));
    show(topo,(()=>{const c=card();c.append(lst);return c;})(),box,fim);pintar();
    const res={};
    try{
      for(let i=0;i<a.steps.length;i++){
        const s=a.steps[i],tool=toolOf(s.tool),def=MAG.auto[s.tool],inputs={};
        const perguntar=def.inputs.filter(x=>s.inputs[x.id]==='ask');
        status[i]='🕓';notas[i]=perguntar.length?'aguardando arquivos':'';pintar();
        if(perguntar.length)Object.assign(inputs,await pedir(box,s,tool,perguntar));
        def.inputs.filter(x=>s.inputs[x.id]!=='ask').forEach(x=>{const [su,out]=s.inputs[x.id].split(':');inputs[x.id]=[res[su][out]];});
        status[i]='⚙️';notas[i]='processando...';pintar();
        res[s.uid]=await def.run(inputs);
        status[i]='✅';notas[i]=def.outputs.map(o=>res[s.uid][o.id]&&o.label).filter(Boolean).join(', ');pintar();
      }
      const ult=res[a.steps[a.steps.length-1].uid],def=MAG.auto[a.steps[a.steps.length-1].tool];
      fim.append(el('div','font-semibold mb-2','Concluído! O resultado foi baixado.'));
      def.outputs.forEach(o=>{const f=ult[o.id];if(!f)return;baixar(f);fim.append(btn('Baixar de novo: '+f.name,CLS.sec,()=>baixar(f)));});
    }catch(e){
      console.error(e);
      const i=status.findIndex(x=>x==='⚙️'||x==='🕓');
      if(i>=0){status[i]='❌';notas[i]=e.message||String(e);pintar();}
      box.replaceChildren();fim.append(el('div','text-red-700 text-sm','Automação interrompida: '+(e.message||e)));
    }
  }

  document.addEventListener('DOMContentLoaded',()=>{carregar();lista();});
})();
