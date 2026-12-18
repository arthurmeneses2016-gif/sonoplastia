// Google Sheets adapter — OAuth and verified column mapping are intentionally not activated yet.
export async function readSheet(accessToken,spreadsheetId,range){
  if(!accessToken||!spreadsheetId||!range)throw new Error('Faltam autorização, ID da planilha ou intervalo.');
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(spreadsheetId)+'/values/'+encodeURIComponent(range);
  const response=await fetch(url,{headers:{Authorization:'Bearer '+accessToken}});
  if(!response.ok)throw new Error('Google Sheets API: '+response.status+' '+await response.text());
  return response.json();
}
export async function writeSheet(accessToken,spreadsheetId,range,values){
  if(!accessToken||!spreadsheetId||!range)throw new Error('Faltam autorização, ID da planilha ou intervalo.');
  const url='https://sheets.googleapis.com/v4/spreadsheets/'+encodeURIComponent(spreadsheetId)+'/values/'+encodeURIComponent(range)+'?valueInputOption=USER_ENTERED';
  const response=await fetch(url,{method:'PUT',headers:{Authorization:'Bearer '+accessToken,'Content-Type':'application/json'},body:JSON.stringify({values})});
  if(!response.ok)throw new Error('Google Sheets API: '+response.status+' '+await response.text());
  return response.json();
}
