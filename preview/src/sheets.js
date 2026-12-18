// Google Sheets adapter — authenticated read-only loading for the Sonoplastia preview.
const API='https://sheets.googleapis.com/v4/spreadsheets/';
async function api(url,accessToken){
  const response=await fetch(url,{headers:{Authorization:'Bearer '+accessToken}});
  if(!response.ok)throw new Error('Google Sheets API: '+response.status+' '+await response.text());
  return response.json();
}
export async function getSpreadsheet(accessToken,spreadsheetId){
  if(!accessToken||!spreadsheetId)throw new Error('Faltam autorização ou ID da planilha.');
  return api(API+encodeURIComponent(spreadsheetId)+'?fields=properties(title),sheets(properties(title,gridProperties(rowCount,columnCount)))',accessToken);
}
export async function readSheet(accessToken,spreadsheetId,range){
  if(!accessToken||!spreadsheetId||!range)throw new Error('Faltam autorização, ID da planilha ou intervalo.');
  return api(API+encodeURIComponent(spreadsheetId)+'/values/'+encodeURIComponent(range),accessToken);
}
export async function readAllSheets(accessToken,spreadsheetId){
  const meta=await getSpreadsheet(accessToken,spreadsheetId);
  const tabs=meta.sheets||[];
  const normalized=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const wanted={
    escala:['escala'],
    cadastro:['cadastro'],
    anuncios:['anuncios'],
    escalaLouvor:['escalalouvor'],
    louvoresIndividuais:['louvoresindividuais'],
    links:['links'],
    acoes:['acoesrapidas'],
    playlists:['playlistsyoutube']
  };
  const found={};
  for(const [key,aliases] of Object.entries(wanted)){
    const tab=tabs.find(x=>aliases.includes(normalized(x.properties?.title)));
    if(tab){
      const title=tab.properties.title;
      const safeTitle="'"+title.replace(/'/g,"''")+"'";
      const result=await readSheet(accessToken,spreadsheetId,safeTitle+'!A:Z');
      found[key]={title,values:result.values||[]};
    }
  }
  const diagnostics={};
  for(const tab of tabs){
    const title=tab.properties?.title||'';
    const key=Object.keys(found).find(k=>found[k].title===title);
    diagnostics[title]={matched:key||null,rows:found[key]?.values?.length||0,headers:found[key]?.values?.[0]||[],gridRows:tab.properties?.gridProperties?.rowCount||0};
  }
  return {title:meta.properties?.title||'',tabs:found,availableTabs:tabs.map(x=>x.properties?.title).filter(Boolean),diagnostics};
}
