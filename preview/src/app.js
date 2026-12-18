import { loadConfig, saveConfig, clearConfig } from './config.js';
import { readSheet, readAllSheets } from './sheets.js';

const $ = (s, root=document) => root.querySelector(s);
const state = {
  tab: 'inicio',
  theme: localStorage.getItem('sono-theme-mode') || 'system',
  accent: localStorage.getItem('sono-accent') || '#17191c',
  menuOpen: false,
  notice: '',
  transitionDirection: 1,
  transitionPending: false,
  scrollPositions: {},
  config: loadConfig(),
  accessToken: null,
  googleUser: null,
  googleTokenClient: null,
  data: { cultos: [], escalas: [], anuncios: [], louvores: [], links: [], acoes: [], membros: [] }
};

const demo = {
  cultos: [
    { id:'c1', data:'2026-12-19', titulo:'Culto de Sábado', horario:'09:00', descricao:'Programação semanal' },
    { id:'c2', data:'2026-12-23', titulo:'Culto de Oração', horario:'19:30', descricao:'Momento de oração e comunhão' }
  ],
  escalas: [
    { id:'e1', data:'2026-12-19', tipo:'Sonoplastia', nomes:['Milena','João Pedro'], observacoes:'Chegar com antecedência para a passagem de som.' },
    { id:'e2', data:'2026-12-23', tipo:'Sonoplastia', nomes:['Cristiano','Guilherme'], observacoes:'Culto de oração.' }
  ],
  anuncios: [
    { id:'a1', data:'2026-12-19', titulo:'Passagem de som', descricao:'Equipe reunida antes do culto para testar microfones e instrumentos.', ativo:true },
    { id:'a2', data:'2026-12-17', titulo:'Atualização do repertório', descricao:'Confira os louvores e materiais da próxima programação.', ativo:true }
  ],
  louvores: [{ id:'l1', data:'2026-12-19', musicas:['Louvor de abertura','Louvor especial'], observacoes:'Revisar as faixas antes do culto.' }],
  links: [], acoes: [], membros: []
};

const navItems = [
  ['inicio','⌂','Início'],
  ['escalas','▦','Escalas'],
  ['anuncios','◇','Anúncios'],
  ['membros','♙','Membros'],
  ['administracao','☷','Administração']
];
const titles = { inicio:'Início', escalas:'Escalas', anuncios:'Anúncios', membros:'Membros', administracao:'Administração', louvores:'Louvores', links:'Links úteis', acoes:'Ações rápidas', aparencia:'Aparência', conexao:'Conexão com planilha' };
const palettes = [['Preto','#17191c'],['Cinza','#555b63'],['Azul petróleo','#174b57'],['Azul profundo','#253b62'],['Verde escuro','#315b46'],['Vinho','#663b4b']];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today = () => { const d=new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); };
const fmt = d => d ? new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'}) : 'Data a confirmar';
const shortDate = d => d ? new Date(d+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'short'}) : '--';
const demoMode = () => new URLSearchParams(location.search).get('demo') === '1';
const sorted = key => [...(state.data[key] || [])].sort((a,b)=>String(a.data||'').localeCompare(String(b.data||'')));
function applyAppearance(){
  const root=document.documentElement;
  root.dataset.theme=state.theme;
  root.style.setProperty('--accent',state.accent);
  root.style.setProperty('--accent-contrast',state.accent==='#f4f5f6'?'#17191c':'#fff');
  localStorage.setItem('sono-theme-mode',state.theme);
  localStorage.setItem('sono-accent',state.accent);
}
function notice(message){state.notice=message;render();window.clearTimeout(notice.timer);notice.timer=window.setTimeout(()=>{state.notice='';render();},4000);}
function icon(name){
  const paths={
    bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
    close:'<path d="m18 6-12 12M6 6l12 12"/>',
    arrow:'<path d="M5 12h14m-7-7 7 7-7 7"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    settings:'<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z"/>',
    people:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1Z"/>',
    sound:'<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>'
  };
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.home)+'</svg>';
}
function topbar(){
  const active=titles[state.tab]||'Central';
  return `<header class="topbar">
    <div class="brand-symbol">${icon('sound')}</div>
    <div class="topbar-copy"><small>CENTRAL DE SONOPLASTIA</small><strong>${esc(active)}</strong></div>
    <span class="demo-pill">${demoMode()?'PRÉVIA':'INTEGRAÇÃO PENDENTE'}</span>
    <button class="top-action" data-action="notifications" aria-label="Notificações">${icon('bell')}</button>
    <button class="top-action menu-trigger" data-action="menu" aria-label="Abrir menu">${icon(state.menuOpen?'close':'menu')}</button>
  </header>`;
}
function navIcon(id,active){
  if(id==='inicio') return '<svg class="sono-logo-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.4"/><path d="M4 16.8h16M7.3 6.2v7.1M10.4 6.2v7.1M13.6 6.2v7.1M16.7 6.2v7.1"/><path d="M6.4 9.2h1.8m.9-1.7h1.8m.9 2.8h1.8m.9 1.7h1.8"/><circle cx="7.3" cy="19" r=".55" fill="currentColor" stroke="none"/><circle cx="10.4" cy="19" r=".55" fill="currentColor" stroke="none"/><circle cx="13.6" cy="19" r=".55" fill="currentColor" stroke="none"/><circle cx="16.7" cy="19" r=".55" fill="currentColor" stroke="none"/></svg>';
  if(id==='escalas'){
    const day=String(new Date().getDate()).padStart(2,'0');
    return '<span class="calendar-icon"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="17" rx="3"/><path d="M8 2.5v4M16 2.5v4M3 9h18"/></svg><b>'+day+'</b></span>';
  }
  if(id==='anuncios') return '<svg class="icon-megaphone" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5v3a2 2 0 0 0 2 2h2l10 5V3.5l-10 5H5a2 2 0 0 0-2 2Z"/><path d="m7 15.5 2 5h4l-2-5m9-4h2m-2-4 2-2m-2 10 2 2"/></svg>';
  if(id==='membros') return '<span class="member-icon"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="7" r="4"/><path d="M2.5 21v-2a6.5 6.5 0 0 1 13 0v2"/></svg><i>+</i></span>';
  return '<span class="gear-icon"><svg class="gear-main" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m10 2 .5 2.1a8 8 0 0 1 3 0L14 2l3 1.5-.8 2a8 8 0 0 1 2.1 2.1l2-.8 1.5 3-2.1.5a8 8 0 0 1 0 3l2.1.5-1.5 3-2-.8a8 8 0 0 1-2.1 2.1l.8 2-3 1.5-.5-2.1a8 8 0 0 1-3 0L10 21l-3-1.5.8-2a8 8 0 0 1-2.1-2.1l-2 .8-1.5-3 2.1-.5a8 8 0 0 1 0-3L2.2 9.2l1.5-3 2 .8a8 8 0 0 1 2.1-2.1l-.8-2Z"/><circle cx="12" cy="11.5" r="3"/></svg><svg class="gear-small" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="m10 2 .5 2a7 7 0 0 1 2.5 0l.5-2 2.5 1.3-.8 1.8a7 7 0 0 1 1.7 1.7l1.8-.8 1.3 2.5-2 .5a7 7 0 0 1 0 2.5l2 .5-1.3 2.5-1.8-.8a7 7 0 0 1-1.7 1.7l.8 1.8-2.5 1.3-.5-2a7 7 0 0 1-2.5 0l-.5 2-2.5-1.3.8-1.8a7 7 0 0 1-1.7-1.7l-1.8.8L3.5 14l2-.5a7 7 0 0 1 0-2.5l-2-.5 1.3-2.5 1.8.8a7 7 0 0 1 1.7-1.7l-.8-1.8Z"/><circle cx="11.75" cy="12.25" r="2.5"/></svg></span>';
}
function nav(){
  const activeIndex=Math.max(0,navItems.findIndex(([id])=>id===state.tab));
  return `<nav class="bottom-nav" aria-label="Navegação principal" style="--nav-left:calc(${(activeIndex+0.5)*20}% - ${2*(activeIndex+0.5)+16}px)">
    <span class="nav-selection" aria-hidden="true"></span>
    ${navItems.map(([id,,label])=>`<button type="button" class="nav-item ${state.tab===id?'active':''}" data-tab="${id}" aria-label="${label}" title="${label}" aria-current="${state.tab===id?'page':'false'}"><span class="nav-icon nav-icon-${id}">${navIcon(id,state.tab===id)}</span><small class="nav-label">${label}</small></button>`).join('')}
  </nav>`;
}
function menu(){
  if(!state.menuOpen)return '';
  return `<div class="drawer-backdrop" data-action="close-menu"><aside class="drawer" aria-label="Menu da Central" onclick="event.stopPropagation()"><div class="drawer-head"><div><small>SONOPLASTIA</small><strong>Central de recursos</strong></div><button class="top-action" data-action="close-menu" aria-label="Fechar">${icon('close')}</button></div><div class="drawer-links">
    <button data-tab="louvores">${icon('music')}Louvores</button><button data-tab="links">${icon('arrow')}Links úteis</button><button data-tab="acoes">${icon('settings')}Ações rápidas</button><button data-tab="aparencia">${icon('settings')}Aparência</button><button data-tab="conexao">${icon('calendar')}Conexão com planilha</button>
  </div><p class="drawer-foot">Acesso aos recursos complementares</p></aside></div>`;
}
function section(title,subtitle='',action=''){return `<div class="section-head"><div><h2>${title}</h2>${subtitle?`<p>${subtitle}</p>`:''}</div>${action}</div>`;}
function empty(message){return `<div class="empty-state"><span class="empty-icon">${icon('calendar')}</span><p>${message}</p></div>`;}
function card(title,meta,body=''){
  return `<article class="content-card"><div class="card-main"><strong>${esc(title||'Aviso')}</strong><small>${esc(meta||'')}</small></div>${body?`<p>${body}</p>`:''}</article>`;
}
function home(){
  const upcoming=sorted('cultos').filter(x=>x.data>=today());
  const next=upcoming[0];
  const alerts=state.data.anuncios.filter(x=>x.ativo!==false);
  const nextScale=sorted('escalas').find(x=>x.data>=today());
  const name=localStorage.getItem('sono-member-name')||'Equipe de Sonoplastia';
  return `<main class="page home-page">
    <section class="welcome-block"><div class="avatar-mark">${icon('sound')}</div><div class="welcome-text"><small>BEM-VINDO À CENTRAL</small><h1>Olá, ${esc(name)}.</h1><p>Vamos preparar tudo para a próxima programação?</p></div></section>
    <section class="feature-card">
      <div class="feature-backdrop"></div><div class="feature-content">
        <span class="overline">PRÓXIMA PROGRAMAÇÃO</span>
        <h2>${esc(next?.titulo||'Programação em atualização')}</h2>
        <p>${next?`${fmt(next.data)} · ${esc(next.horario||'Horário a confirmar')}`:'Consulte os próximos compromissos da equipe.'}</p>
        <button class="feature-button" data-tab="escalas">Ver programação ${icon('arrow')}</button>
      </div>
      <div class="feature-mark">${icon('sound')}</div>
    </section>
    <section class="home-section">
      ${section('Minha próxima escala','Seu próximo compromisso')}
      ${nextScale?`<article class="next-scale-card"><div class="date-tile"><b>${new Date(nextScale.data+'T12:00:00').getDate()}</b><small>${new Date(nextScale.data+'T12:00:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','')}</small></div><div class="next-scale-copy"><strong>${esc(nextScale.tipo||'Sonoplastia')}</strong><p>${fmt(nextScale.data)}</p><small>${esc((nextScale.nomes||[]).join(' · ')||'Equipe a confirmar')}</small></div><span class="card-arrow">${icon('arrow')}</span></article>`:empty('Nenhum compromisso futuro cadastrado.')}
    </section>
    <section class="home-section">
      ${section('Avisos recentes','Comunicados importantes',`<button class="text-action" data-tab="anuncios">Ver todos</button>`)}
      ${alerts.slice(0,2).map(x=>card(x.titulo,fmt(x.data),esc(x.descricao))).join('')||empty('Nenhum aviso ativo.')}
    </section>
    <section class="home-section">
      ${section('Acesso rápido','O que você precisa acessar?')}
      <div class="shortcut-grid">
        <button data-tab="escalas" class="shortcut-card"><span>${icon('calendar')}</span><b>Escalas</b><small>Compromissos</small></button>
        <button data-tab="anuncios" class="shortcut-card"><span>${icon('bell')}</span><b>Anúncios</b><small>Comunicados</small></button>
        <button data-tab="membros" class="shortcut-card"><span>${icon('people')}</span><b>Membros</b><small>Equipe</small></button>
        <button data-tab="administracao" class="shortcut-card"><span>${icon('settings')}</span><b>Administração</b><small>Gerenciar central</small></button>
      </div>
    </section>
  </main>`;
}
function scales(){
  const rows=sorted('escalas').filter(x=>x.data>=today());
  return `<main class="page inner-page"><p class="eyebrow">ORGANIZAÇÃO DA EQUIPE</p><h1>Escalas</h1><p class="lead">Consulte os próximos compromissos e a composição das equipes.</p>${state.data.diagnostics?'<p class="hint">Fonte: planilha Google · '+esc((state.data.diagnostics.tabs||[]).join(', '))+'</p>':''}
    <div class="list-toolbar"><span>${rows.length} compromisso(s) futuro(s)</span><span class="status-dot">${state.data.diagnostics?'Dados da planilha':'Aguardando planilha'}</span></div>
    ${rows.map(x=>`<article class="schedule-card"><div class="schedule-date"><b>${new Date(x.data+'T12:00:00').getDate()}</b><small>${new Date(x.data+'T12:00:00').toLocaleDateString('pt-BR',{month:'short'}).replace('.','')}</small></div><div class="schedule-body"><small class="eyebrow">${esc(x.tipo||'SONOPLASTIA')}</small><h3>${fmt(x.data)}</h3><p>${esc((x.nomes||[]).join(' · ')||'Equipe a confirmar')}</p>${x.observacoes?`<small>${esc(x.observacoes)}</small>`:''}</div></article>`).join('')||empty('Nenhuma escala futura encontrada.')}
  </main>`;
}
function ads(){
  const rows=state.data.anuncios.filter(x=>x.ativo!==false).sort((a,b)=>String(b.data||'').localeCompare(String(a.data||'')));
  return `<main class="page inner-page"><p class="eyebrow">COMUNICAÇÃO DA EQUIPE</p><h1>Anúncios</h1><p class="lead">Orientações, avisos e informações importantes para o ministério.</p>
  ${rows.map(x=>card(x.titulo,fmt(x.data),esc(x.descricao))).join('')||empty('Nenhum anúncio disponível.')}
  </main>`;
}
function members(){
  const rows=state.data.membros||[];
  return `<main class="page inner-page"><p class="eyebrow">PESSOAS E RESPONSABILIDADES</p><h1>Membros</h1><p class="lead">Consulte os integrantes e as informações da equipe de Sonoplastia.</p>
    ${rows.map(x=>card(x.nome||x.titulo||'Membro',x.ministerio||x.categoria||'Equipe',esc(x.descricao||''))).join('')||empty('Os membros serão exibidos aqui quando a conexão com a planilha estiver configurada.')}
  </main>`;
}
function admin(){
  return `<main class="page inner-page"><p class="eyebrow">CONTROLE DA CENTRAL</p><h1>Administração</h1><p class="lead">Acesse configurações e recursos complementares do ministério.</p>
    <div class="admin-list">
      <button class="admin-row" data-tab="louvores"><span class="admin-icon">${icon('music')}</span><span><b>Louvores</b><small>Repertórios e programação musical</small></span>${icon('arrow')}</button>
      <button class="admin-row" data-tab="links"><span class="admin-icon">${icon('arrow')}</span><span><b>Links úteis</b><small>Materiais e recursos externos</small></span>${icon('arrow')}</button>
      <button class="admin-row" data-tab="acoes"><span class="admin-icon">${icon('settings')}</span><span><b>Ações rápidas</b><small>Atalhos do ministério</small></span>${icon('arrow')}</button>
      <button class="admin-row" data-tab="aparencia"><span class="admin-icon">${icon('settings')}</span><span><b>Aparência</b><small>Tema claro, escuro e destaque</small></span>${icon('arrow')}</button>
      <button class="admin-row" data-tab="conexao"><span class="admin-icon">${icon('calendar')}</span><span><b>Conexão com planilha</b><small>Configuração da fonte de dados</small></span>${icon('arrow')}</button>
    </div>
  </main>`;
}
function simpleList(key,title,subtitle){
  const rows=state.data[key]||[];
  return `<main class="page inner-page"><p class="eyebrow">CENTRAL DE SONOPLASTIA</p><h1>${title}</h1><p class="lead">${subtitle}</p>${rows.map(x=>card(x.titulo||x.nome||x.label||'Registro',x.categoria||'',esc(x.descricao||x.url||''))).join('')||empty('Nenhum registro disponível na prévia.')}</main>`;
}
function appearance(){
  return `<main class="page inner-page"><p class="eyebrow">PERSONALIZAÇÃO</p><h1>Aparência</h1><p class="lead">Ajuste a apresentação da Central neste dispositivo.</p><section class="settings-card"><label for="theme-select">Tema do aplicativo</label><select id="theme-select"><option value="system" ${state.theme==='system'?'selected':''}>Padrão do dispositivo</option><option value="light" ${state.theme==='light'?'selected':''}>Claro</option><option value="dark" ${state.theme==='dark'?'selected':''}>Escuro</option></select><label>Cor de destaque</label><div class="palette">${palettes.map(([name,color])=>`<button title="${name}" aria-label="${name}" data-accent="${color}" class="${state.accent===color?'selected':''}" style="--swatch:${color}"></button>`).join('')}</div><p class="hint">A identidade principal permanece em preto e branco. A cor escolhida é usada apenas nos indicadores e detalhes de seleção.</p></section></main>`;
}
function connection(){
  const c=state.config;
  const signed=!!state.accessToken;
  return `<main class="page inner-page"><p class="eyebrow">INTEGRAÇÃO DE DADOS</p><h1>Conexão com planilha</h1><p class="lead">Autorize sua própria conta Google para testar o acesso à planilha oficial da Sonoplastia.</p><section class="settings-card"><label for="sheet-id">ID da planilha</label><input id="sheet-id" value="${esc(c.spreadsheetId||'1IymLrsdynXeKalpeofu4i31NWeHmyWmmskGKM6ZnCQ8')}" placeholder="ID da planilha Google"><label for="oauth-id">OAuth Client ID</label><input id="oauth-id" value="${esc(c.clientId||'360932454438-6d7edojhhijcadgdn6375b4kuhcvoslr.apps.googleusercontent.com')}" placeholder="Cliente OAuth do Google"><p class="hint">O token de acesso fica somente em memória nesta sessão. Nunca informe Client Secret ou senha Google.</p><button class="solid-button" data-action="save-config">Salvar configuração</button><button class="solid-button" data-action="google-connect">${signed?'Testar acesso novamente':'Entrar com Google e testar planilha'}</button>${signed?`<p class="hint">Conta autorizada: ${esc(state.googleUser||'Conta Google')} · acesso temporário nesta sessão.</p>`:''}<button class="plain-button" data-action="google-disconnect">Desconectar nesta sessão</button><button class="plain-button" data-action="clear-config">Limpar configuração</button><p class="hint" id="connection-status" aria-live="polite">${signed?'Conectado e leitura da planilha realizada nesta sessão.':'Aguardando autorização para ler as abas da planilha.'}</p>${state.data.diagnostics?.diagnostics?'<div class="diagnostic-panel"><strong>Diagnóstico da planilha</strong>'+Object.entries(state.data.diagnostics.diagnostics).map(([name,d])=>'<p><b>'+esc(name)+'</b> · '+d.rows+' linhas lidas · cabeçalhos: '+esc(d.headers.join(' | ')||'nenhum')+'</p>').join('')+'</div>':state.data.diagnostics?.tabs?'<p class="hint">Abas encontradas: '+esc(state.data.diagnostics.tabs.join(', '))+'</p>':''}</section></main>`;
}
function songs(){
  const rows=sorted('louvores').filter(x=>x.data>=today());
  return `<main class="page inner-page"><p class="eyebrow">MINISTÉRIO DA MÚSICA</p><h1>Louvores</h1><p class="lead">Repertório organizado por programação.</p>${rows.map(x=>card('Repertório · '+fmt(x.data),'Ordem de execução',(x.faixas?.length?x.faixas.map((f,i)=>`<div class="song-row"><span>${String(f.ordem||i+1).padStart(2,'0')}</span>${f.link?`<a href="${esc(f.link)}" target="_blank" rel="noopener noreferrer">${esc(f.nome)}</a>`:esc(f.nome)}</div>`).join(''):(x.musicas||[]).map((m,i)=>`<div class="song-row"><span>${String(i+1).padStart(2,'0')}</span>${esc(m)}</div>`).join(''))+esc(x.observacoes||''))).join('')||empty('Nenhum repertório cadastrado.')}</main>`;
}
function current(){
  switch(state.tab){
    case'escalas':
      try{return scales();}
      catch(error){console.error('Erro ao abrir Escalas:',error);return '<main class="page inner-page"><p class="eyebrow">ORGANIZAÇÃO DA EQUIPE</p><h1>Escalas</h1><p class="lead">Não foi possível montar a lista neste momento.</p><section class="settings-card"><strong>Erro ao exibir as escalas</strong><p class="hint">'+esc(error?.message||'Erro inesperado')+'</p><button class="solid-button" data-action="reload-sheets">Tentar carregar novamente</button></section></main>';}
    case'anuncios':return ads();
    case'membros':return members();
    case'administracao':return admin();
    case'louvores':return songs();
    case'links':return simpleList('links','Links úteis','Materiais e recursos do ministério.');
    case'acoes':return simpleList('acoes','Ações rápidas','Atalhos disponíveis para a equipe.');
    case'aparencia':return appearance();
    case'conexao':return connection();
    default:return home();
  }
}
function render(){
  applyAppearance();
  const root=$('#app');
  const update=()=>{
    root.innerHTML=current()+nav()+(state.notice?`<div class="toast">${esc(state.notice)}</div>`:'');
    const page=root.querySelector('.page');
    if(page){
      page.style.setProperty('--page-direction',state.transitionDirection);
      if(state.transitionPending && typeof document.startViewTransition!=='function'){
        page.classList.add('page-enter');
        page.addEventListener('animationend',()=>page.classList.remove('page-enter'),{once:true});
      }
    }
    state.transitionPending=false;
  };
  if(state.transitionPending && typeof document.startViewTransition==='function'){
    try{
      document.documentElement.style.setProperty('--page-direction',state.transitionDirection);
      document.startViewTransition(update);
      return;
    }catch(error){}
  }
  update();
}
async function connectGoogle(){
  const spreadsheetId=$('#sheet-id')?.value.trim();
  const clientId=$('#oauth-id')?.value.trim();
  if(!spreadsheetId||!clientId){notice('Informe o ID da planilha e o OAuth Client ID.');return;}
  state.config={spreadsheetId,clientId};saveConfig(state.config);
  if(!window.google?.accounts?.oauth2){notice('Biblioteca de login Google não carregou. Atualize a página e tente novamente.');return;}
  const button=$('[data-action="google-connect"]');
  if(button){button.disabled=true;button.textContent='Aguardando autorização Google…';}
  const tokenClient=window.google.accounts.oauth2.initTokenClient({
    client_id:clientId,
    scope:'https://www.googleapis.com/auth/spreadsheets openid email profile',
    callback:async response=>{
      if(response.error){notice('Autorização Google não concluída: '+response.error);return;}
      state.accessToken=response.access_token;
      try{
        const profileResponse=await fetch('https://www.googleapis.com/oauth2/v3/userinfo',{headers:{Authorization:'Bearer '+state.accessToken}});
        if(profileResponse.ok){const profile=await profileResponse.json();state.googleUser=profile.email||profile.name||'Conta Google';}
        const payload=await readAllSheets(state.accessToken,spreadsheetId);
        state.data=mapSheetData(payload);
        state.data.diagnostics=payload;
        render();
        notice('Conexão confirmada. Dados carregados de '+Object.keys(payload.tabs||{}).filter(k=>payload.tabs[k]).length+' abas da planilha.');
      }catch(error){
        state.accessToken=null;state.googleUser=null;render();
        notice('Não foi possível ler a aba Escala: '+(error.message||'verifique o acesso à planilha e as permissões.'));
      }
    }
  });
  state.googleTokenClient=tokenClient;
  tokenClient.requestAccessToken({prompt:'consent'});
}
function seedDemo(){state.data=structuredClone(demo);render();}
function normHeader(value){
  return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
}
function parseDate(value){
  if(value instanceof Date&&!Number.isNaN(value.getTime()))return value.getFullYear()+'-'+String(value.getMonth()+1).padStart(2,'0')+'-'+String(value.getDate()).padStart(2,'0');
  if(typeof value==='number'||(/^\d+(\.\d+)?$/.test(String(value||'').trim()))){
    const serial=Number(value);
    if(serial>20000&&serial<80000){
      const date=new Date(Date.UTC(1899,11,30)+Math.floor(serial)*86400000);
      return date.getUTCFullYear()+'-'+String(date.getUTCMonth()+1).padStart(2,'0')+'-'+String(date.getUTCDate()).padStart(2,'0');
    }
  }
  const s=String(value||'').trim();
  let m=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
  if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
  m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if(m)return m[1]+'-'+m[2]+'-'+m[3];
  const parsed=Date.parse(s);
  if(Number.isFinite(parsed)&&s.length>5){const d=new Date(parsed);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
  return '';
}
function rowsFrom(tab){
  if(!tab?.values?.length)return [];
  const headers=tab.values[0].map(normHeader);
  return tab.values.slice(1).filter(row=>row.some(v=>String(v??'').trim()!=='')).map(row=>{
    const obj={};
    headers.forEach((h,i)=>{if(h)obj[h]=row[i]??'';});
    return obj;
  });
}
function pick(row,...keys){
  for(const key of keys){const value=row[normHeader(key)];if(value!==undefined&&String(value).trim()!=='')return value;}
  return '';
}
function mapSheetData(payload){
  const t=payload.tabs||{};
  const escala=rowsFrom(t.escala);
  const cadastro=rowsFrom(t.cadastro);
  const anuncios=rowsFrom(t.anuncios);
  const louvor=rowsFrom(t.escalaLouvor);
  const individuais=rowsFrom(t.louvoresIndividuais);
  const links=rowsFrom(t.links);
  const acoes=rowsFrom(t.acoes);
  const playlists=rowsFrom(t.playlists);
  const byDate=new Map();
  escala.forEach((r,i)=>{
    const data=parseDate(pick(r,'Data do culto','Data_APP','Data'));
    if(!data)return;
    if(!byDate.has(data))byDate.set(data,{id:'escala-'+data,data,tipo:'Sonoplastia',nomes:[],observacoes:''});
    const nome=pick(r,'Nome');
    if(nome&&!byDate.get(data).nomes.includes(String(nome)))byDate.get(data).nomes.push(String(nome));
  });
  const cultos=[...byDate.values()].map(x=>({id:'culto-'+x.data,data:x.data,titulo:'Programação de Sonoplastia',horario:'',descricao:'Escala da equipe'}));
  const members=cadastro.filter(r=>normHeader(pick(r,'Ministério','Ministerio'))==='sonoplastia').map((r,i)=>({
    id:String(pick(r,'ID')||'membro-'+i),nome:String(pick(r,'Nome')),ministerio:'Sonoplastia',foto:String(pick(r,'Foto')||'')
  })).filter(x=>x.nome);
  const ads=anuncios.map((r,i)=>({
    id:'anuncio-'+i,data:parseDate(pick(r,'Data')),titulo:String(pick(r,'Titulo','Título')||'Aviso'),
    descricao:String(pick(r,'Descrição','Descricao')||''),imagem:String(pick(r,'Imagem')||''),video:String(pick(r,'Vídeo','Video')||''),ativo:true
  })).filter(x=>x.titulo||x.descricao);
  const songMap=new Map();
  individuais.forEach((r,i)=>{
    const data=parseDate(pick(r,'Data'));if(!data)return;
    if(!songMap.has(data))songMap.set(data,{id:'louvores-'+data,data,musicas:[],faixas:[],observacoes:''});
    const target=songMap.get(data);
    target.faixas.push({ordem:Number(pick(r,'Ordem'))||i+1,nome:String(pick(r,'Título encontrado','Titulo encontrado','Louvor')),link:String(pick(r,'Link individual','Link')||''),videoId:String(pick(r,'Video ID')||'')});
  });
  songMap.forEach(x=>{x.faixas.sort((a,b)=>a.ordem-b.ordem);x.musicas=x.faixas.map(f=>f.nome).filter(Boolean);});
  louvor.forEach((r,i)=>{
    const data=parseDate(pick(r,'Data'));if(!data)return;
    if(!songMap.has(data))songMap.set(data,{id:'louvor-escala-'+i,data,musicas:[],faixas:[],observacoes:''});
    const target=songMap.get(data);
    const raw=pick(r,'Louvores','Escala Louvor','Louvor Especial');
    if(raw&&!target.musicas.length)target.musicas=String(raw).split(/[\\n,;]+/).map(x=>x.trim()).filter(Boolean);
    const special=pick(r,'Louvor Especial');if(special)target.observacoes='Louvor especial: '+special;
  });
  const linkRows=links.map((r,i)=>({
    id:'link-'+i,titulo:String(pick(r,'Informativo','Provai e vede','Ofertório','Playlist','Slides')||'Material'),
    descricao:Object.entries(r).filter(([k,v])=>v&&/informativo|provai|ofertorio|playlist|slides/.test(k)).map(([k,v])=>k+': '+v).join(' · '),
    url:String(pick(r,'Playlist','Slides','Informativo','Provai e vede','Ofertório')||'')
  }));
  const actionRows=acoes.filter(r=>!/^nao|false|0$/i.test(String(pick(r,'Mostrar')))).map((r,i)=>({
    id:'acao-'+i,titulo:String(pick(r,'Ação','Acao')||'Ação rápida'),nome:String(pick(r,'Nome')||''),url:String(pick(r,'Link')||''),dia:String(pick(r,'Dia')||''),descricao:String(pick(r,'Link')||'')
  }));
  const playlistRows=playlists.map((r,i)=>({id:'playlist-'+i,titulo:'Playlist',data:parseDate(pick(r,'Data')),url:String(pick(r,'Link da playlist')||''),situacao:String(pick(r,'Situação','Situacao')||''),descricao:String(pick(r,'Situação','Situacao')||'')}));
  return {
    cultos,escalas:[...byDate.values()],anuncios:ads,membros:members,
    louvores:[...songMap.values()].sort((a,b)=>a.data.localeCompare(b.data)),
    links:linkRows.filter(x=>x.url||x.descricao),acoes:actionRows,playlists:playlistRows,
    diagnostics:{spreadsheet:payload.title,tabs:payload.availableTabs,loaded:Object.keys(t).filter(k=>t[k]),escalaRows:escala.length,escalaDates:byDate.size,invalidEscalaDates:escala.filter(r=>!parseDate(pick(r,'Data do culto','Data_APP','Data'))).length}
  };
}
async function loadLive(){
  render();
  if(!state.config.spreadsheetId||!state.config.clientId){notice('Configure e autorize sua conta Google para carregar os dados reais.');return;}
  if(!state.accessToken){notice('Entre com Google na tela Conexão com planilha para carregar os dados reais.');return;}
  try{
    const payload=await readAllSheets(state.accessToken,state.config.spreadsheetId);
    state.data=mapSheetData(payload);
    state.data.diagnostics=payload.availableTabs;
    render();
    notice('Dados reais carregados da planilha: '+Object.keys(payload.tabs||{}).filter(k=>payload.tabs[k]).length+' abas localizadas.');
  }catch(error){notice('Falha ao carregar dados da planilha: '+(error.message||'erro desconhecido'));}
}
document.addEventListener('click',e=>{
  const tab=e.target.closest('[data-tab]');
  if(tab){
    const nextTab=tab.dataset.tab;
    if(nextTab!==state.tab){
      state.scrollPositions[state.tab]=$('#app .page')?.scrollTop||0;
      const fromIndex=Math.max(0,navItems.findIndex(([id])=>id===state.tab));
      const toIndex=Math.max(0,navItems.findIndex(([id])=>id===nextTab));
      state.transitionDirection=toIndex>=fromIndex?1:-1;
      state.transitionPending=true;
      try{history.pushState({sonoTab:nextTab},'',location.href);}catch(error){}
      state.tab=nextTab;
      try{render();}catch(error){console.error('Erro de navegação:',error);state.notice='Erro ao abrir '+(titles[nextTab]||'a tela')+': '+(error?.message||'falha inesperada');state.tab=nextTab;const root=$('#app');if(root)root.innerHTML='<main class="page inner-page"><h1>'+esc(titles[nextTab]||'Central')+'</h1><p>Não foi possível exibir esta tela.</p><p>'+esc(error?.message||'Erro inesperado')+'</p></main>'+nav();}
      requestAnimationFrame(()=>{const page=$('#app .page');if(page)page.scrollTop=state.scrollPositions[nextTab]||0;});
      return;
    }
    state.menuOpen=false;
    render();
    return;
  }
  const accent=e.target.closest('[data-accent]');
  if(accent){state.accent=accent.dataset.accent;render();return;}
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(action==='menu'){state.menuOpen=!state.menuOpen;render();}
  if(action==='close-menu'){state.menuOpen=false;render();}
  if(action==='notifications'){notice('A central de notificações será conectada aos avisos da equipe.');}
  if(action==='save-config'){state.config={spreadsheetId:$('#sheet-id')?.value.trim(),clientId:$('#oauth-id')?.value.trim()};saveConfig(state.config);notice('Configuração salva neste dispositivo.');}
  if(action==='google-connect'){connectGoogle();}
  if(action==='reload-sheets'){loadLive();}
  if(action==='google-disconnect'){state.accessToken=null;state.googleUser=null;state.googleTokenClient=null;render();notice('Sessão Google desconectada neste dispositivo.');}
  if(action==='clear-config'){clearConfig();state.config=loadConfig();state.accessToken=null;state.googleUser=null;render();}
});
document.addEventListener('change',e=>{if(e.target.id==='theme-select'){state.theme=e.target.value;render();}});
window.addEventListener('error',e=>{const root=$('#app');if(root&&!root.querySelector('.fatal-error'))root.insertAdjacentHTML('beforeend','<div class="fatal-error">Não foi possível carregar um componente. Atualize a página para tentar novamente.</div>');});
// Bloqueia gestos de zoom do navegador sem interferir em campos ou rolagem vertical.
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturechange',e=>e.preventDefault(),{passive:false});
document.addEventListener('gestureend',e=>e.preventDefault(),{passive:false});
document.addEventListener('touchstart',e=>{if(e.touches.length>1)e.preventDefault();},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.closest('img,svg,.nav-icon'))e.preventDefault();});
if(demoMode())seedDemo();else loadLive();

if(!history.state?.sonoTab){history.replaceState({...history.state,sonoTab:state.tab},'',location.href);}
window.addEventListener('popstate',event=>{
  const nextTab=event.state?.sonoTab || 'inicio';
  if(titles[nextTab]){
    state.scrollPositions[state.tab]=$('#app .page')?.scrollTop||0;
    const fromIndex=Math.max(0,navItems.findIndex(([id])=>id===state.tab));
    const toIndex=Math.max(0,navItems.findIndex(([id])=>id===nextTab));
    state.transitionDirection=toIndex>=fromIndex?1:-1;
    state.transitionPending=true;
    state.tab=nextTab;
    state.menuOpen=false;
    render();
    requestAnimationFrame(()=>{const page=$('#app .page');if(page)page.scrollTop=state.scrollPositions[nextTab]||0;});
  }
});
