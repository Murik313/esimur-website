/* UNICODE LICENSE V3

COPYRIGHT AND PERMISSION NOTICE

Copyright © 2001–2026 Unicode, Inc.

NOTICE TO USER: Carefully read the following legal agreement. BY
DOWNLOADING, INSTALLING, COPYING OR OTHERWISE USING DATA FILES, AND/OR
SOFTWARE, YOU UNEQUIVOCALLY ACCEPT, AND AGREE TO BE BOUND BY, ALL OF THE
TERMS AND CONDITIONS OF THIS AGREEMENT. IF YOU DO NOT AGREE, DO NOT
DOWNLOAD, INSTALL, COPY, DISTRIBUTE OR USE THE DATA FILES OR SOFTWARE.

Permission is hereby granted, free of charge, to any person obtaining a
copy of data files and any associated documentation (the "Data Files") or
software and any associated documentation (the "Software") to deal in the
Data Files or Software without restriction, including without limitation
the rights to use, copy, modify, merge, publish, distribute, and/or sell
copies of the Data Files or Software, and to permit persons to whom the
Data Files or Software are furnished to do so, provided that either (a)
this copyright and permission notice appear with all copies of the Data
Files or Software, or (b) this copyright and permission notice appear in
associated Documentation.

THE DATA FILES AND SOFTWARE ARE PROVIDED "AS IS", WITHOUT WARRANTY OF ANY
KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT OF
THIRD PARTY RIGHTS.

IN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS NOTICE
BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL DAMAGES,
OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS,
WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,
ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THE DATA
FILES OR SOFTWARE.

Except as contained in this notice, the name of a copyright holder shall
not be used in advertising or otherwise to promote the sale, use or other
dealings in these Data Files or Software without prior written
authorization of the copyright holder.

SPDX-License-Identifier: Unicode-3.0

----------------------------------------------------------------------

Additional Licenses

This section contains software notices and/or additional terms for
licensed components included within the CLDR repository.

----------------------------------------------------------------------

Unicode Technical Standard #35, Unicode Common Locale Data & Rules (CLDR)
made available in this repository is protected by copyright, and
permission must be obtained from Unicode, Inc. prior to any
reproduction, modification, or other use not permitted by the Unicode
Terms of Use <https://www.unicode.org/copyright.html>. Specifically, you
may make copies of this publication and may annotate and translate it
solely for personal or internal business purposes and not for public
distribution, provided that any such permitted copies and modifications
fully reproduce all copyright and other legal notices contained in the
original. You may not make copies of or modifications to this
publication for public distribution, or incorporate it in whole or in
part into any product or publication without the express written
permission of Unicode. Notwithstanding the foregoing, you may within
this repository provide comments and propose changes to this standard
and may make copies/forks solely for such purposes provided that you
reproduce this copyright notice and these terms of use in any such
copy/fork.
 */
(()=>{
const api='https://api.esimur.com', fallback={"AF":{"currency":"AFN"},"AX":{"currency":"EUR"},"AL":{"currency":"ALL"},"DZ":{"currency":"DZD"},"AD":{"currency":"EUR"},"AO":{"currency":"AOA"},"AI":{"currency":"XCD"},"AG":{"currency":"XCD"},"AR":{"currency":"ARS"},"AM":{"currency":"AMD"},"AW":{"currency":"AWG"},"AU":{"currency":"AUD"},"AT":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"AZ":{"currency":"AZN","numbers":["103","102","101"],"source":"https://www.gov.uk/foreign-travel-advice/azerbaijan/getting-help","checked":"2026-12-31"},"BS":{"currency":"BSD"},"BH":{"currency":"BHD"},"BD":{"currency":"BDT"},"BB":{"currency":"BBD"},"BY":{"currency":"BYN"},"BE":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"BZ":{"currency":"BZD"},"BJ":{"currency":"XOF"},"BM":{"currency":"BMD"},"BT":{"currency":"BTN"},"BO":{"currency":"BOB"},"BQ":{"currency":"USD"},"BA":{"currency":"BAM"},"BW":{"currency":"BWP"},"BR":{"currency":"BRL"},"BN":{"currency":"BND"},"BG":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"BF":{"currency":"XOF"},"KH":{"currency":"KHR"},"CM":{"currency":"XAF"},"CA":{"currency":"CAD"},"CV":{"currency":"CVE"},"KY":{"currency":"KYD"},"CF":{"currency":"XAF"},"TD":{"currency":"XAF"},"CL":{"currency":"CLP"},"CN":{"currency":"CNY","numbers":["120","110","119"],"source":"https://www.gov.uk/foreign-travel-advice/china/getting-help","checked":"2026-12-31"},"CO":{"currency":"COP"},"CR":{"currency":"CRC"},"CI":{"currency":"XOF"},"HR":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"CW":{"currency":"XCG"},"CY":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31"},"CZ":{"currency":"CZK","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"CD":{"currency":"CDF"},"DK":{"currency":"DKK","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"DM":{"currency":"XCD"},"DO":{"currency":"DOP"},"EC":{"currency":"USD"},"EG":{"currency":"EGP","numbers":["123","122","180"],"source":"https://www.gov.uk/foreign-travel-advice/egypt/getting-help","checked":"2026-12-31","entry":"https://visa2egypt.gov.eg/","entryDate":"2026-12-31"},"SV":{"currency":"USD"},"EE":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"SZ":{"currency":"SZL"},"ET":{"currency":"ETB"},"FO":{"currency":"DKK"},"FJ":{"currency":"FJD"},"FI":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"FR":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"GF":{"currency":"EUR"},"PF":{"currency":"XPF"},"GA":{"currency":"XAF"},"GM":{"currency":"GMD"},"GE":{"currency":"GEL","numbers":["112"],"source":"https://www.gov.uk/foreign-travel-advice/georgia/getting-help","checked":"2026-12-31"},"DE":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"GH":{"currency":"GHS"},"GI":{"currency":"GIP"},"GR":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"GL":{"currency":"DKK"},"GD":{"currency":"XCD"},"GP":{"currency":"EUR"},"GU":{"currency":"USD"},"GT":{"currency":"GTQ"},"GG":{"currency":"GBP"},"GN":{"currency":"GNF"},"GW":{"currency":"XOF"},"GY":{"currency":"GYD"},"HT":{"currency":"HTG"},"HN":{"currency":"HNL"},"HK":{"currency":"HKD"},"HU":{"currency":"HUF","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"IS":{"currency":"ISK","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"IN":{"currency":"INR","numbers":["112"],"source":"https://www.gov.uk/foreign-travel-advice/india/getting-help","checked":"2026-12-31"},"ID":{"currency":"IDR","numbers":["118","110","112"],"source":"https://www.gov.uk/foreign-travel-advice/indonesia/getting-help","checked":"2026-12-31"},"IQ":{"currency":"IQD"},"IE":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31"},"IM":{"currency":"GBP"},"IL":{"currency":"ILS"},"IT":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"JM":{"currency":"JMD"},"JP":{"currency":"JPY","numbers":["119","110","119"],"source":"https://www.gov.uk/foreign-travel-advice/japan/getting-help","checked":"2026-12-31","entry":"https://www.mofa.go.jp/j_info/visit/visa/index.html","entryDate":"2026-12-31"},"JE":{"currency":"GBP"},"JO":{"currency":"JOD"},"KZ":{"currency":"KZT","numbers":["103","102","101"],"source":"https://www.gov.uk/foreign-travel-advice/kazakhstan/getting-help","checked":"2026-12-31"},"KE":{"currency":"KES"},"XK":{"currency":"EUR"},"KW":{"currency":"KWD"},"KG":{"currency":"KGS"},"LA":{"currency":"LAK"},"LV":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"LS":{"currency":"ZAR"},"LR":{"currency":"LRD"},"LY":{"currency":"LYD"},"LI":{"currency":"CHF","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"LT":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"LU":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"MO":{"currency":"MOP"},"MG":{"currency":"MGA"},"MW":{"currency":"MWK"},"MY":{"currency":"MYR"},"MV":{"currency":"MVR","numbers":["102","119","118"],"source":"https://www.gov.uk/foreign-travel-advice/maldives/getting-help","checked":"2026-12-31"},"ML":{"currency":"XOF"},"MT":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"MQ":{"currency":"EUR"},"MR":{"currency":"MRU"},"MU":{"currency":"MUR"},"YT":{"currency":"EUR"},"MX":{"currency":"MXN"},"MD":{"currency":"MDL"},"MC":{"currency":"EUR"},"MN":{"currency":"MNT"},"ME":{"currency":"EUR"},"MS":{"currency":"XCD"},"MA":{"currency":"MAD"},"MZ":{"currency":"MZN"},"NR":{"currency":"AUD"},"NP":{"currency":"NPR"},"NL":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"NC":{"currency":"XPF"},"NZ":{"currency":"NZD"},"NI":{"currency":"NIO"},"NE":{"currency":"XOF"},"NG":{"currency":"NGN"},"MK":{"currency":"MKD"},"NO":{"currency":"NOK","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"OM":{"currency":"OMR"},"PK":{"currency":"PKR"},"PA":{"currency":"PAB"},"PG":{"currency":"PGK"},"PY":{"currency":"PYG"},"PE":{"currency":"PEN"},"PH":{"currency":"PHP"},"PL":{"currency":"PLN","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"PT":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"PR":{"currency":"USD"},"QA":{"currency":"QAR"},"CG":{"currency":"XAF"},"RE":{"currency":"EUR"},"RO":{"currency":"RON","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"RU":{"currency":"RUB","numbers":["112"],"source":"https://www.gov.uk/foreign-travel-advice/russia/getting-help","checked":"2026-12-31"},"RW":{"currency":"RWF"},"BL":{"currency":"EUR"},"KN":{"currency":"XCD"},"LC":{"currency":"XCD"},"MF":{"currency":"EUR"},"VC":{"currency":"XCD"},"WS":{"currency":"WST"},"SM":{"currency":"EUR"},"SA":{"currency":"SAR"},"SN":{"currency":"XOF"},"RS":{"currency":"RSD","numbers":["112"],"source":"https://www.gov.uk/foreign-travel-advice/serbia/getting-help","checked":"2026-12-31"},"SC":{"currency":"SCR"},"SL":{"currency":"SLE"},"SG":{"currency":"SGD"},"SK":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"SI":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"ZA":{"currency":"ZAR"},"KR":{"currency":"KRW"},"SS":{"currency":"SSP"},"ES":{"currency":"EUR","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"LK":{"currency":"LKR"},"SD":{"currency":"SDG"},"SR":{"currency":"SRD"},"SE":{"currency":"SEK","numbers":["112"],"source":"https://europa.eu/youreurope/citizens/travel/security-and-emergencies/emergency/index_en.htm","checked":"2026-12-31","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"CH":{"currency":"CHF","entry":"https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/eu-visa-policy_en","entryDate":"2026-12-31"},"TJ":{"currency":"TJS"},"TZ":{"currency":"TZS"},"TH":{"currency":"THB","numbers":["1669","191","199"],"source":"https://www.gov.uk/foreign-travel-advice/thailand/getting-help","checked":"2026-12-31","entry":"https://www.thaievisa.go.th/","entryDate":"2026-12-31"},"TG":{"currency":"XOF"},"TO":{"currency":"TOP"},"TT":{"currency":"TTD"},"TN":{"currency":"TND"},"TR":{"currency":"TRY","numbers":["112"],"source":"https://www.gov.uk/foreign-travel-advice/turkey/getting-help","checked":"2026-12-31","entry":"https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa","entryDate":"2026-12-31"},"TC":{"currency":"USD"},"UG":{"currency":"UGX"},"UA":{"currency":"UAH"},"AE":{"currency":"AED","numbers":["998","999","997"],"source":"https://www.gov.uk/foreign-travel-advice/united-arab-emirates/getting-help","checked":"2026-12-31","entry":"https://u.ae/en/information-and-services/visa-and-emirates-id/visit-visas","entryDate":"2026-12-31"},"GB":{"currency":"GBP","numbers":["112"],"source":"https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers","checked":"2026-12-31","entry":"https://www.gov.uk/check-uk-visa","entryDate":"2026-12-31"},"US":{"currency":"USD","numbers":["911"],"source":"https://www.gov.uk/foreign-travel-advice/usa/getting-help","checked":"2026-12-31","entry":"https://travel.state.gov/content/travel/en/us-visas.html","entryDate":"2026-12-31"},"UY":{"currency":"UYU"},"UZ":{"currency":"UZS"},"VU":{"currency":"VUV"},"VA":{"currency":"EUR"},"VE":{"currency":"VES"},"VN":{"currency":"VND","numbers":["115","113","114"],"source":"https://www.gov.uk/foreign-travel-advice/vietnam/getting-help","checked":"2026-12-31","entry":"https://evisa.gov.vn/","entryDate":"2026-12-31"},"VG":{"currency":"USD"},"YE":{"currency":"YER"},"ZM":{"currency":"ZMW"}}, initialRates={"day":"2026-12-31","prices":{"RUB":1,"AUD":53.8937,"AZN":48.8252,"DZD":0.593247,"GBP":106.0361,"AMD":0.232507,"BHD":220.7044,"BYN":27.4154,"BOB":7.034139999999999,"BRL":14.6147,"HUF":0.242167,"VND":0.00322943,"HKD":10.5844,"GEL":32.0982,"DKK":11.8379,"AED":22.6012,"USD":83.0028,"EUR":88.4976,"EGP":1.552,"INR":0.8863120000000001,"IDR":0.00444489,"IRR":4.0231799999999997e-05,"KZT":0.183144,"CAD":57.6649,"QAR":22.803,"KGS":0.9491459999999999,"CNY":12.4264,"CUP":3.45845,"MDL":4.42639,"MNT":0.022860600000000002,"NGN":0.0596756,"NZD":44.6472,"NOK":8.31475,"OMR":215.872,"PLN":19.8472,"SAR":22.1341,"RON":16.4587,"XDR":110.2352,"SGD":63.8041,"TJS":8.99165,"THB":2.4437,"BDT":0.6604009999999999,"TRY":1.6076599999999999,"TMT":23.7151,"UZS":0.0067472800000000005,"UAH":1.84022,"CZK":3.6058399999999997,"SEK":7.87485,"CHF":95.6584,"ETB":0.513568,"RSD":0.751108,"ZAR":4.62437,"KRW":0.062277,"JPY":0.5100330000000001,"MMK":0.0395251}};
const tools={money:'Конвертер валют',sos:'Экстренная помощь',phrases:'Разговорник',entry:'Правила въезда',insurance:'Страхование'};
const labels={...tools,iata:'Переходы в IATA'};
const icons=['⇄','✚','Аа','✈'];
const names=new Intl.DisplayNames(['ru'],{type:'region'}),english=new Intl.DisplayNames(['en'],{type:'region'}),coins=new Intl.DisplayNames(['ru'],{type:'currency'});
const country=cc=>names.of(cc),flag=c=>String.fromCodePoint(...[...c].map(x=>127397+x.charCodeAt(0)));
const codes=Object.keys(fallback).sort((a,b)=>country(a).localeCompare(country(b),'ru'));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('tr1-'+k))??d}catch{return d}};
const put=(k,v)=>{try{localStorage.setItem('tr1-'+k,JSON.stringify(v))}catch{}};
const el=(p,t,v,cls)=>{let n=document.createElement(t);if(cls)n.className=cls;if(v!=null)n.textContent=v;if(p)p.append(n);return n};
const btn=(p,v,fn,cls)=>{const n=el(p,'button',v,cls);n.type='button';n.onclick=fn;return n};
const field=(p,v,t='text')=>{let n=el(el(p,'label',v),'input');n.type=t;return n};
const select=(p,title,options,selected)=>{const s=el(p,'select');s.setAttribute('aria-label',title);for(const [k,v] of options)s.add(new Option(v,k));s.value=selected;return s};
const style=el(document.head,'style',`
#web-catalog:has(#catalog-tariffs .tripLaunch) [data-travel]{display:none}
button.tripLaunch{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;margin:16px 0;padding:17px 18px;font:700 16px/1.35 system-ui;color:#ecf7ff;background:linear-gradient(110deg,#133852,#102039);border:1px solid #296182;border-radius:17px;text-align:left;cursor:pointer}
.tripLaunch:after{content:"→";font-size:21px;color:#67dbff}
dialog.trip{margin:auto;padding:0;width:min(94vw,560px);max-height:90dvh;overflow:auto;overscroll-behavior:contain;border:1px solid #305472;border-radius:24px;color:#edf6ff;background:#0a1525;box-shadow:0 12px 55px #0006;text-align:left;font:15px/1.5 system-ui;color-scheme:dark}
.trip::backdrop{background:#010710c9}
.trip *{box-sizing:border-box;letter-spacing:normal}
.trip .top,.trip .line{display:flex;align-items:center;justify-content:space-between;gap:8px}
.trip .top{position:sticky;top:0;z-index:1;background:#0a1525;padding:12px 18px;border-bottom:1px solid #28415a}
.trip .top strong{font:800 italic 20px system-ui;color:#46caff}
.trip .body{padding:16px 18px 24px}
.trip h2{color:#f3f8ff;font:750 22px/1.2 system-ui;margin:0 0 16px;text-align:left}
.trip p,.trip label,.trip small{display:block;color:#b9cde0;margin:10px 0;font:14px/1.5 system-ui;text-align:left;overflow-wrap:anywhere}
.trip button,.trip a,.trip input,.trip select{position:static;display:block;font:600 15px/1.35 system-ui;margin:8px 0;min-height:44px;padding:12px;border-radius:13px;border:1px solid #365575;color:#e9f4ff;background:#162941;text-decoration:none;width:100%;overflow-wrap:anywhere;text-align:left}
.trip a,.trip button{cursor:pointer;color:#79dcff}
.trip input,.trip select{font-size:16px;min-width:0}
.trip input[type=checkbox]{display:inline-block;width:20px;min-height:20px;margin:0 12px 0 0;vertical-align:middle}
.trip .small{width:auto;flex-shrink:0;margin:0}
.trip .bright{background:#40caff;color:#061a2c;text-align:center;border:none}
.trip .tile{display:flex;align-items:center;gap:13px;color:white;padding:13px;margin:10px 0}
.trip .tile span{display:grid;place-items:center;min-width:42px;height:42px;background:#1a435e;border-radius:12px;color:#5edaff;font-size:21px}
.trip .tile.sos span{color:#ff979d;background:#492936}
.trip .tile:after{content:"›";margin-left:auto;color:#83b6da;font-size:23px}
.trip .result{font:750 28px/1.3 system-ui;color:#63d5ff;overflow-wrap:anywhere;margin:16px 0}
.trip .entry{border-top:1px solid #30445e;padding:12px 0}
.trip button:disabled{opacity:.55}
`);
function request(path,data){
 return new Promise((ok,no)=>{
 const x=new XMLHttpRequest();x.open(data?'POST':'GET',api+'/travel/'+path);x.timeout=8500;x.responseType='json';
 x.onload=()=>x.status===200&&x.response?ok(x.response):no();x.onerror=x.ontimeout=no;x.send(path.endsWith('/insurance')&&data?coverVisitor():null);
 });
}
let guide=get('guide',{countries:fallback,disabled:[]});
let cc=get('country','TR');if(!codes.includes(cc))cc='TR';
let dialog,body,section,offline=false;
const hit=k=>request('hit/'+cc+'/'+k,true).catch(()=>{});
function link(p,title,url,stat){
 const a=el(p,'a',title+' ↗');a.href=url;a.rel='noopener noreferrer';a.target='_blank';
 a.onclick=e=>{if(stat)hit(stat);const tg=window.Telegram?.WebApp;if(tg?.openLink&&tg.initData!=='portal'){try{tg.openLink(url);e.preventDefault()}catch{}}};return a
}
function frame(title){
 dialog?.remove();dialog=el(document.body,'dialog',null,'trip');dialog.setAttribute('aria-label',title);
 const bar=el(dialog,'div',null,'top');el(bar,'strong','eSIMur  /  Travel');
 const d=dialog;
 const x=btn(bar,'×',()=>d.close(),'small');x.setAttribute('aria-label','Закрыть');d.onclose=()=>d.remove();
 body=el(d,'div',null,'body');d.showModal();return d
}
function launch(code){
 if(codes.includes(code)){cc=code;put('country',cc)}
 const d=frame('Помощник путешественника');section='';home();
 request('guide').then(v=>{const changed=offline||JSON.stringify(v)!==JSON.stringify(guide);guide=v;put('guide',v);offline=false;if(changed&&dialog===d&&d.open&&!section)home()}).catch(()=>{offline=true;if(dialog===d&&d.open&&!section)home()});
}
function picker(p,val,fn,all=false){
 const opts=codes.map(c=>[c,flag(c)+'  '+country(c)]);
 if(all)opts.unshift(['*','Все страны']);
 const s=select(p,'Страна',opts,val);s.onchange=()=>fn(s.value);return s;
}
const insuranceUrl='https://www.cherehapa.ru/c?partnerId=13366&height=750';
const shield='<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 3.8 5.2V11q0 7 8.2 11 8.2-4 8.2-11V5.2Z"/><path d="m8 12 2.5 2.5L16 9"/></svg>';
el(document.head,'style',`
.trip button.tile.cover span{color:#65dbff;background:#153e58}
.trip button.tile.cover small{font-weight:400;font-size:13px;margin:2px 0 0}
dialog.trip.insurance{--ink:#f2f7ff;--dim:#b3c9df;--line:#294661;--sky:#55ceff;--bg:#0b192b;box-sizing:border-box;width:min(960px,96vw);max-width:100vw;max-height:94dvh;color:var(--ink);background:var(--bg);border-color:var(--line)}
dialog.trip.insurance.day{--ink:#102942;--dim:#48637a;--line:#cee1ef;--sky:#006c9c;--bg:#f4f9ff;color-scheme:light}
.trip.insurance .insHead{display:flex;align-items:center;justify-content:space-between;padding:15px 22px;gap:6px;border-bottom:1px solid var(--line);position:sticky;top:0;background:var(--bg);z-index:2}
.trip.insurance .insHead button{background:none;color:var(--sky);border:0;margin:0;padding:0;width:auto;min-height:44px;display:flex;align-items:center}
.trip.insurance .insHead strong{color:var(--sky);font:italic 800 21px system-ui}
.trip.insurance .insTitle{padding:18px 22px}
.trip.insurance h2{color:var(--ink);display:flex;gap:10px;align-items:center;margin:0 0 8px}
.trip.insurance h2 svg{color:var(--sky)}
.trip.insurance p{color:var(--dim);margin:0}
.trip.insurance iframe{display:block;width:100%;height:clamp(520px,72dvh,860px);border:0;background:#f5f9ff}
.trip.insurance .insFoot{padding:8px 22px 14px}
@media(max-width:520px){dialog.trip.insurance{width:100%;max-width:100%;max-height:100dvh;border:0;border-radius:0}.trip.insurance .insHead{padding:6px 16px}.trip.insurance .insTitle{padding:14px 16px}.trip.insurance .insFoot{padding:6px 16px 14px}}
`);
function openInsurance(){
 if(document.querySelector('dialog.insurance[open]'))return;
 const day=document.documentElement.dataset.theme==='light'||document.body.dataset.theme==='light';
 const d=el(document.body,'dialog',null,'trip insurance'+(day?' day':''));
 d.setAttribute('aria-label','Страхование, Cherehapa');
 const head=el(d,'div',null,'insHead');
 const back=btn(head,'←  Поездки',()=>d.close());el(head,'strong','eSIMur');
 const info=el(d,'div',null,'insTitle');
 el(info,'h2').innerHTML=shield+'Страхование';
 el(info,'p','Направление в eSIMur — '+country(cc)+'. Выберите страну и даты в форме Cherehapa.');
 const status=el(info,'p','Загружаем форму…');status.setAttribute('role','status');
 const widget=el(null,'iframe');
 widget.title='Подбор туристической страховки Cherehapa';
 widget.referrerPolicy='no-referrer';
 widget.name=JSON.stringify({'che-custom-palette':{primary:'#0374AF',light:'#E3F5FF',search:'#0078B7',background:'#F5F9FF'}});
 widget.setAttribute('sandbox','allow-popups allow-scripts allow-same-origin allow-forms allow-downloads allow-popups-to-escape-sandbox');
 const timer=setTimeout(()=>{status.textContent='Если форма не загрузилась, вернитесь в «Поездки» и откройте «Страхование» ещё раз.'},10000);
 widget.onload=()=>{clearTimeout(timer);status.remove()};
 widget.src=insuranceUrl;
 d.onclose=()=>{clearTimeout(timer);d.remove()};
 d.append(widget);
 const foot=el(d,'div',null,'insFoot');
 el(foot,'p','Оформление и оплата проходят у партнёра Cherehapa.');
 d.showModal();back.focus();hit('insurance');
}

function home(){
 section='';dialog.scrollTop=0;body.replaceChildren();el(body,'h2','Помощник путешественника');
 picker(body,cc,v=>{cc=v;put('country',v);home()});
 const card=guide.countries[cc]||fallback[cc];
 if(offline)el(body,'small','Сохранённые данные. Обновить справочник не удалось.');
 const p=el(body,'div');
 Object.keys(tools).forEach((k,i)=>{
 if(guide.disabled.includes(k)||card.disabled?.includes(k))return;
 if(k==='insurance'){
   if(!guide.insuranceAvailable||offline)return;
   const tile=btn(p,'',openInsurance,'tile cover');
   p.prepend(tile);
   el(tile,'span').innerHTML=shield;
   const title=el(tile,'div','Страхование');
   el(title,'small','Подбор полиса · Cherehapa');
   return;
 }
 const b=btn(p,'',()=>{section=k;hit(k);body.replaceChildren();dialog.scrollTop=0;btn(body,'←  '+country(cc),home,'small');el(body,'h2',tools[k]);const view=el(body,'div');({money,sos,phrases,entry})[k](view,card)},'tile');
 if(k==='sos')b.classList.add('sos');
 el(b,'span',icons[i]);b.append(tools[k])
 });
 if(!p.children.length)el(p,'p','Сервисы для страны пока отключены.');
}
function money(view,c){
 let cache=get('rates',initialRates);if(cache.day<initialRates.day)cache=initialRates;
 const msg=el(view,'small','Обновляем курсы…');
 const p=el(view,'div');
 let update;function paint(r,stale){
 const prior=[...p.querySelectorAll('select')].map(x=>x.value),amount=p.querySelector('input')?.value??'10000';
 p.replaceChildren();msg.textContent=(stale?'Сохранённый курс ЦБ РФ':'Курс ЦБ РФ')+' на '+r.day.split('-').reverse().join('.');
 const choices=Object.keys(r.prices).sort().map(k=>[k,k+' · '+coins.of(k)]);
 const local=c.currency==='RUB'?'USD':c.currency;
 if(!r.prices[local])el(p,'p','ЦБ не публикует прямой курс '+local+'. Выберите доступную валюту вручную.');
 const n=field(p,'Сумма');n.inputMode='decimal';n.value=amount;
 const from=select(p,'Из валюты',choices,prior[0]||'RUB');
 btn(p,'⇅  Поменять валюты',()=>{if(to.value){[from.value,to.value]=[to.value,from.value];calc()}});
 const to=select(p,'В валюту',[['','Выберите валюту'],...choices],prior[1]??(r.prices[local]?local:''));
 const out=el(p,'div',null,'result');out.setAttribute('aria-live','polite');
 function calc(){
 const value=n.value.replace(/\s/g,'').replace(',','.');
 if(!to.value){out.textContent='';return}
 const total=Number(value)*r.prices[from.value]/r.prices[to.value];
 out.textContent=/^\d+(\.\d*)?$/.test(value)&&Number.isFinite(total)?total.toLocaleString('ru-RU',{maximumFractionDigits:4})+' '+to.value:'Введите сумму цифрами';
 }
 update=next=>{r=next;msg.textContent=(r.stale?'Сохранённый курс ЦБ РФ':'Курс ЦБ РФ')+' на '+r.day.split('-').reverse().join('.');calc()};
 n.oninput=from.onchange=to.onchange=calc;calc();
 el(p,'small','Справочный курс. В банке или обменном пункте сумма может отличаться.');
 link(p,'Банк России','https://www.cbr.ru/currency_base/daily/');
 }
 paint(cache,true);
 request('rates').then(r=>{if(r.day>=cache.day){put('rates',r);if(Object.keys(cache.prices).sort().join()===Object.keys(r.prices).sort().join())update(r);else paint(r,r.stale)}}).catch(()=>msg.append(' · нет обновления'));
}
function sos(p,c){
 const lines=[country(cc)];
 if(c.numbers?.length){
 c.numbers.forEach((v,i)=>{
 const text=(c.numbers.length===1?'Экстренные службы':['Скорая помощь','Полиция','Пожарные'][i])+' · '+v;
 const a=el(p,'a',text+'  ·  Позвонить');a.href='tel:'+v;lines.push(text);
 });
 lines.push('Проверено '+c.checked,c.source);
 el(p,'small','Проверено '+c.checked+'. Если кнопка не открывает набор, введите номер вручную. Туристическая eSIM может поддерживать только интернет.');
 link(p,'Источник номеров',c.source);
 }else el(p,'p','Проверенных местных номеров для этой страны пока нет. Уточните их у местных властей до поездки.');
 const offices={RU:'https://www.kdmid.ru/docs/?part=all',GB:'https://www.gov.uk/world/embassies',CA:'https://travel.gc.ca/assistance/embassies-consulates',US:'https://www.usembassy.gov/'};
 el(p,'small','Гражданство для поиска консульства');
 const citizen=select(p,'Гражданство',[...Object.keys(offices).map(k=>[k,country(k)]),['','Другое']],'RU');
 const dest=el(p,'div');
 citizen.onchange=()=>{dest.replaceChildren();if(citizen.value)link(dest,'Найти консульство',offices[citizen.value]);else el(dest,'p','Найдите консульство на сайте МИД своей страны.')};citizen.onchange();
 if(!c.numbers?.length)return;
 btn(p,'Сохранить памятку',async()=>{
 const text=lines.concat(citizen.value?['Консульства · '+country(citizen.value),offices[citizen.value]]:[]).join('\n');
 const name='eSIMur-'+cc+'.txt';
 const file=new File([text],name,{type:'text/plain'});
 if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}}
 const a=el(p,'a','Скачать файл');a.download=name;a.href=URL.createObjectURL(file);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 },'bright');
 el(p,'small','Если Telegram не сохраняет файл, сделайте снимок экрана.');
}
function entry(p,c){
 el(p,'p','Проверьте правила для своего гражданства, типа паспорта и дат поездки. Для каждой пересадки уточните условия транзита отдельно.');
 if(c.entry){
 link(p,'Визовая информация · '+country(cc),c.entry);
 el(p,'small','Ссылка проверена '+c.entryDate+'. Уточните актуальные требования у ведомства.');
 }else el(p,'p','Прямой ссылки на ведомство пока нет. Проверьте требования у консульства страны назначения.');
 link(p,'Справочник IATA','https://www.iata.org/en/services/compliance/timatic/travel-documentation','iata');
 el(p,'p','Что проверить перед выездом');
 for(const s of ['Виза и разрешённый срок пребывания','Срок действия паспорта','Обратный билет, страховка и документы','Транзитные визы и смена аэропорта']){
 const l=el(p,'label');el(l,'input').type='checkbox';l.append(s)
 }
}
const phrasesByLang={
 ru:'С русского|Где выдача багажа?|У меня бронь.|Сколько стоит поездка до отеля?|Меню, пожалуйста.|Сколько это стоит?|Мне нужен врач.|Вызовите скорую помощь!',
 en:'Английский|Where is baggage claim?|I have a reservation.|How much is a ride to the hotel?|May I have the menu, please?|How much is this?|I need a doctor.|Call an ambulance!',
 tr:'Турецкий|Bagaj teslim yeri nerede?|Rezervasyonum var.|Otele yolculuk ne kadar tutar?|Menüyü alabilir miyim?|Bu ne kadar?|Doktora ihtiyacım var.|Ambulans çağırın!',
 es:'Испанский|¿Dónde se recoge el equipaje?|Tengo una reserva.|¿Cuánto cuesta el viaje al hotel?|La carta, por favor.|¿Cuánto cuesta esto?|Necesito un médico.|¡Llame a una ambulancia!',
 fr:'Французский|Où récupérer les bagages ?|J’ai une réservation.|Combien coûte la course jusqu’à l’hôtel ?|La carte, s’il vous plaît.|Combien ça coûte ?|J’ai besoin d’un médecin.|Appelez une ambulance !',
 de:'Немецкий|Wo ist die Gepäckausgabe?|Ich habe reserviert.|Was kostet die Fahrt zum Hotel?|Die Speisekarte, bitte.|Was kostet das?|Ich brauche einen Arzt.|Rufen Sie einen Krankenwagen!',
 it:'Итальянский|Dove si ritirano i bagagli?|Ho una prenotazione.|Quanto costa la corsa fino all’albergo?|Il menù, per favore.|Quanto costa?|Ho bisogno di un medico.|Chiami un’ambulanza!',
 ar:'Арабский|أين أستلم الأمتعة؟|لدي حجز.|كم تكلفة الرحلة إلى الفندق؟|قائمة الطعام من فضلك.|كم سعر هذا؟|أحتاج إلى طبيب.|اتصل بالإسعاف!',
 zh:'Китайский|在哪里取行李？|我有预订。|到酒店多少钱？|请给我菜单。|这个多少钱？|我需要看医生。|请叫救护车！',
 vi:'Вьетнамский|Nơi nhận hành lý ở đâu?|Tôi đã đặt phòng.|Đi đến khách sạn hết bao nhiêu tiền?|Cho tôi xem thực đơn.|Cái này giá bao nhiêu?|Tôi cần bác sĩ.|Hãy gọi xe cấp cứu!'
};
function phrases(p){
 const language=Object.entries({tr:'TR',es:'ES MX CO AR CL PE UY PY BO EC VE CR PA CU DO GT NI HN SV',fr:'FR MC',de:'DE AT LI',it:'IT SM',ar:'AE EG SA QA JO OM KW BH MA TN',zh:'CN SG',vi:'VN'}).find(([,v])=>v.split(' ').includes(cc))?.[0];
 el(p,'small',language?'Язык перевода':'По умолчанию выбран английский. Язык можно поменять.');
 const s=select(p,'Язык',Object.entries(phrasesByLang).slice(1).map(([k,v])=>[k,v.split('|')[0]]),language||'en');
 const box=el(p,'div');
 s.onchange=()=>{
 box.replaceChildren();
 const lang=s.value,words=phrasesByLang[lang].split('|');
 ['Аэропорт','Отель','Такси','Ресторан','Магазин','Больница','Экстренная помощь'].forEach((title,i)=>{
 const b=el(box,'div',null,'entry');el(b,'strong',title);el(b,'p',phrasesByLang.ru.split('|')[i+1]);
 const text=words[i+1],word=el(b,'div',text);word.lang=lang;word.dir='auto';
 const row=el(b,'div',null,'line'),note=el(b,'small');
 btn(row,'Копировать',async()=>{try{await navigator.clipboard.writeText(text);note.textContent='Скопировано'}catch{const r=document.createRange();r.selectNodeContents(word);getSelection().removeAllRanges();getSelection().addRange(r);note.textContent='Скопируйте выделенный текст вручную.'}});
 btn(row,'Слушать',()=>{const fail=()=>note.textContent='Озвучивание недоступно на устройстве.';try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.onerror=fail;speechSynthesis.speak(u)}catch{fail()}});
 })
 };s.onchange()
}
let sessionKey='';
function coverVisitor(){
 try{
   if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return '';
   const month=new Date(Date.now()+10800000).toISOString().slice(0,7);
   const v=get('coverVisitor',null);
   if(v?.month===month&&/^[a-f0-9]{32}$/.test(v.id))return v.id;
   if(!sessionKey)sessionKey=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
   put('coverVisitor',{month,id:sessionKey});
   return sessionKey;
 }catch{return ''}
}
async function insurancePanel(root){
 const pane=el(root,'div',null,'entry');
 const msg=el(pane,'p','Загрузка статистики…');
 try{
   const data=await config(undefined,'/insurance');
   if(!pane.isConnected)return;
   msg.remove();
   
   el(pane,'small','Все страны · сайт и Mini App · время по Москве');
   const group=select(pane,'Период',[['days','По дням'],['months','По месяцам']],'days');
   const listing=el(pane,'div');
   const rub=n=>(n/100).toLocaleString('ru-RU',{style:'currency',currency:'RUB'});
   const title=d=>new Date(d+(d.length===7?'-01':'')+'T12:00:00Z').toLocaleDateString('ru-RU',{timeZone:'UTC',day:d.length===7?undefined:'numeric',month:'long',year:'numeric'});
   const reports=new Map(data.reports.map(r=>[r.day,r]));
   function paint(){
     listing.replaceChildren();
     const monthly=group.value==='months';
     const length=monthly?7:10;
     const rows=new Map(data[group.value].map(r=>[r.period,{...r}]));
     for(const r of reports.values()){
       const id=r.day.slice(0,length);
       const line=rows.get(id)||{};
       for(const k of ['policies','sales','commission'])line[k]=(line[k]||0)+r[k];
       line.records=(line.records||0)+1;rows.set(id,line);
     }
     if(!rows.size)el(listing,'p','За этот период данных пока нет.');
     const keys=[...rows.keys()].sort().reverse();
     function more(){
       for(const key of keys.splice(0,12)){
         const r=rows.get(key),card=el(listing,'div',null,'entry');
         el(card,'strong',title(key));
         el(card,'p',r.views?'Открытия · '+r.views+'   /   Уникальные браузеры · '+r.visitors:'Нет данных об открытиях');
         if(r.untracked)el(card,'small','Без идентификатора · '+r.untracked);
         if(r.records){
           el(card,'p','Полисов · '+r.policies+'   /   Продажи · '+rub(r.sales));
           el(card,'strong','Комиссия · '+rub(r.commission));
           if(monthly)el(card,'small','Дней с отчётом · '+r.records);
         }else el(card,'small','Данные о продажах не внесены');
       }
       if(keys.length){const b=btn(listing,'Показать ещё',()=>{b.remove();more()})}
     }
     more();
   }
   group.onchange=paint;paint();
   el(pane,'small','Открытия считаются с момента обновления. Один браузер учитывается один раз за период. Разные устройства могут принадлежать одному человеку.');
   const edit=el(pane,'details');
   el(edit,'summary','Внести отчёт Cherehapa за день');
   el(edit,'p','Укажите итог за день по всем странам. Повторное сохранение заменит данные выбранного дня.');
   const day=field(edit,'Дата','date');day.max=data.today;day.value=data.today;
   const qty=field(edit,'Проданные полисы'),sales=field(edit,'Сумма продаж, ₽'),fee=field(edit,'Комиссия, ₽');
   qty.inputMode='numeric';sales.inputMode=fee.inputMode='decimal';
   const hint=el(edit,'p');hint.setAttribute('role','status');
   const prefill=()=>{
     const r=reports.get(day.value);
     qty.value=r?r.policies:'';sales.value=r?(r.sales/100).toFixed(2):'';fee.value=r?(r.commission/100).toFixed(2):'';
     hint.textContent=r?'Отчёт за эту дату уже внесён.':'';
   };
   day.onchange=prefill;prefill();
   const submit=btn(edit,'Сохранить отчёт',async()=>{
     const date=day.value,r=reports.get(date);
     const cents=v=>Math.round(Number(v.trim().replace(',','.'))*100);
     if(!date||date>data.today||!/^\d+$/.test(qty.value.trim())||!/^\d+([.,]\d{1,2})?$/.test(sales.value.trim())||! /^-?\d+([.,]\d{1,2})?$/.test(fee.value.trim())){
       hint.textContent='Проверьте дату, количество и суммы. Допускаются две цифры после запятой.';return
     }
     if(r&&!confirm('Заменить отчёт за '+title(date)+'?'))return;
     const report={day:date,policies:Number(qty.value),sales:cents(sales.value),commission:cents(fee.value),revision:r?.revision||0};
     submit.disabled=true;
     try{
       await config(report,'/insurance');
       reports.set(date,{...report,revision:report.revision+1});paint();
       hint.textContent='Сохранено за '+title(date);
     }catch(e){hint.textContent=e.message}
     finally{submit.disabled=false}
   },'bright');
 }catch(e){pane.replaceChildren('Не удалось загрузить статистику. '+e.message)}
}

async function config(data,suffix=''){
 const r=await fetch(api+'/member/admin/travel'+suffix,{method:data?'POST':'GET',headers:{'X-Telegram-Init-Data':window.Telegram?.WebApp?.initData||'','Content-Type':'application/json'},body:JSON.stringify(data)});
 const v=await r.json();if(!r.ok)throw Error(typeof v.detail==='string'?v.detail:'Проверьте доступ и данные');return v
}
async function admin(code='*',saved=false){
 const d=frame('Управление помощником');el(body,'p','Загрузка…');
 try{
 const cfg=await config();if(dialog!==d||!d.open)return;
 body.replaceChildren();el(body,'h2','Помощник путешественника');
 if(saved)el(body,'p','Настройки сохранены');
 picker(body,code,v=>admin(v),true);
 const c=code==='*'?cfg:cfg.countries[code];
 el(body,'small','Общее отключение действует во всех странах. Платные API не подключены.');
 const check=(v,on)=>{const l=el(body,'label'),x=el(l,'input');x.type='checkbox';x.checked=on;l.append(v);return x};
 const flags=Object.entries(tools).filter(([k])=>k!=='insurance'||cfg.insuranceAvailable).map(([k,v])=>[k,check(v,!c.disabled?.includes(k))]);
 let numbers,source,entry,verified;
 if(code!=='*'){
 numbers=field(body,'Единый номер или через пробел скорая, полиция, пожарные');numbers.value=(c.numbers||[]).join(' ');
 source=field(body,'Источник номеров (HTTPS)','url');source.value=c.source||'';
 entry=field(body,'Правила въезда (HTTPS)','url');entry.value=c.entry||'';
 verified=check('Проверил номера и ссылки. Обновить даты проверки',false)
 }
 const note=el(body,'p');
 const save=btn(body,'Сохранить',async()=>{
 save.disabled=true;
 try{
 await config({code,disabled:flags.filter(([,x])=>!x.checked).map(([k])=>k),numbers:numbers?.value.trim().split(/\s+/).filter(Boolean),source:source?.value.trim(),entry:entry?.value.trim(),verified:verified?.checked});
 if(d.open&&d===dialog)admin(code,true)
 }catch(e){save.disabled=false;note.textContent='Не удалось сохранить. '+e.message}
 },'bright');
 const box=el(body,'details',null,'entry');
 el(box,'summary','Статистика страхования');
 box.ontoggle=()=>{if(box.open&&box.children.length===1)insurancePanel(box)};
 el(body,'strong','Открытия и переходы');
 const counts={};for(const [id,k,n] of cfg.stats)if(code==='*'||code===id)counts[k]=(counts[k]||0)+n;
 for(const [k,v] of Object.entries(labels))el(body,'p',v+' · '+(counts[k]||0))
 }catch{if(dialog===d)body.textContent='Настройки недоступны. Проверьте авторизацию администратора и установку API.'}
}
function mount(p,code){
 const b=btn(p,'🌍  Поездки · Помощник путешественника',()=>launch(code),'tripLaunch');b.style.gridColumn='1 / -1'
}
window.Travel={launch,mount,admin};
document.querySelectorAll('[data-travel]').forEach(p=>mount(p));
document.querySelectorAll('[data-travel-admin]').forEach(b=>b.onclick=()=>admin());
})();
