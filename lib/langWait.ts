/**
 * Sunucudan gelen sayfa Türkçedir. İngilizce oynayanın ilk karesinde Türkçe yazı parlamasın diye bu satır içi betik
 * (`app/layout.tsx`, body'nin ilk öğesi) iki dilli sayfalarda yalnız yazıyı gizler; resim ve düğmeler hemen görünür, dokunuş tutulur (`globals.css`, `html[data-lang-wait]`); örtüyü İngilizceyi
 * ekrana yazan `useLoadedLang` kaldırır, süre sınırı sayfayı her durumda açar.
 */
export const langWaitScript = `try{if(/^\\/(duzenle|haritalar)?\\/?$/.test(location.pathname)&&(JSON.parse(localStorage.getItem('seksek:v1')||localStorage.getItem('memleket:v1')||'null')||{lang:!(navigator.languages||[]).length||navigator.languages.some(function(l){return/^tr\\b/i.test(l)})?'tr':'en'}).lang==='en'){var d=document.documentElement;d.dataset.langWait='1';setTimeout(function(){delete d.dataset.langWait},4000)}}catch(e){}`

export const endLangWait = () => void delete document.documentElement.dataset.langWait
