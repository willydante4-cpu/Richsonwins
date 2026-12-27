const $ = (id) => document.getElementById(id);
$('year').textContent = new Date().getFullYear();
$('menuToggle').addEventListener('click', () => $('mainNav').classList.toggle('open'));
document.querySelectorAll('#mainNav a').forEach(a => a.addEventListener('click', () => $('mainNav').classList.remove('open')));

$('scanButton').addEventListener('click', async () => {
  const button = $('scanButton');
  const market = $('marketSelect').value;
  const interval = $('timeframeSelect').value;
  button.disabled = true;
  button.innerHTML = 'Scanning… <span>◌</span>';
  $('scannerStatus').className = 'status-pill';
  $('scannerStatus').innerHTML = '<i></i> ANALYSING';
  $('scannerResults').innerHTML = '<div class="empty-state"><div class="radar">◎</div><h3>Reading market conditions…</h3><p>Requesting recent candles and preparing technical analysis.</p></div>';
  try {
    const response = await fetch('/.netlify/functions/scan', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ market, interval })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'The scanner could not complete this request.');
    renderResult(data);
    $('scannerStatus').className = 'status-pill ready';
    $('scannerStatus').innerHTML = '<i></i> SCAN COMPLETE';
  } catch (error) {
    $('scannerResults').innerHTML = `<div class="error-message"><strong>Scanner not ready</strong><br>${escapeHtml(error.message)}<br><br><span style="color:#8ca3bd">Check the deployment guide and confirm the server-side API keys are configured.</span></div>`;
    $('scannerStatus').innerHTML = '<i></i> SETUP REQUIRED';
  } finally {
    button.disabled = false;
    button.innerHTML = 'Scan market <span>↗</span>';
  }
});

function renderResult(d) {
  const bias = String(d.bias || 'WAIT').toUpperCase();
  const metrics = [
    ['LAST PRICE', d.lastPrice ?? '—'], ['RSI (14)', d.rsi ?? '—'], ['EMA 20 / 50', `${d.ema20 ?? '—'} / ${d.ema50 ?? '—'}`],
    ['SUPPORT AREA', d.support ?? '—'], ['RESISTANCE AREA', d.resistance ?? '—'], ['TIMEFRAME', d.interval ?? '—']
  ];
  const cards = metrics.map(([label,value]) => `<div class="result-metric"><small>${escapeHtml(label)}</small><strong>${escapeHtml(String(value))}</strong></div>`).join('');
  const bullets = Array.isArray(d.reasons) ? d.reasons.map(x => `<li>${escapeHtml(x)}</li>`).join('') : '';
  $('scannerResults').innerHTML = `<div class="result-bias">${escapeHtml(bias)} BIAS</div><div class="result-grid">${cards}</div><div class="analysis-copy"><h4>AI market explanation</h4><p>${escapeHtml(d.summary || 'No explanation was returned.')}</p><h4>What to watch</h4><ul>${bullets || '<li>Review price action and wait for confirmation.</li>'}</ul><h4>Risk note</h4><p>${escapeHtml(d.riskNote || 'This is not a trade instruction. Confirm independently and use appropriate risk management.')}</p></div><div class="disclaimer">AI-assisted technical commentary can be wrong or delayed. It is not a guaranteed signal or financial advice.</div>`;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}
