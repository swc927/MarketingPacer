// Marketing Pacer by SWC
// No external services used, everything runs locally

// Utility
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));

// Tabs
$$('.tabs').forEach(tabs => {
  tabs.addEventListener('click', e => {
    if(!e.target.matches('.tab')) return;
    const wrap = tabs.parentElement;
    tabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    e.target.classList.add('active');
    const id = e.target.dataset.tab;
    wrap.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    wrap.querySelector('#tab-'+id).classList.add('active');
  });
});

// Save Load simple state
$('#saveState').addEventListener('click', () => {
  const state = {
    brief: $('#brief').value,
    platform: $('#platform').value,
    tone: $('#tone').value,
    emojiLevel: $('#emojiLevel').value,
    keywords: $('#keywords').value,
    cta: $('#cta').value,
    tz: $('#tz').value
  };
  localStorage.setItem('marketingPacer', JSON.stringify(state));
  toast('Saved');
});
$('#loadState').addEventListener('click', () => {
  const raw = localStorage.getItem('marketingPacer');
  if(!raw) return toast('No save found');
  const s = JSON.parse(raw);
  Object.entries(s).forEach(([k,v]) => {
    const el = document.getElementById(k);
    if(el) el.value = v;
  });
  toast('Loaded');
});

// Variants generator
$('#generate').addEventListener('click', () => {
  const brief = $('#brief').value.trim();
  if(!brief) return toast('Add a brief first');
  const data = {
    platform: $('#platform').value,
    tone: $('#tone').value,
    emojiLevel: +$('#emojiLevel').value,
    keywords: csv($('#keywords').value),
    cta: $('#cta').value,
    tz: $('#tz').value
  };
  const variants = makeVariants(brief, data);
  renderVariants(variants, data.platform);
});

function csv(s){ return s.split(',').map(x => x.trim()).filter(Boolean); }

function makeVariants(brief, opts){
  const toneMap = {
    friendly: ['Let us talk', 'Here is the scoop', 'Heads up'],
    bold: ['Game on', 'Big news', 'Zero fluff'],
    playful: ['Plot twist', 'Little secret', 'Spill the tea'],
    professional: ['In short', 'Key update', 'For your plan'],
    urgent: ['Act now', 'Do not miss', 'Final call']
  };
  const emojiPool = ['✨','🔥','💡','✅','🎯','📣','🛒','⏰','⭐','📌'];
  const em = n => Array.from({length:n}, () => pick(emojiPool)).join(' ');

  const hooks = [
    `What if ${hookNoun(brief)} got easier`,
    `Three reasons ${hookNoun(brief)} wins today`,
    `Stop guessing and start measuring`,
    `Proof that ${hookNoun(brief)} works`
  ];

  const tags = buildTags(opts.keywords);
  const cta = opts.cta;

  const base = [
    `${pick(toneMap[opts.tone])} ${em(opts.emojiLevel)} ${hooks[0]}.`,
    `${pick(toneMap[opts.tone])} ${em(opts.emojiLevel)} ${hooks[1]}.`,
    `${pick(toneMap[opts.tone])} ${em(opts.emojiLevel)} ${hooks[2]}.`
  ];

  return base.map((h, i) => {
    const body = `${brief}. ${valueProp(brief)} ${cta}.`;
    const tagStr = tags.slice(0, 8 + i).map(t => '#'+t).join(' ');
    return `${h} ${body} ${tagStr}`.trim();
  });
}

function valueProp(brief){
  const verbs = ['boosts reach','saves hours each week','turns browsers into buyers','cuts acquisition costs','improves click throughs'];
  return `It ${pick(verbs)} using a clear test plan based on your audience.`;
}
function hookNoun(s){
  const words = s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const pickWord = words.find(w => w.length > 5) || words[0] || 'your workflow';
  return pickWord;
}
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }

function buildTags(keywords){
  const safe = keywords.map(k => k.toLowerCase().replace(/\s+/g,''));
  const extras = ['marketing','digitalmarketing','content','copywriting','growth','brand','creative','socialmedia','campaign'];
  return Array.from(new Set([...safe, ...extras]));
}

function renderVariants(list, platform){
  const el = $('#variants');
  el.innerHTML = '';
  list.forEach((txt, idx) => {
    const div = document.createElement('div');
    div.className = 'variant';
    div.innerHTML = `
      <div class="top">
        <span class="badge">Variant ${idx+1}</span>
        <div class="actions">
          <button class="copy">Copy</button>
          <span class="count">${countChars(txt, platform)}</span>
        </div>
      </div>
      <div class="content" contenteditable="true">${escapeHtml(txt)}</div>
    `;
    div.querySelector('.copy').addEventListener('click', () => {
      navigator.clipboard.writeText(div.querySelector('.content').innerText);
      toast('Copied');
    });
    el.appendChild(div);
  });
}

function countChars(text, platform){
  const len = text.length;
  const limits = { x:280, instagram:2200, linkedin:3000, facebook:63206, tiktok:2200 };
  const limit = limits[platform] || 3000;
  const pct = Math.min(100, Math.round(len/limit*100));
  return `${len} of ${limit} ${pct}%`;
}

function escapeHtml(s){
  const div = document.createElement('div');
  div.innerText = s;
  return div.innerHTML;
}

// Length checker live meter
$('#limitInput').addEventListener('input', () => refreshMeters());
function refreshMeters(){
  const txt = $('#limitInput').value;
  meter('limit-x', txt.length, 280);
  meter('limit-ig', txt.length, 2200);
  meter('limit-li', txt.length, 3000);
  meter('limit-fb', txt.length, 63206);
}
function meter(id, val, max){
  const el = $('#'+id);
  el.style.setProperty('--v', Math.min(100, Math.round(val/max*100)) + '%');
  el.querySelector(':scope::after'); // ensure style apply
  el.style.position = 'relative';
  // update width with inline style on a child pseudo substitute
  el.innerHTML = '<div style="height:100%;width:'+Math.min(100, Math.round(val/max*100))+'%;background:linear-gradient(90deg,#6bdcff,#d980ff);box-shadow:0 0 28px rgba(107,220,255,0.45), 0 0 8px rgba(217,128,255,0.35)"></div>';
}
refreshMeters();

// Hook generator
$('#genHooks').addEventListener('click', () => {
  const topic = $('#hookTopic').value.trim() || 'your customer journey';
  const patterns = [
    `You are losing conversions on ${topic}. Here is how to fix it`,
    `${topic} checklist that actually moves the needle`,
    `Stop doing this common ${topic} mistake`,
    `The smallest change that upgrades ${topic}`,
    `A simple framework for ${topic} clarity`
  ];
  const list = $('#hookList');
  list.innerHTML='';
  patterns.forEach(p => {
    const li = document.createElement('li');
    li.textContent = p;
    list.appendChild(li);
  });
});

// Hashtag mixer
$('#mixTags').addEventListener('click', () => {
  const keys = csv($('#tagKeywords').value);
  const regs = csv($('#tagRegions').value);
  const base = buildTags(keys);
  const regionised = regs.flatMap(r => base.map(b => `${b}${r.replace(/\s+/g,'')}`));
  const all = Array.from(new Set([...base, ...regionised]));
  $('#tagsOut').value = all.map(t => '#'+t).join(' ');
});

// Alt text draft
$('#genAlt').addEventListener('click', () => {
  const sub = $('#altSubject').value.trim() || 'product photo';
  const ctx = $('#altContext').value;
  const guidance = {
    promo: `Clear message text is centred with product name and seasonal offer. Background gradient. No small print.`,
    product: `Single item shot on neutral background with soft shadow. Branding not visible.`,
    event: `Two people in frame smiling during activity. Indoor lighting.`,
    infographic: `Chart with simple labels and high contrast colours.`
  }[ctx];
  $('#altOut').value = `${sub}, ${guidance}. Alt text kept under 150 characters.`;
});

// A B score
$('#scoreAB').addEventListener('click', () => {
  const a = $('#aText').value.trim();
  const b = $('#bText').value.trim();
  if(!a || !b) return toast('Add both variants');
  const score = s => {
    let sc = 0;
    if(/^\W*[A-Z]/.test(s)) sc+=1; // starts with capitalish
    if(s.includes('you')) sc+=2;
    if(/[0-9]+%|\d+/.test(s)) sc+=1;
    const len = s.length;
    if(len>60 && len<220) sc+=2;
    if(/[!?]$/.test(s)) sc+=1;
    sc -= (s.match(/very|really|just/gi)||[]).length; // filler penalty
    return sc;
  };
  const sa = score(a), sb = score(b);
  const winner = sa==sb ? 'Tie' : (sa>sb ? 'Variant A leads' : 'Variant B leads');
  $('#abResult').innerHTML = `<div class="variant">
    <div class="top"><span class="badge">${winner}</span><span class="count">A ${sa} B ${sb}</span></div>
    <div class="content">Tip Aim for one clear benefit, a verb as CTA, and avoid filler words.</div>
  </div>`;
});

// Calendar CSV and ICS
$('#makeCalendar').addEventListener('click', () => {
  const start = $('#startDate').value;
  if(!start) return toast('Pick a start date');
  const freq = Math.max(1, +$('#freqDays').value||3);
  const n = Math.max(1, +$('#numPosts').value||10);
  if (!Number.isInteger(n) || n > 1000 || !Number.isInteger(freq) || freq > 365) return toast("Use up to 1000 posts and 365 days between posts");
  const hour = Math.min(23, Math.max(0, Number($('#postHour').value || 10)));
  const rows = [];
  const now = new Date(start + 'T00:00:00');
  for(let i=0;i<n;i++){
    const d = new Date(now);
    d.setDate(now.getDate() + i*freq);
    d.setHours(hour, 0, 0, 0);
    rows.push({index:i+1, date:d.toISOString(), title:`Content slot ${i+1}`, notes:''});
  }
  // CSV
  const csvStr = 'Index,ISO Date,Title,Notes\n' + rows.map(r => `${r.index},${r.date},${r.title},${r.notes}`).join('\n');
  downloadFile('content-calendar.csv', csvStr, 'text/csv');

  // ICS
  const ics = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Marketing Pacer by SWC//EN'
  ];
  rows.forEach(r => {
    const dt = r.date.replace(/[-:]/g,'').split('.')[0] + 'Z';
    const dtEnd = dt; // all-day style, or same time block
    ics.push('BEGIN:VEVENT');
    ics.push('UID:'+cryptoRandom());
    ics.push('DTSTAMP:'+dt);
    ics.push('DTSTART:'+dt);
    ics.push('DTEND:'+dtEnd);
    ics.push('SUMMARY:'+escapeICS(r.title));
    ics.push('DESCRIPTION:'+escapeICS('Prepare and publish content'));
    ics.push('END:VEVENT');
  });
  ics.push('END:VCALENDAR');
  downloadFile('content-calendar.ics', ics.join('\r\n'), 'text/calendar');

  // Preview table
  const table = ['<table><thead><tr><th>#</th><th>Date time UTC</th><th>Title</th></tr></thead><tbody>'];
  rows.forEach(r => table.push(`<tr><td>${r.index}</td><td>${r.date}</td><td>${r.title}</td></tr>`));
  table.push('</tbody></table>');
  $('#calendarPreview').innerHTML = table.join('');
});

function cryptoRandom(){
  const arr = new Uint8Array(8);
  crypto.getRandomValues(arr);
  return Array.from(arr).map(b => b.toString(16).padStart(2,'0')).join('');
}
function escapeICS(s){ return s.replace(/[,;\\]/g, m => '\\'+m); }
function downloadFile(name, data, type){
  const blob = new Blob([data], {type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Image compressor
const fileInput = $('#imgInput');
const canvas = $('#previewCanvas');
const dl = $('#downloadImage');
const ctx = canvas.getContext('2d');

fileInput.addEventListener('change', async () => {
  const file = fileInput.files[0];
  if(!file) return;
  const targetW = +$('#targetWidth').value || 1080;
  const q = Math.min(1, Math.max(0.1, +$('#quality').value || 0.85));
  const img = new Image();
  img.onload = () => {
    const scale = targetW / img.width;
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    canvas.width = w; canvas.height = h;
    // draw twice for a tiny bit smoother resize
    ctx.drawImage(img, 0, 0, w, h);
    const webp = canvas.toDataURL('image/webp', q);
    dl.href = webp; dl.classList.remove('hidden');
  };
  img.src = URL.createObjectURL(file);
});

// Copy length checker after paste
$('#limitInput').addEventListener('paste', () => setTimeout(refreshMeters, 0));

// Export CSV from variants
$('#exportZip').addEventListener('click', () => {
  const items = Array.from(document.querySelectorAll('.variant .content')).map((el,i) => ({
    index: i+1,
    text: el.innerText.replace(/\n+/g,' ').trim()
  }));
  if(items.length === 0) return toast('Generate variants first');
  const csv = 'Index,Text\n' + items.map(r => `${r.index},"${r.text.replace(/"/g,'""')}"`).join('\n');
  downloadFile('variants.csv', csv, 'text/csv');
});

// Toast
function toast(msg){
  const t = document.createElement('div');
  t.textContent = msg;
  t.style.position='fixed'; t.style.right='12px'; t.style.bottom='12px';
  t.style.padding='10px 14px'; t.style.background='linear-gradient(90deg,#6bdcff,#d980ff)';
  t.style.color='#02131f'; t.style.borderRadius='999px'; t.style.fontWeight='700';
  t.style.boxShadow='0 10px 30px rgba(0,0,0,0.35)';
  document.body.appendChild(t);
  setTimeout(()=> t.remove(), 1400);
}
