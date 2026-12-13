import script from 'virtual:voucher-script';
import { safeJson, type VoucherData } from './model';

export function buildVoucherHtml(data: VoucherData): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>DTS Voucher Worksheet</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eef2f6;color:#172a3a;font:16px system-ui,sans-serif}main{max-width:1400px;margin:auto;padding:24px}header h1{font-size:1.5rem;margin:0}header p{color:#53677a}.summary,nav,.line{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:12px 0}.summary strong{background:white;padding:14px;border-radius:8px;flex:1}button,select,input{font:inherit;padding:8px;border:1px solid #a3b1bf;border-radius:6px;background:white;color:inherit}button{cursor:pointer}button[aria-pressed=true]{background:#165b72;color:white}button:disabled{opacity:.45;cursor:default}section{background:white;border-radius:10px;padding:18px;min-width:0}h2{margin-top:0}.split{display:grid;grid-template-columns:minmax(250px,1fr) minmax(0,2fr);gap:16px}.expense-row{display:flex;align-items:center;gap:8px;margin-top:8px}.expense-row button{flex:1;text-align:left;overflow-wrap:anywhere;min-width:0}label{display:flex;flex-direction:column;gap:4px;margin:8px 0}input:not([type=checkbox]){width:100%;min-width:0}img,iframe{display:block;max-width:100%;margin:12px 0}iframe{width:100%;height:420px;border:1px solid #ccd5de}a{display:block;overflow-wrap:anywhere}.segment{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;border:1px solid #ccd5de;padding:12px;margin-bottom:12px}.segment label:first-child{grid-column:1/-1}table{border-collapse:collapse;width:100%}td,th{padding:8px;text-align:left;border-bottom:1px solid #ccd5de}td label{font-size:12px}td input{max-width:160px}p{overflow-wrap:anywhere}@media(max-width:700px){main{padding:12px}.split{grid-template-columns:1fr}section{overflow-x:auto}}
</style></head><body><main><p>Extract the ZIP before opening. Keep this HTML file beside the receipts folder. No network connection is required. Save a new worksheet to keep your progress.</p><div id="voucher-root"></div></main>
<noscript>Interactive worksheet requires JavaScript. Use the included spreadsheet if JavaScript is disabled.</noscript>
<script id="voucher-data" type="application/json">${safeJson({original:data,current:data})}</script>
<script>${script.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
}
