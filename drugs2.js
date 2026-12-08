// drugs2.js — أدوية إضافية (أطفال + حمل + عامة). يُحمَّل بعد drugs.js
// بيانات تجريبية: راجع الأسماء والتراكيز والأسعار قبل الاعتماد
(function () {
  // نكتشف اسم حقل التركيز في أدويتك الأصلية (مثلاً '500 mg') ونستعمله لكل الأدوية الجديدة
  const ref = drugs.find(d => d.id === 'para') || drugs[0] || {};
  let SK = 'str';
  for (const k in ref) if (k !== 'name' && typeof ref[k] === 'string' && /^\d+(\.\d+)?\s*(mg|mcg|g|ml|%|iu)/i.test(ref[k].trim())) { SK = k; break; }
  window.STR_KEY = SK;
  const add = [
    {id:'parasyr',  name:'Paracetamol',    str:'120 mg/5 ml', form:'شراب',  use:'خافض حرارة ومسكن للأطفال', price:900,  cost:650,  stock:12, color:'#38bdf8'},
    {id:'paradrop', name:'Paracetamol',    str:'100 mg/ml',   form:'نقط',   use:'خافض حرارة للرضع',          price:800,  cost:560,  stock:10, color:'#0ea5e9'},
    {id:'ibusyr',   name:'Ibuprofen',      str:'100 mg/5 ml', form:'شراب',  use:'خافض حرارة ومضاد التهاب للأطفال', price:1100, cost:800, stock:10, color:'#f97316'},
    {id:'amoxsyr',  name:'Amoxicillin',    str:'250 mg/5 ml', form:'معلق',  use:'مضاد حيوي للأطفال',         price:1400, cost:1000, stock:10, color:'#ef4444', rx:1},
    {id:'augsyr',   name:'Amoxicillin/Clavulanate', str:'228 mg/5 ml', form:'معلق', use:'مضاد حيوي واسع للأطفال', price:2600, cost:2000, stock:8, color:'#b91c1c', rx:1},
    {id:'augtab',   name:'Amoxicillin/Clavulanate', str:'625 mg', form:'أقراص', use:'مضاد حيوي واسع', price:2800, cost:2200, stock:8, color:'#9f1239', rx:1},
    {id:'cetsyr',   name:'Cetirizine',     str:'5 mg/5 ml',   form:'شراب',  use:'مضاد هيستامين للأطفال',     price:800,  cost:560,  stock:10, color:'#22c55e'},
    {id:'lora',     name:'Loratadine',     str:'10 mg',       form:'أقراص', use:'مضاد هيستامين قليل النعاس', price:700,  cost:500,  stock:15, color:'#16a34a'},
    {id:'chlor',    name:'Chlorpheniramine', str:'4 mg',      form:'أقراص', use:'مضاد هيستامين مسبب للنعاس', price:300,  cost:200,  stock:15, color:'#65a30d'},
    {id:'zincd',    name:'Zinc',           str:'20 mg',       form:'أقراص ذائبة', use:'مكمل في إسهال الأطفال', price:600, cost:400, stock:20, color:'#0284c7'},
    {id:'antacid',  name:'Al/Mg Hydroxide',str:'susp.',       form:'شراب',  use:'مضاد حموضة',                price:900,  cost:650,  stock:15, color:'#14b8a6'},
    {id:'simet',    name:'Simethicone',    str:'40 mg/ml',    form:'نقط',   use:'مغص وغازات الرضع',          price:1200, cost:850,  stock:8,  color:'#a855f7'},
    {id:'salnose',  name:'Saline nose drops', str:'0.9%',     form:'نقط أنف', use:'غسول أنف للرضع والأطفال', price:700,  cost:480,  stock:12, color:'#06b6d4'},
    {id:'nystd',    name:'Nystatin',       str:'100,000 IU/ml', form:'معلق فموي', use:'فطريات الفم عند الرضع', price:1300, cost:950, stock:6, color:'#d946ef'},
    {id:'albz',     name:'Albendazole',    str:'400 mg',      form:'أقراص', use:'طارد ديدان',                price:900,  cost:650,  stock:10, color:'#78716c'},
    {id:'folic',    name:'Folic acid',     str:'5 mg',        form:'أقراص', use:'حمض الفوليك (حمل)',         price:400,  cost:260,  stock:25, color:'#f59e0b'},
    {id:'iron',     name:'Iron + Folic acid', str:'tab',      form:'أقراص', use:'حديد وفوليك (حمل وأنيميا)', price:700,  cost:480,  stock:20, color:'#b45309'},
    {id:'calc',     name:'Calcium',        str:'500 mg',      form:'أقراص', use:'كالسيوم (حمل)',             price:900,  cost:650,  stock:15, color:'#e2e8f0'},
    {id:'vitd',     name:'Vitamin D3',     str:'drops',       form:'نقط',   use:'فيتامين د للرضع',           price:1100, cost:800,  stock:10, color:'#facc15'},
    {id:'mvsyr',    name:'Multivitamin',   str:'syrup',       form:'شراب',  use:'فيتامينات للأطفال',         price:1000, cost:700,  stock:10, color:'#fb7185'}
  ];
  add.forEach(n => { n[SK] = n.str; if (!drugs.some(d => d.id === n.id)) drugs.push(n); });
})();
