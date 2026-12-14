// Rutetabellen fra Studentersamfundet til Sluppen. Planlagte tider fra Entur, ikke sanntid. Tidene ligger i kartdata.js (hentes med kart/hent-buss.py).
import { times } from './kartdata.js';

const sheet = document.getElementById('timetable'), body = sheet.querySelector('tbody');
const hours = [...new Set(Object.values(times).flatMap(Object.keys))].sort();
body.innerHTML = hours.map(h => {
  const all = Object.entries(times).flatMap(([line, t]) => (t[h] ?? []).map(min => ({ line, min }))).sort((a, b) => a.min - b.min || a.line - b.line);
  return `<tr><th scope="row">${h}</th><td>${all.map(({ line, min }) => `<span class="l${line}"><i>Line ${line}, ${h}:</i>${min}</span>`).join(' ')}</td></tr>`;
}).join('');
document.getElementById('times').onclick = () => sheet.showModal();
sheet.onclick = e => { if (e.target == sheet) sheet.close(); }; // trykk utenfor lukker
