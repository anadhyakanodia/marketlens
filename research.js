
/* Research workspace: sourced starter catalogue and user-maintained local workbook. */
const researchPeers={
 fintech:[
 ['Wise','UK','Cross-border business payments and multi-currency account details','Businesses invoicing and paying internationally','Multi-currency receipt, holding and conversion','See country-specific pricing','https://wise.com/gb/business/getpaid'],
 ['Checkout.com','UK','Online payment processing and local payment methods','Digital merchants and enterprises','Global payment acceptance and transaction insights','Request or verify commercial terms','https://www.checkout.com/technology/payment-processing'],
 ['Razorpay','India','Online payment gateway and checkout integrations','Online businesses and merchants','Checkout, routing and settlement reconciliation','Verify current pricing for chosen product','https://razorpay.com/docs/us/payments/payment-gateway'],
 ['PhonePe','India','Online payment gateway and offline merchant tools','Merchants and digital commerce businesses','UPI and multiple payment acceptance methods','Verify current merchant terms','https://www.phonepe.com/business-solutions/']
 ],
 digital:[
 ['Computacenter','UK','Technology sourcing, professional and managed IT services','Large corporate and public-sector organisations','Integrated IT procurement and infrastructure lifecycle','Contract-specific; request a quote','https://investors.computacenter.com/investors'],
 ['Endava','UK','Digital engineering, strategy and technology solutions','Enterprise clients across multiple industries','Product engineering from design through delivery','Contract-specific; request a quote','https://investors.endava.com/about-us'],
 ['Tata Consultancy Services','India','IT services, consulting and business solutions','Large businesses across sectors','IT transformation and long-standing UK client delivery','Contract-specific; request a quote','https://www.tcs.com/who-we-are/worldwide/uk'],
 ['Infosys','India','Digital services and technology consulting','Global enterprises','Cloud-enabled transformation and consulting capabilities','Contract-specific; request a quote','https://www.infosys.com/about/']
 ],
 life:[
 ['GSK','UK','Specialty medicines, vaccines and general medicines','Healthcare systems and patients','Research across respiratory, oncology, HIV and infectious disease','Product and market-specific','https://www.gsk.com/en-gb/products/our-product-areas/'],
 ['AstraZeneca','UK','Biopharmaceuticals, oncology and rare-disease medicines','Healthcare systems and patients','Research-led therapeutic portfolio','Product and market-specific','https://www.astrazeneca.com/our-therapy-areas.html'],
 ['Sun Pharma','India','Specialty and generic medicines','Healthcare professionals and patients','Manufacturing and international pharmaceutical distribution','Product and market-specific','https://sunpharma.com/about-us/'],
 ["Dr. Reddy’s",'India','Generics, APIs, pharmaceutical services and innovative medicines','Patients and pharmaceutical partners','API capabilities and generic medicines portfolio','Product and market-specific','https://www.drreddys.com/our-business']
 ]
};
Object.assign(researchPeers,additionalPeers);
const industryOptions=[
 {id:'fintech',title:'Fintech & payments',keywords:['fintech','financial technology','payments','banking','financial services'],sector:null},
 {id:'digital',title:'IT services & technology',keywords:['technology','digital','it services','software','saas','cybersecurity','cloud','data analytics','enterprise it'],sector:'digital'},
 {id:'life',title:'Pharmaceuticals & life sciences',keywords:['pharma','pharmaceutical','pharmaceuticals','life sciences','biotech','healthcare','medtech','medical'],sector:'life'},
 {id:'professional',title:'Professional & business services',keywords:['consulting','professional services','business services','outsourcing','research','bpo','legal','accounting'],sector:'professional'},
 {id:'machinery',title:'Advanced manufacturing',keywords:['manufacturing','machinery','engineering','industrial','industrial equipment'],sector:'machinery'},
 {id:'consumer',title:'Fashion, retail & textiles',keywords:['fashion','retail','textile','textiles','textiles & consumer products','consumer','clothing','apparel','ecommerce','e-commerce'],sector:'consumer'},
 {id:'travel',title:'Travel, tourism & airlines',keywords:['travel','travel & education','tourism','airline','airlines','aviation','hospitality'],sector:'travel'}
];
industryOptions.push(...additionalIndustryOptions);
industryOptions.sort((a,b)=>a.title.localeCompare(b.title));
const frameworks={
 SWOT:[['Strengths','Which capabilities, cost advantages, partnerships or intellectual property are evidenced?'],['Weaknesses','Which skill, funding, brand or distribution gaps need attention?'],['Opportunities','What specific customer need, policy change or underserved segment is supported by research?'],['Threats','Which competitors, regulations, substitutes or macroeconomic risks could undermine the plan?']],
 PESTLE:[['Political','What policy, trade agreement or public procurement changes affect this market?'],['Economic','What do income, inflation, growth and exchange-rate assumptions mean for demand or cost?'],['Social','What customer behaviours, demographics or cultural expectations require localisation?'],['Technological','What infrastructure, distribution technology or innovation enables or constrains delivery?'],['Legal','Which licences, standards, employment or data-protection rules must be verified?'],['Environmental','What resource, emissions, product or supply-chain obligations apply?']],
 'Five Forces':[['Rivalry','Which direct peers compete for the same customer and proposition?'],['New entrants','What capital, licensing, trust or distribution barriers exist?'],['Supplier power','How dependent is the model on critical suppliers or platforms?'],['Buyer power','Can customers switch easily, and how concentrated is demand?'],['Substitutes','Which alternative solutions satisfy the same customer need?']]
};
const modelDefaults={units:5000,price:120,variable:80,fixed:150000,capital:160000,growth:5};
const researchDefaults={industry:'Fintech & payments',industryId:null,country:'India',framework:'SWOT',notes:{},books:{},removedSeeds:{},peerFilter:'All',model:{...modelDefaults},scopeData:{},labByScope:{},reportTitle:'',reportCompany:''};
let researchState=(()=>{
 try{const raw=JSON.parse(localStorage.getItem('marketlens-research-v1')||'null');if(raw&&typeof raw==='object')return {...researchDefaults,...raw,model:{...modelDefaults,...raw.model},notes:raw.notes||{},books:raw.books||{},removedSeeds:raw.removedSeeds||{},scopeData:raw.scopeData||{},labByScope:raw.labByScope||{}}}catch(e){}
 return {...researchDefaults,notes:{},books:{},removedSeeds:{},scopeData:{},labByScope:{},model:{...modelDefaults}};
})();
let peerEdit=null;
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const safeUrl=v=>{try{const u=new URL(v);return ['http:','https:'].includes(u.protocol)?u.href:''}catch(e){return ''}};
const rSave=()=>{try{researchState.scopeData[noteKey()]={model:{...researchState.model},reportTitle:researchState.reportTitle,reportCompany:researchState.reportCompany};localStorage.setItem('marketlens-research-v1',JSON.stringify(researchState))}catch(e){}};
const cleanKey=v=>String(v??'').trim().toLowerCase().replace(/\s+/g,' ');
function resolveIndustry(value=researchState.industry){
 if(arguments.length===0&&researchState.industryId!==null)return industryOptions.find(o=>o.id===researchState.industryId)||null;
 const q=cleanKey(value);
 return industryOptions.find(o=>cleanKey(o.title)===q||o.keywords.includes(q))||industryOptions.find(o=>o.keywords.some(k=>k.length>3&&q.includes(k)))||null;
}
const industryKey=()=>resolveIndustry()?.id||'custom:'+cleanKey(researchState.industry);
const researchLabel=()=>resolveIndustry()?.title||researchState.industry;
function getBook(){
 const key=industryKey(),seeds=(researchPeers[key]||[]).map(r=>({id:'seed-'+key+'-'+r[0].toLowerCase().replace(/[^a-z0-9]+/g,'-'),name:r[0],market:r[1],offering:r[2],buyer:r[3],position:r[4],price:r[5],source:r[6],origin:'Source catalogue'}));
 if(!researchState.books[key]){researchState.books[key]=seeds;rSave();return researchState.books[key]}
 const previous=researchState.books[key],removed=researchState.removedSeeds[key]||[];
 // Keep user edits, but refresh untouched starter profiles from the published catalogue.
 const merged=previous.filter(p=>p.origin!=='Source catalogue');
 for(const seed of seeds){if(!removed.includes(seed.id)&&!merged.some(p=>p.id===seed.id))merged.push(seed)}
 // Maintain original ordering of catalogued companies, then user-added companies.
 merged.sort((a,b)=>{let ai=seeds.findIndex(s=>s.id===a.id),bi=seeds.findIndex(s=>s.id===b.id);return (ai<0?999:ai)-(bi<0?999:bi)});
 researchState.books[key]=merged;return merged;
}
const currentPeers=()=>getBook().filter(p=>researchState.peerFilter==='All'||p.market===researchState.peerFilter);
const noteKey=()=>industryKey()+'|'+researchState.country;
function restoreScope(){
 const saved=researchState.scopeData[noteKey()];
 researchState.model={...modelDefaults,...saved?.model};
 researchState.reportTitle=saved?.reportTitle||'';
 researchState.reportCompany=saved?.reportCompany||'';
}
function changeResearchScope(industry,id,country){
 const previous=noteKey();
 rSave(); // Persist the current workbook before changing scope.
 researchState.industry=industry;researchState.industryId=id;researchState.country=country;
 if(noteKey()!==previous){restoreScope();peerEdit=null;researchState.peerFilter='All'}
 const ev=industryEvidence();
 if(ev?.sector)selectLab(ev.sector,country==='India'?'uk':'india');
 rSave();
}
function getNotes(){
 const ev=industryEvidence(),peers=researchPeers[industryKey()]||[],stored=researchState.notes[noteKey()]||{};
 if(!ev)return stored;
 const hypothesis=t=>'Research hypothesis — '+t;
 const prepared={
 'SWOT|Strengths':hypothesis('Assess whether the business has the capabilities and partners needed for '+(/^[A-Z]{2}|^[A-Z][0-9]/.test(ev.opportunity)?ev.opportunity:ev.opportunity.charAt(0).toLowerCase()+ev.opportunity.slice(1))),
 'SWOT|Weaknesses':hypothesis('Validate the cost, delivery and local capabilities needed before committing to the target segment.'),
 'SWOT|Opportunities':hypothesis(ev.opportunity),
 'SWOT|Threats':hypothesis(ev.risk),
 'PESTLE|Political': 'Evidence: '+ev.signal+' Source: '+ev.url,
 'PESTLE|Economic':hypothesis('Test demand at local price points, including foreign exchange and cost sensitivity.'),
 'PESTLE|Social':hypothesis('Test preferences and customer needs in the target region rather than assuming a uniform market.'),
 'PESTLE|Technological':hypothesis('Check the infrastructure and technology needed to deliver the service or product at scale.'),
 'PESTLE|Legal':hypothesis('Verify the product-specific permissions, standards and contracts before launch.'),
 'PESTLE|Environmental':hypothesis('Check relevant environmental impact, resource use and supply-chain requirements.'),
 'Five Forces|Rivalry':hypothesis('Start with sector peers: '+peers.map(p=>p[0]).join(', ')+'. Narrow to companies serving the same buyers.'),
 'Five Forces|New entrants':hypothesis('Verify barriers raised by '+ev.risk.charAt(0).toLowerCase()+ev.risk.slice(1)),
 'Five Forces|Supplier power':hypothesis('Map critical suppliers and alternatives; test contract dependency and switching cost.'),
 'Five Forces|Buyer power':hypothesis('Assess concentration, procurement criteria and willingness to pay for each buyer segment.'),
 'Five Forces|Substitutes':hypothesis('Compare alternatives that solve the same customer problem, including in-house provision.')
 };
 return {...prepared,...stored};
}
const rSource=(u,label)=>{const href=safeUrl(u);return href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`:'Not supplied'};
function researchSelection(){
 const selected=resolveIndustry(),custom=!selected;
 return `<form class="research-selection" id="researchSelection"><div class="form-field"><label for="industrySelect">Industry</label><select id="industrySelect" class="control-select industry-select"><optgroup label="Researched industries">${industryOptions.map(o=>`<option value="${esc(o.id)}"${selected?.id===o.id?' selected':''}>${esc(o.title)}</option>`).join('')}</optgroup><option value="custom"${custom?' selected':''}>Other / custom industry</option></select><small class="industry-hint">${industryOptions.length} researched industries · select to update</small></div><div class="form-field"><label for="targetMarket">Target market</label><select id="targetMarket" class="control-select"><option value="India"${researchState.country==='India'?' selected':''}>India</option><option value="UK"${researchState.country==='UK'?' selected':''}>United Kingdom</option></select><small class="industry-hint">Select to update the market context</small></div><div class="custom-industry-field" id="customIndustryField"${custom?'':' hidden'}><div class="form-field"><label for="industryInput">Custom industry name</label><input id="industryInput" type="text" maxlength="100" autocomplete="off" value="${custom?esc(researchState.industry):''}" placeholder="e.g. Aerospace parts" ${custom?'required':'disabled'}><small class="industry-hint">Custom industries have no pre-researched profile.</small></div><button class="button" type="submit" id="applyCustom">Apply custom industry</button></div></form>`;
}
function industryEvidence(){
 const match=resolveIndustry();
 if(match?.sector){
  const data=sectorData.find(s=>s.id===match.sector);
  if(data){
   // Use the relevant bilateral direction where that category is available in the published tables.
   const india=researchState.country==='India';
   const directional={
    digital:{India:[servicesExports[1],'UK telecoms, computer & information services exports to India'],UK:[servicesImports[1],'UK telecoms, computer & information services imports from India']},
    professional:{India:[servicesExports[2],'UK other business services exports to India'],UK:[servicesImports[0],'UK other business services imports from India']},
    machinery:{India:[goodsExports[1],'UK mechanical power generator exports to India'],UK:[goodsImports[1],'UK mechanical power generator imports from India']},
    travel:{India:[servicesExports[0],'UK travel services exports to India'],UK:[servicesImports[2],'UK travel services imports from India']},
    consumer:{UK:[goodsImports[0],'UK clothing imports from India']},
    life:{UK:[goodsImports[3],'UK medicinal & pharmaceutical imports from India']}
   };
   const directed=directional[match.id]?.[researchState.country];
   const base={metric:data.metric,label:data.label+(data.url?'':' · 12 months to Jun 2026'),change:data.change,signal:data.signal,opportunity:data.opportunity,risk:data.risk,steps:data[india?'uk':'india'],url:data.url||FACT+'#page='+(data.type==='Goods'?7:8),source:data.source,sector:data.id,note:data.note||'Bilateral trade category, not the size of the target market.'};
   if(directed){const [row,label]=directed;return {...base,metric:fmtMillions(row[1]),label:label+' · 12 months to Jun 2026',change:change(row[3])+' YoY',signal:'Reported bilateral category for this entry direction. '+(match.id==='travel'?'Travel includes spending for several purposes, not aviation alone.':match.id==='digital'?'The category also includes telecoms and information services.':match.id==='professional'?'Other business services is broader than consulting alone.':'The category covers selected traded goods, not the entire industry.')};}
   if(!data.url)return {...base,note:'Opposite-direction trade is shown as bilateral context because the selected direction is not listed in the leading-category table. It is not target-market size.'};
   return {...base,note:'A bilateral policy or activity indicator, not target-market size. '+(data.note||'Check applicability for the specific business and direction.')};
  }
 }
 if(match?.id==='fintech'){
 const isIndia=researchState.country==='India';
 return {metric:isIndia?'24.72bn':'49.7bn',label:isIndia?'UPI transactions · November 2026':'Total UK payments · 2025',change:isIndia?'763 participating banks':'+2% YoY',signal:isIndia?'India’s UPI network processed approximately 24.72 billion transactions in November 2026. This measures payment activity, not the income or market value of fintech providers.':'UK payment volumes reached 49.7 billion in 2025; cards accounted for 64% of all payments. This includes all payment modes and is not directly comparable with UPI-only statistics.',opportunity:'Investigate business payments, merchant acceptance and cross-border service needs.',risk:'Licensing, financial crime controls, privacy, trust and access to distribution partners.',steps:['Identify the exact customer and payment use case.','Map local permissions and regulator requirements for the proposed activity.','Compare product fees, settlement, integrations and support using current terms.'],url:isIndia?'https://www.npci.org.in/product/upi/product-statistics?financialYear=2026-27':'https://www.ukfinance.org.uk/news-and-insight/press-release/digital-payments-continue-grow-mobile-wallets-become-more-popular',source:isIndia?'NPCI UPI product statistics, Nov 2026':'UK Finance Payment Markets Report, 2025 data',sector:'fintech',note:'The volumes have different definitions and periods and do not measure fintech revenues.'};
 }
 return null;
}
function industryView(){
 const match=resolveIndustry(),ev=industryEvidence(),fw=researchState.framework,notes=getNotes();
 return pageHead('','Industry explorer','Select an industry and target market to see sourced sector evidence, research priorities and company comparisons.')+
 `<section class="panel research-toolbar">${researchSelection('Update research')}</section>
 <div class="section-title"><h2>${esc(researchLabel())} <span class="heading-muted">/ ${researchState.country==='India'?'India':'United Kingdom'}</span></h2>${match?`<span class="tag">${researchPeers[match.id]?'Company profiles available':'Sector research'}</span>`:'<span class="tag">Custom industry</span>'}</div>
 <div class="research-grid"><section class="panel research-evidence"><h2>Bilateral evidence & opportunity</h2>${ev?`<div class="evidence-metric">${ev.metric?`<strong>${esc(ev.metric)}</strong><span class="${ev.change?.startsWith('−')?'negative-text':'positive'}">${esc(ev.change||'')}</span>`:'<strong class="evidence-text">Financial services cooperation</strong>'}<p>${esc(ev.label)}</p></div><p>${esc(ev.signal)}</p><div class="detail-row spaced"><b>Opportunity to investigate</b><p>${esc(ev.opportunity)}</p></div><div class="detail-row"><b>Risks to validate</b><p>${esc(ev.risk)}</p></div>${note(rSource(ev.url,ev.source)+' · '+esc(ev.note||'Trade categories are not total addressable market estimates.'))}`:`<div class="empty-research"><h3>No sector profile in the catalogue</h3><p>This workspace still supports ${esc(researchLabel())}. Add your own evidence, company profiles and notes. No unverified market statistics have been generated.</p></div><div class="detail-row"><b>Research checklist</b><p>Define the segment, estimate its size from reputable sources, identify buyers, and check route-to-market requirements.</p></div>`}</section>
 <section class="panel"><h2>Target-market context</h2><p class="section-sub">World Bank · 2025</p><div class="context-country">${researchState.country==='India'?'India':'United Kingdom'}</div><div class="market-data"><div><b>${researchState.country==='India'?'7.6%':'1.4%'}</b><small>Real GDP growth</small></div><div><b>${researchState.country==='India'?'$2,670':'$57,679'}</b><small>GDP per capita</small></div></div><div class="divider"></div><h3>Research priorities</h3><ul class="strategy-list">${(ev?.steps||['Identify the priority customer segment and its willingness to pay.','Check regulatory requirements and distribution options.','Collect credible company and market evidence before making a recommendation.']).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><div class="filterbar spaced"><button class="button outline small" data-go="competitors">Compare peers</button>${ev?.sector?`<button class="button ghost small" data-industry-assess="${ev.sector}">Assess market entry</button>`:'<span class="muted">No pre-set entry scorecard for this custom industry.</span>'}</div>${note(source(WB,'World Bank WDI'))}</section></div>
 <section class="panel spaced"><div class="panel-head"><div><h2>Strategic assessment</h2><p class="section-sub">Starting hypotheses are provided for researched industries. Refine them with your own evidence if useful; changes are saved on this device.</p></div><button class="button outline small" data-go="report">View research report</button></div><div class="filterbar" role="group" aria-label="Strategic framework">${Object.keys(frameworks).map(f=>`<button class="chip ${f===fw?'active':''}" data-framework="${esc(f)}" aria-pressed="${f===fw}">${esc(f)}</button>`).join('')}</div><div class="framework-grid">${frameworks[fw].map(([title,prompt])=>`<article class="framework-cell"><label for="note-${esc(title.replace(/\s+/g,'-'))}">${esc(title)}</label><p>${esc(prompt)}</p><textarea id="note-${esc(title.replace(/\s+/g,'-'))}" rows="3" data-note="${esc(fw+'|'+title)}" placeholder="Add findings, evidence or source links…">${esc(notes[fw+'|'+title]||'')}</textarea></article>`).join('')}</div><p class="section-sub" id="noteStatus" aria-live="polite">Notes save locally while you type.</p></section>`;
}
function peerView(){
 const peers=currentPeers(),all=getBook(),r=peerEdit?all.find(p=>p.id===peerEdit):null;
 return pageHead('','Competitor intelligence','Choose an industry to compare sourced company profiles by offering, target customer, positioning and pricing model.')+
 `<section class="panel research-toolbar">${researchSelection('Select industry')}</section>
 <div class="section-title"><h2>${esc(researchLabel())}</h2><span class="muted">${all.length} ${all.length===1?'company':'companies'} in workbook</span></div>
 <section class="panel"><div class="panel-head"><div><h2>Company benchmark</h2><p class="section-sub">${researchPeers[industryKey()]?'Pre-filled from company publications, checked 28 Dec 2026. Sector peers are examples, not a ranking or exhaustive list.':'No researched profiles for this custom industry yet. Browse a researched industry or optionally add your own evidence.'}</p></div><div class="filterbar" style="margin:0">${(researchState.removedSeeds[industryKey()]||[]).length?'<button id="restorePeers" class="button outline small">Restore removed catalogue profiles</button>':''}<button id="peerCsv" class="button outline small" ${peers.length?'':'disabled'}>Export comparison</button></div></div><div class="filterbar" role="group" aria-label="Company base market">${['All','UK','India',...(all.some(p=>p.market==='Other')?['Other']:[])].map(f=>`<button class="chip ${researchState.peerFilter===f?'active':''}" data-peer-filter="${f}" aria-pressed="${researchState.peerFilter===f}">${f==='All'?'All companies':f==='UK'?'UK-linked':f+'-linked'}</button>`).join('')}</div>
 ${peers.length?`<div class="table-wrap"><table class="peer-table" style="min-width:${Math.max(650,155+peers.length*185)}px"><thead><tr><th>Comparison factor</th>${peers.map(p=>`<th><div class="peer-name">${esc(p.name)}</div><span class="muted">${esc(p.market==='UK'?'United Kingdom':p.market==='India'?'India':p.market)}</span></th>`).join('')}</tr></thead><tbody>${[['offering','Product / service'],['buyer','Target customer'],['position','Positioning / capabilities'],['price','Pricing'],['source','Source / evidence']].map(([k,l])=>`<tr><th>${l}</th>${peers.map(p=>`<td>${k==='source'?rSource(p.source,'View evidence'):esc(p[k]||'Not supplied')}</td>`).join('')}</tr>`).join('')}<tr><th>Record type</th>${peers.map(p=>`<td>${esc(p.origin)}</td>`).join('')}</tr><tr><th>Actions</th>${peers.map(p=>`<td><div class="peer-actions"><button class="text-button" data-peer-edit="${esc(p.id)}">Edit</button><button class="text-button subtle-danger" data-peer-remove="${esc(p.id)}">Remove</button></div></td>`).join('')}</tr></tbody></table></div>`:`<div class="empty-research"><h3>No company profiles in this view</h3><p>Add competitors below, or select another market filter. Custom industry profiles are only as reliable as the evidence you supply.</p></div>`}<div class="source-note">Company descriptions summarise their published offerings. They are not market shares, financial estimates or direct comparisons for every target customer.</div></section>
 <details class="panel spaced peer-details" id="peerFormPanel" ${r||!all.length?'open':''}><summary>${r?'Edit '+esc(r.name):'Add a company (optional)'}</summary><div class="panel-head"><div><p class="section-sub">Use current public information and leave unknown details blank.</p></div>${r?'<button class="button outline small" id="cancelPeerEdit">Cancel edit</button>':''}</div><form id="peerForm" class="peer-form"><div class="form-field"><label for="peerName">Company name</label><input id="peerName" required maxlength="100" value="${esc(r?.name||'')}" placeholder="Company name"></div><div class="form-field"><label for="peerMarket">Market reference</label><select id="peerMarket" class="control-select"><option value="India" ${(r?.market||researchState.country)==='India'?'selected':''}>India</option><option value="UK" ${(r?.market||researchState.country)==='UK'?'selected':''}>United Kingdom</option><option value="Other" ${r?.market==='Other'?'selected':''}>Other / international</option></select></div><div class="form-field"><label for="peerOffering">Product or service</label><textarea id="peerOffering" rows="2" maxlength="450" placeholder="Core offering">${esc(r?.offering||'')}</textarea></div><div class="form-field"><label for="peerBuyer">Target customer</label><textarea id="peerBuyer" rows="2" maxlength="450" placeholder="Segments served">${esc(r?.buyer||'')}</textarea></div><div class="form-field"><label for="peerPosition">Positioning or capabilities</label><textarea id="peerPosition" rows="2" maxlength="450" placeholder="Evidence-backed differentiation">${esc(r?.position||'')}</textarea></div><div class="form-field"><label for="peerPrice">Pricing or terms</label><textarea id="peerPrice" rows="2" maxlength="450" placeholder="Confirmed price or pricing model">${esc(r?.price||'')}</textarea></div><div class="form-field span-full"><label for="peerSource">Public source URL</label><input id="peerSource" type="url" placeholder="https://…" value="${esc(r?.source||'')}"></div><div class="span-full flex-between"><span class="muted">Your entries are saved on this device only.</span><button class="button" type="submit">${r?'Save company':'Add company'}</button></div></form></details>`;
}
const moneyGBP=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0}).format(Number.isFinite(n)?n:0);
const unitPrice=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
const numFmt=n=>new Intl.NumberFormat('en-GB',{maximumFractionDigits:1}).format(n);
const modelFields=[['units','Annual units sold','units',0,1000000000,1],['price','Net selling price per unit','£',0,1000000000,0.01],['variable','Variable cost per unit','£',0,1000000000,0.01],['fixed','Annual fixed operating costs','£',0,1000000000000,1],['capital','Initial launch investment','£',0,1000000000000,1],['growth','Annual unit volume growth','%',-100,1000,0.1]];
function modelCalc(factor=1){
 const m=researchState.model,units=m.units*factor,margin=m.price-m.variable,revenue=units*m.price,operating=units*margin-m.fixed;
 const yearly=Array.from({length:3},(_,i)=>{const volume=units*Math.pow(1+m.growth/100,i);return {year:i+1,units:volume,revenue:volume*m.price,profit:volume*margin-m.fixed}});
 const accumulated=yearly.reduce((a,x)=>a+x.profit,0);
 return {units,margin,revenue,operating,breakEven:margin>0?Math.ceil(m.fixed/margin):null,profitMargin:revenue?operating/revenue*100:null,payback:operating>0?m.capital/operating:null,netThree:accumulated-m.capital,roi:m.capital>0?(accumulated-m.capital)/m.capital*100:null,yearly};
}
function commercialResults(){
 const b=modelCalc(),m=researchState.model,scenarios=[['Downside (−20% volume)',modelCalc(.8)],['Base case',b],['Upside (+20% volume)',modelCalc(1.2)]];
 return `<div class="commercial-kpis"><div><span>Year 1 revenue</span><b>${moneyGBP(b.revenue)}</b></div><div><span>Year 1 operating profit</span><b class="${b.operating<0?'negative-text':'positive'}">${moneyGBP(b.operating)}</b></div><div><span>Break-even annual units</span><b>${b.breakEven===null?'Not attainable':numFmt(b.breakEven)}</b></div><div><span>3-year simple ROI</span><b>${b.roi===null?'N/A':numFmt(b.roi)+'%'}</b></div></div><div class="divider"></div><h3>Volume sensitivity</h3><p class="section-sub">Year 1; price and costs unchanged.</p><div class="table-wrap"><table><thead><tr><th>Scenario</th><th class="num">Revenue</th><th class="num">Operating profit</th></tr></thead><tbody>${scenarios.map(([n,x])=>`<tr><td>${n}</td><td class="num">${moneyGBP(x.revenue)}</td><td class="num ${x.operating<0?'negative-text':'positive'}">${moneyGBP(x.operating)}</td></tr>`).join('')}</tbody></table></div><div class="divider"></div><h3>Three-year projection</h3><div class="table-wrap"><table><thead><tr><th>Year</th><th class="num">Units</th><th class="num">Revenue</th><th class="num">Operating profit</th></tr></thead><tbody>${b.yearly.map(x=>`<tr><td>${x.year}</td><td class="num">${numFmt(x.units)}</td><td class="num">${moneyGBP(x.revenue)}</td><td class="num ${x.profit<0?'negative-text':'positive'}">${moneyGBP(x.profit)}</td></tr>`).join('')}</tbody></table></div><p class="source-note">Simple payback at year-one operating profit: ${b.payback===null?'Not attainable on these assumptions':numFmt(b.payback)+' years'}. Three-year net operating profit after launch cost: ${moneyGBP(b.netThree)}.</p>`;
}
function commercialView(){return pageHead('','Commercial feasibility','Test the economics of a business proposition with your own volume, pricing and launch-cost assumptions.')+
 `<div class="scope-strip"><span>Research scope: <b>${esc(researchLabel())} · ${researchState.country==='UK'?'United Kingdom':'India'}</b></span><button class="button outline small" data-go="industry">Change scope</button></div><div class="callout" style="margin-bottom:18px"><strong>Illustrative assumptions</strong><p>Replace the starter values with your own validated estimates. Calculations are in GBP and exclude financing, taxes, depreciation, discounting and working capital.</p></div><div class="research-grid commercial-grid"><section class="panel"><div class="panel-head"><div><h2>Business assumptions</h2><p class="section-sub">Inputs are saved for this industry and target market in this browser.</p></div><button class="button outline small" id="resetCommercial">Reset</button></div>${modelFields.map(([key,label,unit,min,max,step])=>`<div class="form-field"><label for="commercial-${key}">${label}</label><div class="unit-input"><input id="commercial-${key}" data-model="${key}" type="number" min="${min}" max="${max}" step="${step}" value="${esc(researchState.model[key])}"><span>${unit}</span></div></div>`).join('')}<button class="button outline" data-go="report">Include in research report</button></section><section class="panel"><h2>Operating model</h2><div id="commercialResult">${commercialResults()}</div></section></div><div class="source-note">Break-even = fixed costs / contribution per unit (rounded up); simple 3-year ROI = (total operating profit across 3 years − initial launch investment) / initial launch investment. This is a planning model, not a valuation or financial forecast.</div>`;
}
function reportDocument(){
 const match=resolveIndustry(),ev=industryEvidence(),notes=getNotes(),peers=currentPeers(),b=modelCalc(),target=researchState.country==='UK'?'United Kingdom':'India',name=researchState.reportTitle.trim()||researchLabel()+' market assessment';
 const assessment=ev?.sector?labFor(ev.sector,researchState.country==='India'?'uk':'india'):null,score=assessment?modelScore(assessment.ratings,assessment.weights):null;
 return `<article class="report-doc" id="reportDocument"><div class="report-mast"><span>MarketLens</span><span>${esc(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}))}</span></div><h1>${esc(name)}</h1><p class="report-meta">${esc(target)} · ${esc(researchLabel())}${researchState.reportCompany.trim()?' · Prepared for '+esc(researchState.reportCompany):''}</p><div class="report-author">Anadhya Kanodia</div>
 <h2>Market context</h2>${ev?`<p>${esc(ev.signal)}</p>${ev.metric?`<p><strong>${esc(ev.metric)}</strong> — ${esc(ev.label)}${ev.change?' ('+esc(ev.change)+')':''}. ${esc(ev.note||'This is a bilateral trade category, not total market size.')}</p>`:''}<p>Source: ${rSource(ev.url,ev.source)}.</p><h3>Opportunity and execution risks</h3><p>${esc(ev.opportunity)} ${esc(ev.risk)}</p><ol>${ev.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:'<p>No sourced sector profile in the current catalogue. Add industry-specific statistics and evidence to your notes before interpreting market size or demand.</p>'}
 <p>Target market context (2025): ${target==='India'?'real GDP growth 7.6%; GDP per capita $2,670.':'real GDP growth 1.4%; GDP per capita $57,679.'} Source: ${rSource(WB,'World Bank WDI')}.</p>
 <h2>Competitor benchmark</h2><p>Peer filter: ${researchState.peerFilter==='All'?'All companies':esc(researchState.peerFilter+'-linked companies')}. Company descriptions are sourced starter summaries or user-entered research, not rankings.</p>${peers.length?`<table><thead><tr><th>Company</th><th>Offering / customer</th><th>Positioning / pricing</th><th>Evidence</th></tr></thead><tbody>${peers.map(p=>`<tr><td><strong>${esc(p.name)}</strong><br>${esc(p.market)}</td><td>${esc(p.offering||'Not supplied')}<br>${esc(p.buyer||'Not supplied')}</td><td>${esc(p.position||'Not supplied')}<br>${esc(p.price||'Not supplied')}</td><td>${rSource(p.source,'Source')}<br>${esc(p.origin)}</td></tr>`).join('')}</tbody></table>`:'<p>No competitor records have been selected.</p>'}
 <h2>Strategic assessment</h2>${Object.keys(frameworks).map(f=>{const entries=frameworks[f].filter(([k])=>String(notes[f+'|'+k]||'').trim());return entries.length?`<h3>${esc(f)}</h3><dl>${entries.map(([k])=>`<dt>${esc(k)}</dt><dd>${esc(notes[f+'|'+k]).replace(/\n/g,'<br>')}</dd>`).join('')}</dl>`:''}).join('')||'<p>No strategic assessment notes have been recorded. Add SWOT, PESTLE or Five Forces evidence in the Industry Explorer.</p>'}
 <h2>Market entry scorecard</h2>${score&&score.total?`<p>Illustrative weighted score: <strong>${score.score.toFixed(1)} / 100</strong>. ${assessment.custom?'Saved custom assumptions.':'Illustrative default assumptions.'} Higher means more favourable subjective assumptions, not a probability of success.</p><table><thead><tr><th>Criterion</th><th>Rating / 5</th><th>Weight</th></tr></thead><tbody>${criteria.map((c,i)=>`<tr><td>${esc(c[0])}</td><td>${assessment.ratings[i]}</td><td>${(assessment.weights[i]/score.total*100).toFixed(1)}%</td></tr>`).join('')}</tbody></table>`:(assessment?'<p>Set at least one positive weight in the Market Entry Lab for this assessment.</p>':'<p>No researched entry-scorecard preset is available for this custom industry.</p>')}
 <h2>Commercial assumptions & results</h2><p>Illustrative, user-editable operating model, not observed company financials. Annual units ${numFmt(researchState.model.units)}; price ${unitPrice(researchState.model.price)}; variable cost ${unitPrice(researchState.model.variable)} per unit; fixed costs ${moneyGBP(researchState.model.fixed)}; launch cost ${moneyGBP(researchState.model.capital)}; volume growth ${numFmt(researchState.model.growth)}%.</p><table><thead><tr><th>Metric</th><th>Result</th></tr></thead><tbody><tr><td>Year 1 revenue</td><td>${moneyGBP(b.revenue)}</td></tr><tr><td>Year 1 operating profit</td><td>${moneyGBP(b.operating)}</td></tr><tr><td>Annual break-even units</td><td>${b.breakEven===null?'Not attainable':numFmt(b.breakEven)}</td></tr><tr><td>3-year simple ROI</td><td>${b.roi===null?'N/A':numFmt(b.roi)+'%'}</td></tr></tbody></table><p>Excludes tax, financing, depreciation, discounting and working capital. Validate inputs and sector-specific requirements before making decisions.</p>
 <h2>Sources & limitations</h2><p>Contextual trade statistics: ${rSource(FACT,'DBT trade and investment factsheet, 21 Dec 2026')}; macro indicators: ${rSource(WB,'World Bank WDI')}; company sources and manual evidence as shown above. Data are a dated research snapshot; the report is not legal or financial advice.</p></article>`;
}
function reportView(){return pageHead('','Research report','Compile your market selection, peer comparison, strategy notes and commercial assumptions into a structured brief.')+
 `<section class="panel report-controls"><p>Current scope: <strong>${esc(researchLabel())} · ${researchState.country==='India'?'India':'United Kingdom'}</strong></p><div class="grid-2"><div class="form-field"><label for="reportTitle">Report title</label><input id="reportTitle" maxlength="120" placeholder="${esc(researchLabel())} market assessment" value="${esc(researchState.reportTitle)}"></div><div class="form-field"><label for="reportCompany">Prepared for (optional)</label><input id="reportCompany" maxlength="120" placeholder="Organisation name" value="${esc(researchState.reportCompany)}"></div></div><div class="filterbar" style="margin:0"><button class="button" id="printReport">Print / Save PDF</button><button class="button outline" id="downloadReport">Download HTML report</button><button class="button outline" data-go="industry">Change research scope</button></div></section><div id="reportPreview" class="report-preview">${reportDocument()}</div>`;
}
function downloadReportHtml(){
 const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>'+esc(researchState.reportTitle||researchLabel()+' market assessment')+'</title><style>body{max-width:900px;margin:40px auto;padding:0 24px;font:15px/1.6 Arial;color:#172633}h1,h2{font-family:Georgia,serif}h2{border-top:1px solid #ccc;padding-top:16px}table{width:100%;border-collapse:collapse}th,td{padding:9px;text-align:left;vertical-align:top;border:1px solid #ccc}th{background:#edf3f1}a{color:#1d665c}dt{font-weight:bold}dd{margin:0 0 12px}.report-mast{display:flex;justify-content:space-between;border-bottom:2px solid #173e37;padding-bottom:10px}.report-meta{color:#687781}.report-author{font-weight:bold}@media print{body{margin:10mm;max-width:none}tr{break-inside:avoid}}</style><body>'+reportDocument()+'</body></html>';
 const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='marketlens-research-report.html';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),500);toast('Research report downloaded');
}
function bindResearchPage(){
 const form=document.querySelector('#researchSelection');
 if(form){
  const industry=$('#industrySelect'), market=$('#targetMarket'), input=$('#industryInput'), custom=$('#customIndustryField');
  const apply=()=>{
   const option=industryOptions.find(o=>o.id===industry.value), entered=input.value.trim();
   if(!option&&!entered){input.focus();return}
   changeResearchScope(option?.title||entered,option?.id||'custom',market.value);
   rerender();
  };
  industry.addEventListener('change',()=>{
   if(industry.value==='custom'){
    custom.hidden=false;input.disabled=false;input.required=true;input.focus();
   }else apply();
  });
  market.addEventListener('change',()=>{
   if(industry.value!=='custom'||input.value.trim())apply();
   // The custom industry stays pending until a name is supplied.
  });
  form.addEventListener('submit',e=>{e.preventDefault();apply()});
 }
 if(page==='industry'){
  document.querySelectorAll('[data-framework]').forEach(el=>el.onclick=()=>{researchState.framework=el.dataset.framework;rSave();rerender()});
  document.querySelectorAll('[data-note]').forEach(el=>el.oninput=()=>{const key=noteKey();if(!researchState.notes[key])researchState.notes[key]={};researchState.notes[key][el.dataset.note]=el.value;rSave();$('#noteStatus').textContent='Saved in this browser.'});
  document.querySelectorAll('[data-industry-assess]').forEach(el=>el.onclick=()=>{selectLab(el.dataset.industryAssess,researchState.country==='India'?'uk':'india');navigate('entry',true)});
 }
 if(page==='competitors'){
  document.querySelectorAll('[data-peer-filter]').forEach(el=>el.onclick=()=>{researchState.peerFilter=el.dataset.peerFilter;rSave();rerender()});
  document.querySelectorAll('[data-peer-edit]').forEach(el=>el.onclick=()=>{peerEdit=el.dataset.peerEdit;rerender();$('#peerFormPanel').scrollIntoView({behavior:'smooth',block:'start'});$('#peerName').focus()});
  document.querySelectorAll('[data-peer-remove]').forEach(el=>el.onclick=()=>{const list=getBook(),found=list.find(p=>p.id===el.dataset.peerRemove);if(!found)return;const idx=list.findIndex(p=>p.id===found.id);if(idx>=0)list.splice(idx,1);if(found.id.startsWith('seed-')){const key=industryKey();researchState.removedSeeds[key]=[...(researchState.removedSeeds[key]||[]),found.id]}if(peerEdit===found.id)peerEdit=null;if(researchState.peerFilter==='Other'&&!list.some(p=>p.market==='Other'))researchState.peerFilter='All';rSave();rerender();toast('Company removed from workbook')});
  if($('#restorePeers'))$('#restorePeers').onclick=()=>{researchState.removedSeeds[industryKey()]=[];researchState.peerFilter='All';getBook();rSave();rerender();toast('Catalogue profiles restored')};
  if($('#cancelPeerEdit'))$('#cancelPeerEdit').onclick=()=>{peerEdit=null;rerender()};
  $('#peerForm').onsubmit=e=>{e.preventDefault();let name=$('#peerName').value.trim();if(!name)return;let raw=$('#peerSource').value.trim();if(raw&&!safeUrl(raw)){toast('Use a valid http or https source URL');return}let list=getBook();if(!peerEdit&&list.length>=12){toast('Limit: 12 companies per industry workbook');return}let profile={id:peerEdit||'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,market:$('#peerMarket').value,offering:$('#peerOffering').value.trim(),buyer:$('#peerBuyer').value.trim(),position:$('#peerPosition').value.trim(),price:$('#peerPrice').value.trim(),source:raw,origin:'User-entered research'};let i=list.findIndex(p=>p.id===peerEdit);if(i>=0)list[i]=profile;else list.push(profile);researchState.peerFilter='All';peerEdit=null;rSave();rerender();toast('Company saved')};
  $('#peerCsv').onclick=()=>download('marketlens-competitor-benchmark.csv',[['Industry','Company','Market reference','Offering','Target customer','Positioning','Pricing','Source','Record type'],...currentPeers().map(p=>[researchLabel(),p.name,p.market,p.offering,p.buyer,p.position,p.price,p.source,p.origin])]);
 }
 if(page==='commercial'){
  document.querySelectorAll('[data-model]').forEach(el=>{const f=modelFields.find(x=>x[0]===el.dataset.model);el.oninput=()=>{if(el.value==='')return;const n=Number(el.value);if(!Number.isFinite(n))return;researchState.model[f[0]]=Math.max(f[3],Math.min(f[4],f[0]==='units'?Math.round(n):n));rSave();$('#commercialResult').innerHTML=commercialResults()};el.onchange=()=>{el.value=researchState.model[f[0]]}});
  $('#resetCommercial').onclick=()=>{researchState.model={...modelDefaults};rSave();rerender()};
 }
 if(page==='report'){
  for(const [id,key] of [['reportTitle','reportTitle'],['reportCompany','reportCompany']])$('#'+id).oninput=e=>{researchState[key]=e.target.value;rSave();$('#reportPreview').innerHTML=reportDocument()};
  $('#printReport').onclick=()=>window.print();
  $('#downloadReport').onclick=downloadReportHtml;
 }
}

