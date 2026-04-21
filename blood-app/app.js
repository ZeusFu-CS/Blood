(() => {
  const form = document.getElementById('bpForm');
  const systolic = document.getElementById('systolic');
  const diastolic = document.getElementById('diastolic');
  const pulse = document.getElementById('pulse');
  const medication = document.getElementById('medication');
  const notes = document.getElementById('notes');
  const recordsList = document.getElementById('recordsList');
  const clearAllBtn = document.getElementById('clearAll');

  // Theme handling: save preference to localStorage and apply on load
  const THEME_KEY = 'theme_preference';
  (function(){
    const btn = document.getElementById('themeToggle');
    function applyTheme(t){
      if(t === 'dark') document.documentElement.setAttribute('data-theme','dark');
      else document.documentElement.removeAttribute('data-theme');
      if(btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
    }
    function getSaved(){ return localStorage.getItem(THEME_KEY); }
    function detect(){
      const saved = getSaved();
      if(saved) return saved;
      return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    const current = detect();
    applyTheme(current);
    if(btn){
      btn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
      });
    }
    if(!getSaved() && window.matchMedia){
      try{ window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => { applyTheme(e.matches ? 'dark' : 'light'); }); }catch(e){}
    }
  })();

  const STORAGE_KEY = 'bpRecords_v1';

  function loadRecords(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw? JSON.parse(raw): [];
    }catch(e){return []}
  }

  function saveRecords(arr){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  }

  function medLabel(val){
    if(val==='none') return '無';
    if(val==='medicated') return '已服藥';
    if(val==='not_medicated') return '未服藥';
    return val;
  }

  function render(){
    const records = loadRecords();
    recordsList.innerHTML = '';
    if(records.length===0){
      recordsList.innerHTML = '<li class="record"><div class="left"><div class="meta">尚無紀錄</div></div></li>';
      return;
    }

    records.slice().reverse().forEach(r => {
      const li = document.createElement('li');
      li.className = 'record';
      li.dataset.id = r.id;

      const left = document.createElement('div');
      left.className = 'left';

      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = `${r.timestamp} · ${medLabel(r.medication)}`;

      const values = document.createElement('div');
      values.className = 'values';
      values.textContent = `血壓 ${r.systolic}/${r.diastolic} mmHg  · 脈搏 ${r.pulse} bpm`;

      left.appendChild(meta);
      left.appendChild(values);

      if(r.notes){
        const note = document.createElement('div');
        note.className = 'notes';
        note.textContent = r.notes;
        left.appendChild(note);
      }

      const del = document.createElement('button');
      del.className = 'deleteBtn';
      del.textContent = '刪除';
      del.addEventListener('click', () => {
        deleteRecord(r.id);
      });

      li.appendChild(left);
      li.appendChild(del);
      recordsList.appendChild(li);
    });
  }

  function addRecord(obj){
    const records = loadRecords();
    records.push(obj);
    saveRecords(records);
    render();
  }

  function deleteRecord(id){
    let records = loadRecords();
    records = records.filter(r => r.id !== id);
    saveRecords(records);
    render();
  }

  form.addEventListener('submit', e => {
    e.preventDefault();

    const s = parseInt(systolic.value,10);
    const d = parseInt(diastolic.value,10);
    const p = parseInt(pulse.value,10);
    const med = medication.value;
    const note = notes.value.trim();

    if(Number.isNaN(s) || Number.isNaN(d) || Number.isNaN(p)){
      alert('請輸入數值。');
      return;
    }

    const rec = {
      id: String(Date.now()),
      timestamp: new Date().toLocaleString(),
      systolic: s,
      diastolic: d,
      pulse: p,
      medication: med,
      notes: note
    };

    addRecord(rec);

    form.reset();
  });

  clearAllBtn.addEventListener('click', () => {
    if(confirm('確定要清除所有紀錄嗎？')){
      localStorage.removeItem(STORAGE_KEY);
      render();
    }
  });

  // 初始渲染
  render();

})();
