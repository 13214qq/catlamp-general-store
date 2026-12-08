export const isBrowserTemplate = document.documentElement.dataset.edition === 'browser-template';
export const isTemplate = isBrowserTemplate || location.pathname.startsWith('/template/');
export const editionPath = isTemplate ? '/template' : '';
export const apiBase = editionPath + '/api';
export const editionStorageKey = key => isTemplate ? key + '-template' : key;

export async function portfolioRequest(route, options){
 if(isBrowserTemplate){
  const {requestTemplateData}=await import('./browser-template-store.js');
  return requestTemplateData(route,options);
 }
 return fetch(apiBase+route,options);
}
