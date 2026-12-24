// 访问密码门：页面在输入正确密码前保持隐藏。
// 注意：这是纯前端校验，只能挡住普通访客，不能保护真正的机密内容。
(function () {
  var HASH = 'e821603618b530cedf220605d5ef735a0852b1c76f5115cdefd6ada9dad38af4';
  var KEY = 'pb-site-unlock';
  var root = document.documentElement;

  function unlocked() {
    try { return localStorage.getItem(KEY) === HASH; } catch (e) { return false; }
  }
  if (unlocked()) return;

  root.classList.add('pb-locked');
  var style = document.createElement('style');
  style.textContent =
    'html.pb-locked body{visibility:hidden;overflow:hidden}' +
    '.pb-gate{visibility:visible;position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;background:#0f2742;font-family:inherit}' +
    '.pb-gate form{width:100%;max-width:360px;background:#fff;border-radius:16px;padding:32px 24px;box-shadow:0 20px 60px rgba(0,0,0,.3);text-align:center}' +
    '.pb-gate img{width:140px;height:auto;margin:0 auto 16px;display:block}' +
    '.pb-gate h1{font-size:20px;margin:0 0 8px;color:#0f2742}' +
    '.pb-gate p{font-size:14px;margin:0 0 20px;color:#5b6b7c}' +
    '.pb-gate input{width:100%;box-sizing:border-box;font-size:16px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:10px;margin-bottom:12px}' +
    '.pb-gate input:focus{outline:2px solid #1f8de4;border-color:#1f8de4}' +
    '.pb-gate button{width:100%;font-size:16px;padding:12px;border:0;border-radius:10px;background:#1f8de4;color:#fff;cursor:pointer}' +
    '.pb-gate .pb-err{color:#d33;font-size:13px;min-height:18px;margin:0 0 8px}';
  (document.head || root).appendChild(style);

  async function sha256(text) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  function showGate() {
    var gate = document.createElement('div');
    gate.className = 'pb-gate';
    gate.innerHTML =
      '<form autocomplete="off">' +
      '<img src="assets/brand/wordmark.png" alt="PiBridge">' +
      '<h1>网站内测中</h1>' +
      '<p>请输入访问密码</p>' +
      '<input type="password" aria-label="访问密码" placeholder="访问密码" required>' +
      '<p class="pb-err" role="alert"></p>' +
      '<button type="submit">进入网站</button>' +
      '</form>';
    document.body.appendChild(gate);
    var form = gate.querySelector('form');
    var input = gate.querySelector('input');
    var err = gate.querySelector('.pb-err');
    input.focus();
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      if ((await sha256(input.value)) === HASH) {
        try { localStorage.setItem(KEY, HASH); } catch (e) {}
        gate.remove();
        root.classList.remove('pb-locked');
      } else {
        err.textContent = '密码不正确，请重试';
        input.select();
      }
    });
  }

  if (document.body) showGate();
  else document.addEventListener('DOMContentLoaded', showGate);
})();
