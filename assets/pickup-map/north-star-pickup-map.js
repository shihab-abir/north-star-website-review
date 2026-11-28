/*!
 * North Star Driving Academy — interactive 15-mile pick-up map.
 * Usage:  <script src="north-star-pickup-map.js" defer></script>
 *         <north-star-pickup-map book-url="/book" phone="(469) 822-3401"></north-star-pickup-map>
 * No dependencies. Map data (map-data.js) loads from the same folder when the map scrolls into view.
 * Map data © OpenStreetMap contributors (ODbL).
 * Website copy: layout edited to the owner's mock (map left, panel right, no panel heading, search pill,
 * layers as a pop-up on the map). The original is in Service Area Map/web.
 */
(() => {
  'use strict';
  const SELF = document.currentScript && document.currentScript.src;
  const NS = 'http://www.w3.org/2000/svg';
  const C = 1200, S = 62, R = 15 * S, SIZE_UNITS = 2400, KMAX = 7;
  const MARK = '<path d="M108.1 97L98.4 127.8l27 20.2zM49.2 91.3l13.3 32.1-31.9 23.9zM35.3 57l-6.6 19.8L0 56.5zM111 87.7l9.7-30.7 34.3-.5zM77.5 0l17.7 57.3-14.6 46.9-20.2-48.9z" fill="#1E1E1E"/><path d="M35.3 57l-6.6 19.8L0 56.5z" fill="#FE6E02"/>';

  let dataPromise;
  const loadData = url => dataPromise || (dataPromise = window.NS_PICKUP_DATA ? Promise.resolve(window.NS_PICKUP_DATA) : new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = url; s.onload = () => (window.NS_PICKUP_DATA ? ok(window.NS_PICKUP_DATA) : no(new Error('map data missing'))); s.onerror = () => no(new Error('map data failed to load'));
    document.head.appendChild(s);
  }));

  const CSS = `
:host{display:block;--o:var(--nsm-orange,#FE6E02);--ink:var(--nsm-ink,#1E1E1E);--cream:var(--nsm-cream,#FFFAF2);--line:#EDEDED;--mut:#696969;
 --fd:var(--nsm-font-display,var(--font-display,Montserrat,Poppins,'Segoe UI',system-ui,sans-serif));
 --fb:var(--nsm-font-body,var(--font-body,Cabin,'Segoe UI',system-ui,sans-serif));color:var(--ink);font-family:var(--fb)}
*{box-sizing:border-box}
button,input{font:inherit;color:inherit}
.nsm{background:var(--cream);border:2px solid var(--line);border-radius:24px;overflow:hidden;display:grid;grid-template-areas:"top" "stage" "bottom";grid-template-columns:minmax(0,1fr)}
.nsm[data-layout=wide]{grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);grid-template-rows:auto 1fr;grid-template-areas:"stage top" "stage bottom"}
.top{grid-area:top;padding:24px 24px 8px}.bottom{grid-area:bottom;padding:8px 24px 24px;display:flex;flex-direction:column;gap:18px}
.pill{display:inline-block;background:var(--o);color:var(--ink);font:italic 800 12px/1 var(--fd);letter-spacing:.14em;padding:9px 14px;border-radius:99px}
h2{font:italic 800 clamp(26px,4.2vw,36px)/1.1 var(--fd);margin:14px 0 8px;letter-spacing:0}
.lead{margin:0 0 16px;font-size:17px;line-height:1.5;color:#444}
.find{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:14px}
.find .btn{border-radius:99px}
.search{position:relative;flex:1 1 220px}
.search form{position:relative}
.search input{width:100%;min-width:0;height:48px;border:2px solid var(--mut);border-radius:99px;padding:0 52px 0 18px;background:#fff;font-size:16px}
.sbtn{position:absolute;right:2px;top:2px;width:44px;height:44px;border:0;border-radius:99px;background:none;cursor:pointer;display:grid;place-items:center}
.sbtn svg{width:22px;height:22px;stroke:var(--nsm-orange-text,#B24A01);stroke-width:2.6;fill:none;stroke-linecap:round}
.search input:focus{outline:none;border-color:var(--o);box-shadow:0 0 0 2px var(--o)}
.btn{min-height:48px;border:0;border-radius:14px;padding:0 18px;font:italic 800 16px/1 var(--fd);cursor:pointer;background:var(--ink);color:var(--cream);display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none}
.btn.out{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}
.btn:focus-visible,.sbtn:focus-visible,.lyrb:focus-visible,.chip:focus-visible,.ctl button:focus-visible,.x:focus-visible,.list button:focus-visible,.stage:focus-visible{outline:3px solid var(--o);outline-offset:2px}
.sugg{position:absolute;left:0;right:0;top:56px;z-index:20;margin:0;padding:6px;list-style:none;background:#fff;border:2px solid var(--line);border-radius:16px;max-height:280px;overflow:auto}
.sugg[hidden]{display:none}
.sugg li{padding:11px 12px;border-radius:10px;cursor:pointer;display:flex;gap:10px;align-items:baseline;font-size:16px}
.sugg li small{color:var(--mut);font-size:13px}
.sugg li[aria-selected=true],.sugg li:hover{background:var(--line)}
.msg{margin:10px 0 0;font-size:15px;color:var(--mut);min-height:1.4em}
.tiny{font-size:13px;color:var(--mut);margin:6px 0 0}
h3{font:italic 800 13px/1 var(--fd);letter-spacing:.12em;text-transform:uppercase;margin:0 0 10px;color:var(--ink)}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{min-height:40px;padding:0 14px;border:0;border-radius:99px;background:var(--line);color:var(--ink);font:italic 800 14px/1 var(--fd);cursor:pointer}
.chip[aria-pressed=true]{background:var(--ink);color:var(--cream)}
.layers{display:flex;flex-direction:column;gap:6px}
.layers label{display:flex;align-items:center;gap:10px;min-height:36px;cursor:pointer;font-size:16px}
.layers input{width:20px;height:20px;accent-color:var(--o)}
.layers svg{width:22px;height:22px;flex:none}
.lyr{left:12px;bottom:34px}
.lyrb{display:grid;gap:6px;justify-items:center;width:44px;padding:8px 0;border:0;border-radius:14px;background:var(--cream);cursor:pointer}
.lyrb svg{width:20px;height:20px}
.lyrp{position:absolute;left:0;bottom:calc(100% + 8px);width:250px;padding:14px 16px 10px;background:var(--cream);border-radius:16px;box-shadow:0 2px 14px rgba(0,0,0,.3)}
.lyrp[hidden]{display:none}
details summary{cursor:pointer;font:italic 800 14px/1 var(--fd);min-height:40px;display:flex;align-items:center}
.list{display:flex;flex-wrap:wrap;gap:6px 6px;margin:4px 0 12px}
.list h4{flex-basis:100%;margin:8px 0 2px;font-size:13px;color:var(--mut);font-weight:700}
.list button{border:0;background:none;padding:6px 8px;border-radius:8px;cursor:pointer;font-size:15px;text-decoration:underline;text-decoration-color:#B4B4B4;text-underline-offset:3px}
.list button:hover{background:var(--line)}
.stage{grid-area:stage;position:relative;background:#4a4948;overflow:hidden;aspect-ratio:1/1;max-height:88vh;min-height:360px;width:100%;user-select:none;-webkit-user-select:none;touch-action:pan-x pan-y;cursor:grab;-webkit-tap-highlight-color:transparent}
.stage.zoomed{touch-action:none}.stage.drag{cursor:grabbing}
.nsm[data-layout=narrow] .stage{aspect-ratio:1/1.18}
.nsm[data-layout=wide] .stage{aspect-ratio:auto;height:clamp(520px,72vh,680px);align-self:start;position:sticky;top:0;max-height:none}
.base{position:absolute;left:0;top:0;transform-origin:0 0;--rs:1}
.base svg{display:block}
.base .ter{stroke:#D2D2D2;stroke-width:calc(1.5px*var(--rs));opacity:.75}
.base .sec-c{stroke:#fff;stroke-width:calc(5.4px*var(--rs))}.base .sec{stroke:#C8C8C8;stroke-width:calc(2.4px*var(--rs))}
.base .pri-c{stroke:#fff;stroke-width:calc(7px*var(--rs))}.base .pri{stroke:#9A9A9A;stroke-width:calc(3.6px*var(--rs))}
.base .mwl-c{stroke:#fff;stroke-width:calc(6px*var(--rs))}.base .mwl{stroke:#696969;stroke-width:calc(2.8px*var(--rs))}
.base .mw-c{stroke:#fff;stroke-width:calc(9px*var(--rs))}.base .mw{stroke:#444;stroke-width:calc(5.2px*var(--rs))}
.base .riv{stroke:#BBC9EA;stroke-width:calc(5px*var(--rs))}.base .rwy{stroke:#D2D2D2;stroke-width:calc(7px*var(--rs))}
.base .r5{stroke:var(--ink);stroke-opacity:.45;stroke-width:calc(3px*var(--rs));stroke-dasharray:4 14;stroke-linecap:round}
.base .halo15{stroke:var(--o);stroke-opacity:.28;stroke-width:calc(44px*var(--rs))}
.base .r15{stroke:var(--o);stroke-width:calc(12px*var(--rs));stroke-dasharray:1;stroke-dashoffset:0;transform-box:fill-box;transform-origin:center;transform:rotate(-90deg);animation:draw 1.6s cubic-bezier(.4,0,.2,1) .15s both}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.base path,.base circle{fill:none;stroke-linecap:round;stroke-linejoin:round}
.base .fill{fill:var(--f);stroke:none}.base .mask{fill:#1E1E1E;fill-opacity:.8;stroke:none}
.over{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}
.it{pointer-events:all;cursor:pointer}
.lbl{font:italic 800 calc(17px*var(--c))/1 var(--fd);fill:var(--ink);stroke:var(--cream);stroke-width:calc(5px*var(--c));paint-order:stroke;stroke-linejoin:round;pointer-events:all}
.tier-hero .lbl{font-size:calc(24px*var(--c))}.tier-served .lbl{font-size:calc(17px*var(--c))}
.tier-area .lbl{font-size:calc(14px*var(--c))}
.tier-minor .lbl{font-size:calc(12px*var(--c));font-weight:600;fill:#444}
.tier-out .lbl{font-size:calc(15px*var(--c));fill:#D2D2D2;stroke:var(--ink);stroke-opacity:.7}
.t-school .lbl{font:700 calc(12.5px*var(--c))/1 var(--fb)}
.t-landmark .lbl{font:italic 700 calc(13px*var(--c))/1 var(--fd)}
.t-water{pointer-events:none}.t-water .lbl{font:italic 600 calc(13px*var(--c))/1 var(--fd);fill:#3F5190;letter-spacing:.12em;stroke:none;pointer-events:none}
.t-water.out .lbl{fill:#9FB0E6}
.mk{transition:transform .15s}.it:hover .mk,.it.sel .mk{transform:scale(calc(var(--c)*1.35))}
.mk{transform:scale(var(--c))}
.dot-halo{fill:var(--cream)}.dot{fill:var(--ink);stroke:var(--o);stroke-width:3}.lm-dot{fill:var(--ink);stroke:var(--cream);stroke-width:2.5}.lm-star{fill:var(--o)}
.dim .it:not(.hit),.dim .shield{opacity:.18}
.sel .lbl,.it.sel .lbl{stroke-width:calc(7px*var(--c))}
.shield rect{fill:var(--ink);stroke:var(--cream);stroke-width:2}.shield text{font:italic 800 calc(11px*var(--c))/1 var(--fd);fill:var(--cream);text-anchor:middle}
.pin .p{fill:var(--o);stroke:var(--ink);stroke-width:3}.pin circle.c{fill:var(--ink)}
.link{stroke:var(--ink);stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}
.linkl{font:italic 800 14px var(--fd);fill:var(--ink);stroke:var(--cream);stroke-width:5;paint-order:stroke;text-anchor:middle}
.badge{pointer-events:all;cursor:pointer}.badge .disc{fill:var(--cream);stroke:var(--line);stroke-width:2}
.pulse{fill:none;stroke:var(--o);stroke-width:3;transform-box:fill-box;transform-origin:center;animation:pulse 2.8s ease-out infinite}.pulse.b{animation-delay:1.4s}
@keyframes pulse{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.9);opacity:0}}
.ui{position:absolute;z-index:5}
.ctl{right:12px;top:12px;display:flex;flex-direction:column;gap:8px}
.ctl button{width:48px;height:48px;border:0;border-radius:14px;background:var(--cream);cursor:pointer;display:grid;place-items:center}
.ctl button:hover{background:#fff}.ctl button:disabled{opacity:.4;cursor:default}
.ctl svg{width:22px;height:22px;stroke:var(--ink);stroke-width:2.6;fill:none;stroke-linecap:round;stroke-linejoin:round}
.compass{left:12px;top:12px;width:40px;padding:6px 0 4px;border-radius:12px;background:rgba(30,30,30,.85);text-align:center;color:var(--cream);font:italic 800 14px/1 var(--fd);pointer-events:none}
.compass svg{display:block;width:20px;height:30px;margin:3px auto 0}
.scale{right:12px;bottom:34px;background:rgba(30,30,30,.85);padding:7px 10px 8px;border-radius:10px;color:var(--cream);font:700 13px/1 var(--fb);text-align:right;pointer-events:none}
.scale i{display:block;height:7px;margin-top:5px;margin-left:auto;background:var(--cream);border-radius:4px;transition:width .15s}
.attr{right:8px;bottom:8px;font-size:11px;color:var(--ink);background:rgba(255,250,242,.85);padding:2px 6px;border-radius:6px;pointer-events:none}.attr a{color:inherit;pointer-events:all}
.hint{left:50%;top:14px;transform:translateX(-50%);background:var(--cream);color:var(--ink);padding:10px 16px;border-radius:99px;font:700 14px/1.2 var(--fb);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .3s;max-width:calc(100% - 140px);overflow:hidden;text-overflow:ellipsis}
.hint.on{opacity:1}
.card{left:12px;bottom:12px;width:min(400px,calc(100% - 24px));background:var(--cream);border-radius:24px;padding:18px 18px 16px;box-shadow:none;border:2px solid var(--line);z-index:8}
.card[hidden]{display:none}
.card .x{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;background:none;cursor:pointer;display:grid;place-items:center;border-radius:12px}
.card .x svg{width:20px;height:20px;stroke:var(--ink);stroke-width:2.6;stroke-linecap:round;fill:none}
.card h5{margin:0 40px 2px 0;font:italic 800 22px/1.1 var(--fd)}
.card .sub{font-size:15px;color:var(--mut);margin:0 0 10px}
.tag{display:inline-block;padding:8px 12px;border-radius:99px;font:italic 800 13px/1 var(--fd);background:var(--o);color:var(--ink)}
.tag.no{background:var(--ink);color:var(--cream)}.tag.nt{background:var(--line)}
.card p.n{margin:10px 0 0;font-size:16px;line-height:1.45;color:#333}
.card .cta{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.nsm.fs{position:fixed;inset:0;z-index:2147483000;border-radius:0;border:0;height:100dvh;display:flex;flex-direction:column;overflow:auto}
.nsm.fs[data-layout=wide]{display:grid;grid-template-rows:auto 1fr;overflow:hidden}
.nsm.fs .stage{flex:1;aspect-ratio:auto;max-height:none;min-height:0;height:auto;align-self:stretch}
.nsm.fs[data-layout=narrow] .lead,.nsm.fs[data-layout=narrow] .pill,.nsm.fs[data-layout=narrow] h2,.nsm.fs[data-layout=narrow] .bottom{display:none}
.nsm.fs[data-layout=narrow] .top{padding:12px}
.nsm.fs[data-layout=wide] .bottom{overflow:auto}
.nsm[data-layout=narrow] .scale.hide{display:none}
@media (prefers-reduced-motion:reduce){.base .r15{animation:none}.pulse{animation:none;opacity:0}.mk,.scale i,.hint{transition:none}}
`;

  const ICON = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    home: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    shrink: '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.400-6 11-6 11z"/><circle cx="12" cy="10" r="2"/></svg>'
  };
  const STAR = (r, cls) => `<path class="${cls}" d="M0 ${-r}L${r * .28} ${-r * .28}L${r} 0L${r * .28} ${r * .28}L0 ${r}L${-r * .28} ${r * .28}L${-r} 0L${-r * .28} ${-r * .28}Z"/>`;
  const LYR = {
    school: '<svg viewBox="-12 -12 24 24"><circle r="9" fill="#FFFAF2"/><circle r="6" fill="#1E1E1E" stroke="#FE6E02" stroke-width="3"/></svg>',
    landmark: `<svg viewBox="-12 -12 24 24"><circle r="11" fill="#1E1E1E"/>${STAR(7, 'lm-star')}</svg>`,
    shield: '<svg viewBox="0 0 24 24"><rect x="1" y="6" width="22" height="12" rx="4" fill="#1E1E1E"/></svg>',
    minor: '<svg viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" font-size="14" font-style="italic" font-weight="700" fill="#444">Aa</text></svg>'
  };

  const svgEl = (tag, attrs = {}, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fmt = d => d < 10 ? d.toFixed(1) : String(Math.round(d * 10) / 10);

  class NorthStarPickupMap extends HTMLElement {
    connectedCallback() {
      if (this.started) return;
      this.started = true;
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="nsm" data-layout="narrow"><div class="sr" aria-live="polite" id="live"></div><div class="top"><span class="pill">FREE PICK-UP</span><p class="msg" style="min-height:3em">Loading the map…</p></div><div class="stage" tabindex="0" role="group" aria-label="Map of the 15-mile free pick-up zone"></div></div>`;
      const go = () => this.init().catch(e => { this.shadowRoot.querySelector('.msg').textContent = 'The map could not load. Please call us and we will check your address.'; console.error(e); });
      if ('IntersectionObserver' in window) {
        this.io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { this.io.disconnect(); go(); } }, { rootMargin: '300px' });
        this.io.observe(this);
      } else go();
    }
    disconnectedCallback() { this.io && this.io.disconnect(); this.ro && this.ro.disconnect(); this.outside && document.removeEventListener('click', this.outside); }

    async init() {
      const D = this.D = await loadData(this.getAttribute('data-src') || new URL('map-data.js', SELF || location.href).href);
      const bookUrl = this.getAttribute('book-url'), phone = this.getAttribute('phone');
      this.opt = {
        bookUrl, phone, address: this.getAttribute('address-search') !== 'off',
        outside: this.getAttribute('outside-note') || 'Call us and we will check what we can do.',
        foot: this.getAttribute('footnote') || ''
      };
      const root = this.shadowRoot;
      const nsm = this.root = root.querySelector('.nsm');
      nsm.innerHTML = this.template();
      const $ = s => root.querySelector(s);
      this.stage = $('.stage'); this.baseEl = $('.base'); this.over = $('.over'); this.card = $('.card'); this.live = $('#live');
      this.hint = $('.hint'); this.scale = $('.scale'); this.msg = $('.msg');
      this.f0 = 1; this.k = 1; this.cx = C; this.cy = C; this.c = 1; this.w = 600; this.h = 600;
      this.show = { school: true, landmark: true, shield: true, minor: true };
      this.buildBase(); this.buildItems(); this.buildPanel(); this.bind();
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(this.stage); this.ro.observe(nsm);
      this.resize();
      if (document.fonts) { document.fonts.ready.then(() => { this.items.forEach(i => (i.w = 0)); this.relayout(); }); }
      this.dispatchEvent(new CustomEvent('ready'));
    }

    template() {
      const o = this.opt;
      return `<div class="sr" aria-live="polite" id="live"></div>
<div class="top"><span class="pill">FREE PICK-UP</span>
<div class="find"><div class="search"><form role="search" autocomplete="off"><input type="search" class="q" aria-label="Search a city, school or address" placeholder="${o.address ? 'City, school or address' : 'City, school or landmark'}" aria-autocomplete="list" aria-controls="sg" aria-expanded="false" enterkeyhint="search"><button class="sbtn" type="submit" aria-label="Check this place">${ICON.search}</button></form><ul class="sugg" id="sg" role="listbox" hidden></ul></div>
<button class="btn out loc" type="button">${ICON.pin} Use my location</button></div>
<p class="msg" aria-live="polite"></p>${o.address ? '<p class="tiny">Address checks use OpenStreetMap search. Distance is in a straight line.</p>' : '<p class="tiny">Distance is in a straight line.</p>'}</div>
<div class="stage" tabindex="0" role="group" aria-label="Map of the 15-mile free pick-up zone. Arrow keys move the map, plus and minus zoom, 0 resets.">
 <div class="base"></div><svg class="over"><g class="shields"></g><g class="linkg"></g><g class="items"></g><g class="pin" display="none"></g><g class="badge"></g></svg>
 <div class="ui compass" aria-hidden="true">N<svg viewBox="0 0 30 44"><path d="M15 0l5 20-5 4-5-4z" fill="#FE6E02"/><path d="M15 24l5-4-5 24-5-24z" fill="#FFFAF2" opacity=".9"/></svg></div>
 <div class="ui ctl"><button type="button" data-a="in" aria-label="Zoom in">${ICON.plus}</button><button type="button" data-a="out" aria-label="Zoom out">${ICON.minus}</button><button type="button" data-a="reset" aria-label="Show the whole pick-up zone">${ICON.home}</button><button type="button" data-a="fs" aria-label="Full screen" aria-pressed="false">${ICON.full}</button></div>
 <div class="ui lyr"><button class="lyrb" type="button" aria-expanded="false" aria-controls="lyrp" aria-label="Show on map">${LYR.school}${LYR.landmark}${LYR.shield}${LYR.minor}</button>
 <div class="lyrp" id="lyrp" hidden><h3>Show on map</h3><div class="layers">
<label><input type="checkbox" data-layer="school" checked>${LYR.school}High schools</label>
<label><input type="checkbox" data-layer="landmark" checked>${LYR.landmark}Landmarks</label>
<label><input type="checkbox" data-layer="shield" checked>${LYR.shield}Highway numbers</label>
<label><input type="checkbox" data-layer="minor" checked>${LYR.minor}Smaller towns</label></div></div></div>
 <div class="ui hint" role="note"></div>
 <div class="ui scale"><span></span><i></i></div>
 <div class="ui attr">© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</div>
 <div class="ui card" hidden><button class="x" type="button" aria-label="Close">${ICON.close}</button><h5></h5><p class="sub"></p><div class="chipline"></div><p class="n"></p><div class="cta"></div></div>
</div>
<div class="bottom"><div><h3>School district</h3><div class="chips" role="group" aria-label="Highlight a school district">${Object.entries(this.D.isd).map(([k, v]) => `<button class="chip" type="button" aria-pressed="false" data-isd="${k}">${esc(v)}</button>`).join('')}</div>${o.foot ? `<p class="tiny">${esc(o.foot)}</p>` : ''}</div>
<details><summary>Browse all places</summary><div class="list"></div></details></div>`;
    }

    // ---------- base map (vector layers in a 2400-unit square)
    buildBase() {
      const L = this.D.layers, s = svgEl('svg', { viewBox: '0 0 2400 2400', 'aria-hidden': 'true' });
      const g = (cls, d, extra = {}) => svgEl('path', { d, class: cls, ...extra }, s);
      svgEl('rect', { width: 2400, height: 2400, fill: '#FFFAF2' }, s);
      g('ter', L.ter);
      g('fill', L.parks, { style: '--f:#E3F5E1' }); g('fill', L.aero, { style: '--f:#EDEDED' }); g('rwy', L.runways);
      g('fill', L.water, { style: '--f:#D3DCF0', 'fill-rule': 'evenodd' }); g('riv', L.rivers);
      for (const k of ['sec', 'pri', 'mwl', 'mw']) { g(k + '-c', L[k]); g(k, L[k]); }
      const defs = svgEl('defs', {}, s), gr = svgEl('radialGradient', { id: 'glow', cx: C, cy: C, r: R, gradientUnits: 'userSpaceOnUse' }, defs);
      [[0, 0], [.72, 0], [1, .2]].forEach(([o, a]) => svgEl('stop', { offset: o, 'stop-color': '#FE6E02', 'stop-opacity': a }, gr));
      svgEl('circle', { cx: C, cy: C, r: R, style: 'fill:url(#glow);stroke:none' }, s);
      svgEl('path', { d: `M0 0H2400V2400H0Z M${C - R} ${C}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0Z`, class: 'mask', 'fill-rule': 'evenodd' }, s);
      [5, 10].forEach(m => svgEl('circle', { cx: C, cy: C, r: m * S, class: 'r5' }, s));
      svgEl('circle', { cx: C, cy: C, r: R, class: 'halo15' }, s);
      svgEl('circle', { cx: C, cy: C, r: R, class: 'r15', pathLength: 1 }, s);
      this.baseEl.appendChild(s); this.baseSvg = s;
    }

    // ---------- places, labels, markers
    buildItems() {
      const D = this.D, gI = this.over.querySelector('.items');
      this.byId = {};
      this.items = D.places.map(p => {
        const out = Math.hypot(p.x - C, p.y - C) > R;
        const it = { ...p, out, d: Math.hypot(p.x - C, p.y - C) / S, w: 0 };
        it.pr = p.t === 'school' ? 5 : p.t === 'landmark' ? (p.tier === 'low' ? 8 : 4) : p.t === 'water' ? (out ? 9 : 6) : ({ hero: 1, served: 2, area: 3, minor: 7, out: 9 }[p.tier] || 7);
        it.size = (({ hero: 24, served: 17, area: 14, minor: 12, out: 15 })[p.tier] || (p.t === 'school' ? 12.5 : 13));
        it.mr = p.t === 'school' ? 11 : p.t === 'landmark' ? 13 : 0;
        const cls = `it t-${p.t} tier-${p.t === 'city' ? (out ? 'out' : p.tier) : p.tier}${p.t === 'water' && out ? ' out' : ''}`;
        const g = svgEl('g', { class: cls, 'data-id': p.id }, gI);
        if (p.t === 'school') { const m = svgEl('g', { class: 'mk' }, g); svgEl('circle', { r: 9, class: 'dot-halo' }, m); svgEl('circle', { r: 6, class: 'dot' }, m); }
        if (p.t === 'landmark') { const m = svgEl('g', { class: 'mk' }, g); svgEl('circle', { r: 11, class: 'lm-dot' }, m); m.insertAdjacentHTML('beforeend', STAR(7, 'lm-star')); }
        it.g = g; it.t$ = svgEl('text', { class: 'lbl', visibility: 'hidden' }, g, p.n);
        this.byId[p.id] = it; return it;
      });
      this.academy = { id: 'academy', t: 'academy', n: 'North Star Driving Academy', x: C, y: C, d: 0 };
      this.byId.academy = this.academy;
      this.shieldPool = [];
    }

    buildPanel() {
      const root = this.shadowRoot, list = root.querySelector('.list');
      const groups = [['Cities and towns', i => i.t === 'city' && !i.out && i.tier !== 'area'], ['Outside the zone', i => i.t === 'city' && i.out], ['High schools', i => i.t === 'school'], ['Landmarks', i => i.t === 'landmark']];
      for (const [title, f] of groups) {
        const arr = this.items.filter(f).sort((a, b) => a.n.localeCompare(b.n));
        if (!arr.length) continue;
        list.insertAdjacentHTML('beforeend', `<h4>${title}</h4>`);
        arr.forEach(i => { const b = document.createElement('button'); b.type = 'button'; b.textContent = i.n; b.dataset.id = i.id; list.appendChild(b); });
      }
      const badge = this.over.querySelector('.badge');
      this.badge = badge; this.pinG = this.over.querySelector('.pin'); this.linkG = this.over.querySelector('.linkg');
      this.shieldG = this.over.querySelector('.shields');
      badge.setAttribute('role', 'img');
      this.buildBadge(true);
    }

    buildBadge(force) {
      const big = this.w >= 520;
      if (!force && big === this.badgeBig) return;
      this.badgeBig = big;
      const sz = big ? 96 : 40, disc = big ? sz / 2 + sz / 8 + 4 : sz / 2 + 8;
      this.badgeR = disc;
      this.badge.innerHTML = `<circle class="pulse" r="${disc}"></circle><circle class="pulse b" r="${disc}"></circle><circle class="disc" r="${disc}"></circle>` +
        (big ? `<g transform="translate(${-sz / 2} ${-sz / 2}) scale(${sz / 147})">${this.D.logo}</g>` : `<g transform="translate(${-sz / 2} ${-sz / 2 + 2}) scale(${sz / 155})">${MARK}</g>`);
    }

    // ---------- geometry helpers
    toScreen(x, y) { const f = this.f0 * this.k; return [this.w / 2 + (x - this.cx) * f, this.h / 2 + (y - this.cy) * f]; }
    resize() {
      const r = this.stage.getBoundingClientRect(), rr = this.root.getBoundingClientRect();
      if (!r.width || !r.height) return;
      this.w = r.width; this.h = r.height;
      this.root.dataset.layout = rr.width >= 820 ? 'wide' : 'narrow';
      this.f0 = Math.min(this.w, this.h) / (2 * R + 170);
      this.c = clamp(Math.min(this.w, this.h) / 760, .82, 1.15);
      this.stage.style.setProperty('--c', this.c.toFixed(3));
      this.baseEl.style.width = this.baseEl.style.height = SIZE_UNITS * this.f0 + 'px';
      this.baseSvg.setAttribute('width', SIZE_UNITS * this.f0); this.baseSvg.setAttribute('height', SIZE_UNITS * this.f0);
      this.over.setAttribute('width', this.w); this.over.setAttribute('height', this.h);
      this.badgeBig === undefined || this.buildBadge();
      this.items.forEach(i => (i.w = 0));
      this.clampView(); this.render(); this.settle();
    }
    clampView() {
      this.k = clamp(this.k, 1, KMAX);
      const f = this.f0 * this.k, hx = this.w / (2 * f), hy = this.h / (2 * f);
      this.cx = hx >= 1200 ? 1200 : clamp(this.cx, hx, 2400 - hx);
      this.cy = hy >= 1200 ? 1200 : clamp(this.cy, hy, 2400 - hy);
    }

    // ---------- drawing the current view
    render() {
      const f = this.f0 * this.k, tx = this.w / 2 - this.cx * f, ty = this.h / 2 - this.cy * f;
      this.baseEl.style.transform = `translate(${tx}px,${ty}px) scale(${this.k})`;
      const vis = (sx, sy) => sx > -80 && sx < this.w + 80 && sy > -40 && sy < this.h + 40;
      for (const it of this.items) {
        const sx = tx + it.x * f, sy = ty + it.y * f, v = vis(sx, sy);
        if (v) it.g.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
        if (it.v !== v) { it.v = v; it.g.style.display = v ? '' : 'none'; }
      }
      this.badge.setAttribute('transform', `translate(${tx + C * f} ${ty + C * f})`);
      for (const s of this.shieldPool) if (s.on) s.g.setAttribute('transform', `translate(${tx + s.x * f} ${ty + s.y * f})`);
      if (this.pin) {
        const px = tx + this.pin.x * f, py = ty + this.pin.y * f;
        this.pinG.setAttribute('transform', `translate(${px} ${py})`);
        const ax = tx + C * f, ay = ty + C * f;
        const ln = this.linkG.firstChild;
        if (ln) { ln.setAttribute('x1', ax); ln.setAttribute('y1', ay); ln.setAttribute('x2', px); ln.setAttribute('y2', py); const t = ln.nextSibling; t.setAttribute('x', (ax + px) / 2); t.setAttribute('y', (ay + py) / 2 - 8); }
      }
      this.updateScale(f);
    }
    updateScale(f) {
      const mpp = 1 / (f * S);
      let mi = .25; for (const c of [.25, .5, 1, 2, 5, 10, 20]) if (c / mpp <= 130) mi = c;
      this.scale.firstChild.textContent = (mi < 1 ? mi : mi) + ' mi';
      this.scale.lastChild.style.width = mi / mpp + 'px';
    }
    // after any move ends: crisp roads, label layout, touch behaviour
    settle() {
      this.baseEl.style.setProperty('--rs', (1 / Math.pow(this.k, .55)).toFixed(3));
      this.baseEl.style.willChange = '';
      this.stage.classList.toggle('zoomed', this.k > 1.02);
      this.relayout();
      const zin = this.shadowRoot.querySelector('[data-a=in]'), zout = this.shadowRoot.querySelector('[data-a=out]');
      zin.disabled = this.k >= KMAX - .01; zout.disabled = this.k <= 1.01;
    }
    moving() { this.baseEl.style.willChange = 'transform'; clearTimeout(this.st); this.st = setTimeout(() => this.settle(), 160); }

    // ---------- label placement (greedy, priority order, in screen pixels)
    relayout() {
      if (!this.items) return;
      const w = this.w, h = this.h, f = this.f0 * this.k, c = this.c, [rx, ry] = this.toScreen(C, C), ringR = R * f;
      const placed = [];
      const hit = r => placed.some(p => r.x0 < p.x1 && r.x1 > p.x0 && r.y0 < p.y1 && r.y1 > p.y0);
      const reserve = (x0, y0, x1, y1, pad = 0) => placed.push({ x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad });
      const minD = r => Math.hypot(Math.max(r.x0 - rx, 0, rx - r.x1), Math.max(r.y0 - ry, 0, ry - r.y1));
      const maxD = r => Math.max(...[[r.x0, r.y0], [r.x1, r.y0], [r.x0, r.y1], [r.x1, r.y1]].map(([x, y]) => Math.hypot(x - rx, y - ry)));
      const stageR = this.stage.getBoundingClientRect();
      this.shadowRoot.querySelectorAll('.ctl,.compass,.scale,.attr,.card:not([hidden])').forEach(e => { const b = e.getBoundingClientRect(); reserve(b.left - stageR.left, b.top - stageR.top, b.right - stageR.left, b.bottom - stageR.top, 6); });
      if (this.pin) { const [px, py] = this.toScreen(this.pin.x, this.pin.y); reserve(px - 20 * c, py - 44 * c, px + 20 * c, py, 4); }
      const br = this.badgeR; reserve(rx - br, ry - br, rx + br, ry + br, 4);
      const [lo, hi] = [-60, 60];
      const list = [];
      for (const it of this.items) {
        const hidden = (it.t === 'school' && !this.show.school) || (it.t === 'landmark' && !this.show.landmark) || (it.tier === 'minor' && !this.show.minor);
        if (it.hiddenLayer !== hidden) { it.hiddenLayer = hidden; it.g.style.visibility = hidden ? 'hidden' : ''; }
        if (hidden || !it.v) { it.t$.setAttribute('visibility', 'hidden'); continue; }
        const [sx, sy] = this.toScreen(it.x, it.y);
        it.sx = sx; it.sy = sy;
        if (it.mr) reserve(sx - it.mr * c - 3, sy - it.mr * c - 3, sx + it.mr * c + 3, sy + it.mr * c + 3);
        list.push(it);
      }
      const rank = it => it === this.sel ? -2 : this.isd && it.hit ? -1 : this.isd && !it.hit ? 20 : it.pr;
      list.sort((a, b) => rank(a) - rank(b));
      for (const it of list) {
        if (it.w === 0) it.w = it.t$.getComputedTextLength() || it.n.length * it.size * c * .62;
        const s = it.size * c, wd = it.w, by = s * .34;
        let cands;
        if (it.mr) {
          const m = it.mr * c + 9;
          cands = [[m, by, 'start'], [-m, by, 'end'], [0, -m - s * .26, 'middle'], [0, m + s * .78, 'middle'], [m * .8, -m * .9 - s * .26, 'start'], [-m * .8, -m * .9 - s * .26, 'end'], [m * .8, m * .9 + s * .78, 'start'], [-m * .8, m * .9 + s * .78, 'end'],
            ...[-1.3, 1.3, -2.4, 2.4].flatMap(k => [[m, by + k * s, 'start'], [-m, by + k * s, 'end']])];
        } else {
          cands = [];
          for (const dy of [0, -1, 1, -2, 2]) for (const dx of [0, -.6, .6, -1.1, 1.1]) cands.push([dx * wd, by + dy * s * 1.05, 'middle', Math.hypot(dx * wd, dy * s * 1.05)]);
          cands.sort((a, b) => a[3] - b[3]);
        }
        let ok = false;
        for (const [ox, oy, an] of cands) {
          const x = it.sx + ox, x0 = an === 'start' ? x : an === 'end' ? x - wd : x - wd / 2;
          const r = { x0, x1: x0 + wd, y0: it.sy + oy - s * .78, y1: it.sy + oy + s * .26 };
          if (r.x0 < 6 || r.x1 > w - 6 || r.y0 < 6 || r.y1 > h - 6) continue;
          const side = it.out ? minD(r) > ringR + 10 : maxD(r) < ringR - 8;
          if (!side || hit(r)) continue;
          if (it.mr && r.x0 < it.sx + it.mr * c && r.x1 > it.sx - it.mr * c && r.y0 < it.sy + it.mr * c && r.y1 > it.sy - it.mr * c) continue;
          reserve(r.x0, r.y0, r.x1, r.y1, 4);
          this.setLabel(it, ox, oy, an); ok = true; break;
        }
        if (!ok && (it === this.sel)) { const m = it.mr ? it.mr * c + 9 : 0; this.setLabel(it, it.mr ? m : -wd / 2, it.mr ? by : by - s * 1.2, it.mr ? 'start' : 'start'); ok = true; }
        if (!ok) it.t$.setAttribute('visibility', 'hidden');
        else if (it.t === 'water' || it.t === 'city' || true) it.t$.setAttribute('visibility', 'visible');
      }
      this.layoutShields(placed, hit, reserve, rx, ry, ringR);
    }
    setLabel(it, ox, oy, an) { const t = it.t$; t.setAttribute('x', ox.toFixed(1)); t.setAttribute('y', oy.toFixed(1)); t.setAttribute('text-anchor', an); }

    layoutShields(placed, hit, reserve, rx, ry, ringR) {
      let n = 0;
      const use = this.show.shield && !this.isd;
      const order = ['I-35W', 'I-820', 'I-30', 'SH 121', 'SH 114', 'SH 183', 'I-20', 'SH 360', 'SH 199', 'US 377', 'US 287'];
      const get = () => {
        let s = this.shieldPool[n];
        if (!s) { const g = svgEl('g', { class: 'shield' }, this.shieldG); s = { g, rect: svgEl('rect', { rx: 8, height: 22, y: -11 }, g), text: svgEl('text', { y: 4 }, g), on: false }; this.shieldPool.push(s); }
        n++; return s;
      };
      if (use) {
        const ww = 28 * this.c;
        for (const ref of order) {
          const pts = (this.D.shields[ref] || []).filter(p => Math.hypot(p[0] - C, p[1] - C) < R - 40);
          const got = [];
          for (const p of pts) {
            if (got.length >= 3) break;
            const [sx, sy] = this.toScreen(p[0], p[1]);
            if (sx < 30 || sx > this.w - 30 || sy < 30 || sy > this.h - 30) continue;
            if (got.some(q => Math.hypot(q[0] - sx, q[1] - sy) < 210)) continue;
            const tw = ref.length * 8 * this.c + 14, r = { x0: sx - tw / 2, x1: sx + tw / 2, y0: sy - 12 * this.c, y1: sy + 12 * this.c };
            if (hit(r) || Math.hypot(sx - rx, sy - ry) > ringR - 30) continue;
            reserve(r.x0, r.y0, r.x1, r.y1, 4); got.push([sx, sy]);
            const s = get(); s.on = true; s.x = p[0]; s.y = p[1]; s.g.style.display = ''; s.text.textContent = ref;
            s.rect.setAttribute('width', tw); s.rect.setAttribute('x', -tw / 2); s.rect.setAttribute('height', 22 * this.c); s.rect.setAttribute('y', -11 * this.c);
            s.g.setAttribute('transform', `translate(${sx} ${sy})`);
          }
        }
      }
      for (let i = n; i < this.shieldPool.length; i++) { this.shieldPool[i].on = false; this.shieldPool[i].g.style.display = 'none'; }
    }

    // ---------- movement
    setView(k, cx, cy) { this.k = k; this.cx = cx; this.cy = cy; this.clampView(); this.render(); }
    zoomAt(px, py, k2) {
      k2 = clamp(k2, 1, KMAX);
      const f = this.f0 * this.k, xd = this.cx + (px - this.w / 2) / f, yd = this.cy + (py - this.h / 2) / f, f2 = this.f0 * k2;
      this.setView(k2, xd - (px - this.w / 2) / f2, yd - (py - this.h / 2) / f2);
    }
    animateTo(k, cx, cy, ms = 650) {
      cancelAnimationFrame(this.raf);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) ms = 0;
      const k0 = this.k, x0 = this.cx, y0 = this.cy, t0 = performance.now();
      this.baseEl.style.willChange = 'transform';
      const step = now => {
        const t = ms ? Math.min(1, (now - t0) / ms) : 1, e = ease(t);
        // interpolate zoom geometrically so it feels even
        const kk = k0 * Math.pow(k / k0, e);
        this.setView(kk, x0 + (cx - x0) * e, y0 + (cy - y0) * e);
        if (t < 1) this.raf = requestAnimationFrame(step); else this.settle();
      };
      this.raf = requestAnimationFrame(step);
    }
    stop() { cancelAnimationFrame(this.raf); }
    reset() { this.animateTo(1, C, C); }
    fit(pts, pad = 90) {
      const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const bw = Math.max(x1 - x0, 120), bh = Math.max(y1 - y0, 120);
      const cardH = this.card.hidden ? 0 : this.card.offsetHeight + 12;
      const k = clamp(Math.min((this.w - pad * 2) / (bw * this.f0), (this.h - pad * 2 - cardH) / (bh * this.f0)), 1, 5);
      const f = this.f0 * k;
      this.animateTo(k, (x0 + x1) / 2, (y0 + y1) / 2 + cardH / 2 / f);
    }
    flyTo(it, k = 2.6) {
      const k2 = Math.max(this.k, k), f = this.f0 * k2, cardH = this.card.hidden ? 0 : this.card.offsetHeight;
      this.animateTo(k2, it.x, it.y + (cardH / 2 + 10) / f);
    }

    // ---------- selection, pin, card
    select(id, fly = true) {
      const it = this.byId[id]; if (!it || it.t === 'water') return;
      this.clearIsd(true); this.clearPin();
      if (this.sel) this.sel.g && this.sel.g.classList.remove('sel');
      this.sel = it; it.g && it.g.classList.add('sel');
      this.root.dataset.sel = id;
      const isOut = it.d > 15.0001;
      if (it.t === 'academy') this.showCard({ title: it.n, sub: 'North Richland Hills, Texas', chip: ['Pick-up starts here', ''], note: 'We pick up from home or school anywhere within 15 miles of this spot.' });
      else {
        const type = it.t === 'school' ? 'High school' : it.t === 'landmark' ? 'Landmark' : 'City or town';
        const isds = (it.isd || []).filter(Boolean).map(k => this.D.isd[k]);
        this.showCard({ title: it.n, sub: [type, isds.join(' · ')].filter(Boolean).join(' · '), ...this.verdict(it.d, it.t) });
      }
      this.relayoutSoon();
      if (fly && it.t !== 'academy') this.flyTo(it); else if (fly) this.animateTo(Math.max(this.k, 2), C, C + 90 / (this.f0 * Math.max(this.k, 2)));
    }
    verdict(d, kind = '') {
      const mi = fmt(d), near = Math.abs(d - 15) < .4, from = `${mi} miles from our North Richland Hills location.`;
      if (d <= 15) return { chip: ['In the free pick-up zone', ''], note: near ? `${from} This is close to the edge, so please call us to confirm.` : kind === 'school' ? `${from} We pick up students here for free.` : `${from} Free pick-up applies here.` };
      return { chip: ['Outside the 15-mile zone', 'no'], note: `${from} ${this.opt.outside}` };
    }
    showCard({ title, sub, chip, note }) {
      const cd = this.card;
      cd.hidden = false;
      cd.querySelector('h5').textContent = title;
      cd.querySelector('.sub').textContent = sub || '';
      cd.querySelector('.sub').hidden = !sub;
      cd.querySelector('.chipline').innerHTML = chip ? `<span class="tag ${chip[1]}">${esc(chip[0])}</span>` : '';
      cd.querySelector('.n').textContent = note || '';
      const cta = cd.querySelector('.cta'); cta.innerHTML = '';
      if (this.opt.bookUrl) cta.insertAdjacentHTML('beforeend', `<a class="btn pri" href="${esc(this.opt.bookUrl)}">Book a lesson</a>`);
      if (this.opt.phone) cta.insertAdjacentHTML('beforeend', `<a class="btn" href="tel:${esc(this.opt.phone.replace(/[^+\d]/g, ''))}">Call ${esc(this.opt.phone)}</a>`);
      this.live.textContent = `${title}. ${chip ? chip[0] + '. ' : ''}${note || ''}`;
      this.scale.classList.add('hide');
      this.stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    closeCard() {
      this.card.hidden = true; this.scale.classList.remove('hide');
      if (this.sel && this.sel.g) this.sel.g.classList.remove('sel');
      this.sel = null; delete this.root.dataset.sel; this.clearPin(); this.clearIsd(true); this.relayout();
    }
    relayoutSoon() { requestAnimationFrame(() => this.relayout()); }

    setPin(x, y, label) {
      this.clearPin();
      const d = Math.hypot(x - C, y - C) / S;
      this.pin = { x, y, d };
      this.pinG.removeAttribute('display');
      this.pinG.innerHTML = `<g transform="scale(${this.c})"><path class="p" d="M0 0C-12-14-15-22-15-30a15 15 0 0 1 30 0c0 8-3 16-15 30z"/><circle class="c" cy="-30" r="5.500"/></g>`;
      this.linkG.innerHTML = '';
      svgEl('line', { class: 'link' }, this.linkG); svgEl('text', { class: 'linkl' }, this.linkG, fmt(d) + ' mi');
      this.render();
      return d;
    }
    clearPin() { this.pin = null; this.pinG.setAttribute('display', 'none'); this.pinG.innerHTML = ''; this.linkG.innerHTML = ''; }
    showResult(x, y, name) {
      const d = this.setPin(x, y);
      if (this.sel && this.sel.g) this.sel.g.classList.remove('sel');
      this.sel = null; this.clearIsd(true);
      const v = this.verdict(d);
      this.showCard({ title: name, sub: '', chip: v.chip, note: v.note });
      this.root.dataset.sel = 'pin';
      this.relayoutSoon();
      this.fit([{ x: C, y: C }, { x, y }], 110);
    }
    fromLatLon(lat, lon) {
      const MI = 69.09, kx = Math.cos(this.D.lat0 * Math.PI / 180);
      return [C + (lon - this.D.lon0) * kx * MI * S, C - (lat - this.D.lat0) * MI * S];
    }
    toDesign(px, py) { const f = this.f0 * this.k; return [this.cx + (px - this.w / 2) / f, this.cy + (py - this.h / 2) / f]; }

    // ---------- school district highlight
    setIsd(key) {
      this.closeCardQuiet();
      this.isd = key;
      const hits = this.items.filter(i => i.isd && i.isd.includes(key));
      this.items.forEach(i => { i.hit = hits.includes(i); i.g.classList.toggle('hit', i.hit); });
      this.over.classList.add('dim'); this.root.dataset.sel = 'isd';
      this.shadowRoot.querySelectorAll('[data-isd]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.isd === key)));
      const names = t => hits.filter(i => i.t === t).map(i => i.n);
      const cities = names('city'), schools = names('school');
      this.showCard({ title: this.D.isd[key], sub: '', chip: null, note: [cities.length ? 'Cities: ' + cities.join(', ') + '.' : '', schools.length ? 'High schools: ' + schools.join(', ') + '.' : ''].filter(Boolean).join(' ') });
      this.fit(hits.filter(i => i.d < 17), 100);
    }
    clearIsd(quiet) {
      if (!this.isd) return;
      this.isd = null; this.items.forEach(i => { i.hit = false; i.g.classList.remove('hit'); }); this.over.classList.remove('dim');
      this.shadowRoot.querySelectorAll('[data-isd]').forEach(b => b.setAttribute('aria-pressed', 'false'));
      if (!quiet) { this.card.hidden = true; this.relayout(); }
    }
    closeCardQuiet() { if (this.sel && this.sel.g) this.sel.g.classList.remove('sel'); this.sel = null; this.clearPin(); }

    // ---------- search
    suggest(q) {
      q = q.trim().toLowerCase();
      if (!q) return [];
      const rank = i => { const n = i.n.toLowerCase(); return n.startsWith(q) ? 0 : n.split(/\s+/).some(w => w.startsWith(q)) ? 1 : n.includes(q) ? 2 : 9; };
      return this.items.filter(i => i.t !== 'water' && rank(i) < 9).sort((a, b) => rank(a) - rank(b) || a.n.localeCompare(b.n)).slice(0, 6);
    }
    renderSugg() {
      const input = this.shadowRoot.querySelector('.q'), ul = this.shadowRoot.querySelector('.sugg'), q = input.value;
      this.sg = this.suggest(q); this.sgi = -1;
      const typeName = { city: 'City', school: 'High school', landmark: 'Landmark' };
      ul.innerHTML = this.sg.map((i, n) => `<li role="option" id="o${n}" data-id="${i.id}">${esc(i.n)} <small>${typeName[i.t]}</small></li>`).join('') +
        (this.opt.address && q.trim().length > 2 ? `<li role="option" id="oa" data-addr="1">Check address “${esc(q.trim())}” <small>Search</small></li>` : '');
      ul.hidden = !ul.children.length; input.setAttribute('aria-expanded', String(!ul.hidden));
    }
    moveSugg(d) {
      const ul = this.shadowRoot.querySelector('.sugg'), lis = [...ul.children]; if (!lis.length) return;
      this.sgi = (this.sgi + d + lis.length) % lis.length;
      lis.forEach((l, i) => l.setAttribute('aria-selected', String(i === this.sgi)));
      this.shadowRoot.querySelector('.q').setAttribute('aria-activedescendant', lis[this.sgi].id);
    }
    pickSugg(li) {
      const input = this.shadowRoot.querySelector('.q'), ul = this.shadowRoot.querySelector('.sugg');
      ul.hidden = true; input.setAttribute('aria-expanded', 'false');
      if (li.dataset.id) { input.value = this.byId[li.dataset.id].n; this.select(li.dataset.id); this.setMsg(''); }
      else this.geocode(input.value);
    }
    submit() {
      const input = this.shadowRoot.querySelector('.q'), q = input.value.trim(), ul = this.shadowRoot.querySelector('.sugg');
      if (!q) { this.setMsg('Type a city, school or address.'); return; }
      const active = ul.children[this.sgi];
      if (active) return this.pickSugg(active);
      const exact = this.items.find(i => i.t !== 'water' && i.n.toLowerCase() === q.toLowerCase());
      ul.hidden = true;
      if (exact) { this.select(exact.id); this.setMsg(''); return; }
      if (this.opt.address) this.geocode(q);
      else { const s = this.suggest(q)[0]; if (s) this.select(s.id); else this.setMsg('We could not find that place. Try a city or school name.'); }
    }
    setMsg(t) { this.shadowRoot.querySelector('.top .msg').textContent = t; }
    async geocode(q) {
      this.setMsg('Checking that address…');
      const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 9000);
      const text = /\b(tx|texas)\b/i.test(q) ? q : q + ', TX';
      const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=us&bounded=1&viewbox=-98.1,33.5,-96.4,32.2&q=' + encodeURIComponent(text);
      try {
        const r = await fetch(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
        const j = await r.json();
        if (!j.length) { this.setMsg('We could not find that address. Add the city or ZIP code and try again.'); return; }
        const [x, y] = this.fromLatLon(+j[0].lat, +j[0].lon);
        this.setMsg('');
        this.showResult(x, y, (j[0].display_name || q).split(',').slice(0, 3).join(',').trim());
      } catch (e) {
        this.setMsg(e.name === 'AbortError' ? 'The address search took too long. Try again or pick a city.' : 'Address search is not available right now. Pick a city or tap the map.');
      } finally { clearTimeout(to); }
    }
    locate() {
      if (!navigator.geolocation) { this.setMsg('Location is not available in this browser.'); return; }
      this.setMsg('Finding your location…');
      navigator.geolocation.getCurrentPosition(p => {
        const [x, y] = this.fromLatLon(p.coords.latitude, p.coords.longitude);
        this.setMsg(''); this.showResult(x, y, 'Your location');
      }, e => this.setMsg(e.code === 1 ? 'Location is blocked. Type an address instead.' : 'We could not get your location. Type an address instead.'), { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
    }

    // ---------- events
    bind() {
      const root = this.shadowRoot, stage = this.stage;
      const showHint = t => { this.hint.textContent = t; this.hint.classList.add('on'); clearTimeout(this.ht); this.ht = setTimeout(() => this.hint.classList.remove('on'), 2200); };
      this.showHint = showHint;
      root.addEventListener('click', e => {
        const b = e.target.closest('button,li,[data-id],a'); if (!b) return;
        if (b.dataset.a) { this.stop(); const a = b.dataset.a; if (a === 'in') this.animateTo(clamp(this.k * 1.6, 1, KMAX), this.cx, this.cy, 300); if (a === 'out') this.animateTo(clamp(this.k / 1.6, 1, KMAX), this.cx, this.cy, 300); if (a === 'reset') { this.closeCard(); this.reset(); } if (a === 'fs') this.toggleFs(); return; }
        if (b.closest('.card') && b.classList.contains('x')) return this.closeCard();
        if (b.dataset.isd) { if (this.isd === b.dataset.isd) { this.clearIsd(); this.reset(); } else this.setIsd(b.dataset.isd); return; }
        if (b.closest('.list') && b.dataset.id) { root.querySelector('details').open = true; this.select(b.dataset.id); this.stage.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
        if (b.closest('.sugg')) return this.pickSugg(b);
        if (b.classList.contains('loc')) return this.locate();
      });
      const lyr = root.querySelector('.lyr'), lb = lyr.querySelector('.lyrb'), lp = lyr.querySelector('.lyrp');
      const lyrOpen = on => { lp.hidden = !on; lb.setAttribute('aria-expanded', String(on)); };
      lb.addEventListener('click', () => lyrOpen(lp.hidden));
      lyr.addEventListener('keydown', e => { if (e.key === 'Escape') { lyrOpen(false); lb.focus(); } });
      this.outside = e => { if (!e.composedPath().includes(lyr)) lyrOpen(false); };
      document.addEventListener('click', this.outside);
      root.querySelector('form').addEventListener('submit', e => { e.preventDefault(); this.submit(); });
      const q = root.querySelector('.q');
      q.addEventListener('input', () => { this.renderSugg(); this.setMsg(''); });
      q.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); this.moveSugg(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); this.moveSugg(-1); } else if (e.key === 'Escape') { root.querySelector('.sugg').hidden = true; } });
      q.addEventListener('blur', () => setTimeout(() => { root.querySelector('.sugg').hidden = true; }, 150));
      root.querySelectorAll('[data-layer]').forEach(cb => cb.addEventListener('change', () => { this.show[cb.dataset.layer] = cb.checked; this.relayout(); }));
      this.shadowRoot.querySelector('.sugg').addEventListener('mousedown', e => e.preventDefault());

      // pointer gestures
      const ptrs = new Map(); let moved = 0, last = null, pinch0 = null;
      stage.addEventListener('pointerdown', e => {
        if (e.target.closest('.ui') && !e.target.closest('.scale,.compass')) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        this.stop(); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) moved = 0;
        last = [e.clientX, e.clientY]; pinch0 = null; stage.classList.add('drag');
        const mv = ev => {
          if (!ptrs.has(ev.pointerId)) return;
          ptrs.set(ev.pointerId, [ev.clientX, ev.clientY]);
          const rect = stage.getBoundingClientRect();
          if (ptrs.size >= 2) {
            const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2 - rect.left, (a[1] + b[1]) / 2 - rect.top];
            if (!pinch0) pinch0 = { d, k: this.k, m };
            else { this.moving(); const [x, y] = [m[0] - pinch0.m[0], m[1] - pinch0.m[1]]; pinch0.m = m; this.panBy(x, y); this.zoomAt(m[0], m[1], pinch0.k * d / pinch0.d); }
            moved = 99; return;
          }
          const dx = ev.clientX - last[0], dy = ev.clientY - last[1]; last = [ev.clientX, ev.clientY];
          moved += Math.abs(dx) + Math.abs(dy);
          if (moved > 6) { this.moving(); this.panBy(dx, dy); }
        };
        const up = ev => {
          ptrs.delete(ev.pointerId);
          if (!ptrs.size) { stage.classList.remove('drag'); document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); if (moved > 6) this.settle(); }
          pinch0 = null; if (ptrs.size === 1) last = [...ptrs.values()][0];
        };
        if (ptrs.size === 1) { document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); }
      });
      stage.addEventListener('click', e => {
        if (moved > 6) { moved = 0; return; }
        if (e.target.closest('.ui') && !e.target.closest('.scale,.compass')) return;
        const it = e.target.closest('[data-id]'), bd = e.target.closest('.badge');
        if (bd) return this.select('academy');
        if (it) return this.select(it.dataset.id);
        const r = stage.getBoundingClientRect(), [x, y] = this.toDesign(e.clientX - r.left, e.clientY - r.top);
        if (x < 0 || y < 0 || x > 2400 || y > 2400) return;
        this.showResult(x, y, 'Your spot');
      });
      stage.addEventListener('dblclick', e => {
        if (e.target.closest('.ui')) return;
        e.preventDefault(); const r = stage.getBoundingClientRect();
        this.zoomAt(e.clientX - r.left, e.clientY - r.top, this.k * (e.shiftKey ? .5 : 2)); this.settle();
      });
      stage.addEventListener('wheel', e => {
        if (!(e.ctrlKey || e.metaKey || this.root.classList.contains('fs') || this.k > 1.02 && false)) { showHint(/Mac/i.test(navigator.platform) ? 'Use ⌘ + scroll to zoom the map' : 'Use Ctrl + scroll to zoom the map'); return; }
        e.preventDefault(); this.stop(); this.moving();
        const r = stage.getBoundingClientRect(), z = Math.exp(-clamp(e.deltaY, -40, 40) * (e.ctrlKey ? .01 : .012));
        this.zoomAt(e.clientX - r.left, e.clientY - r.top, this.k * z);
      }, { passive: false });
      stage.addEventListener('keydown', e => {
        const step = 70 / (this.f0 * this.k);
        const m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (m) { e.preventDefault(); this.setView(this.k, this.cx + m[0], this.cy + m[1]); this.moving(); }
        else if (e.key === '+' || e.key === '=') { this.animateTo(clamp(this.k * 1.5, 1, KMAX), this.cx, this.cy, 250); }
        else if (e.key === '-' || e.key === '_') { this.animateTo(clamp(this.k / 1.5, 1, KMAX), this.cx, this.cy, 250); }
        else if (e.key === '0') this.reset();
        else if (e.key === 'Escape') { if (this.root.classList.contains('fs')) this.toggleFs(); else if (!this.card.hidden) this.closeCard(); }
      });
      stage.addEventListener('pointerover', e => {   // hover shows the name even when the label was crowded out
        const g = e.target.closest && e.target.closest('.it[data-id]'); if (!g || this.hov === g) return;
        this.hov = g; const it = this.byId[g.dataset.id];
        if (it && it.t$.getAttribute('visibility') === 'hidden') { const c = this.c, m = it.mr ? it.mr * c + 9 : 0; this.setLabel(it, m, it.size * c * .34, it.mr ? 'start' : 'middle'); it.t$.setAttribute('visibility', 'visible'); it.tmp = true; g.parentNode.appendChild(g); }
      });
      stage.addEventListener('pointerout', e => {
        const g = e.target.closest && e.target.closest('.it[data-id]'); if (!g || (e.relatedTarget && g.contains(e.relatedTarget))) return;
        this.hov = null; const it = this.byId[g.dataset.id]; if (it && it.tmp) { it.tmp = false; it.t$.setAttribute('visibility', 'hidden'); }
      });
      document.addEventListener('keydown', this.escFs = e => { if (e.key === 'Escape' && this.root.classList.contains('fs')) this.toggleFs(); });
      let first = true;
      stage.addEventListener('pointerdown', () => { if (first) { first = false; this.hint.classList.remove('on'); } }, { once: true });
      setTimeout(() => { if (first) showHint('Tap a place. Pinch to zoom.'); }, 1800);
    }
    panBy(dx, dy) { const f = this.f0 * this.k; this.cx -= dx / f; this.cy -= dy / f; this.clampView(); this.render(); }
    toggleFs() {
      const on = this.root.classList.toggle('fs');
      document.documentElement.style.overflow = on ? 'hidden' : '';
      const b = this.shadowRoot.querySelector('[data-a=fs]');
      b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen'); b.innerHTML = on ? ICON.shrink : ICON.full;
      requestAnimationFrame(() => { this.resize(); this.stage.focus({ preventScroll: true }); });
    }
  }
  if (!customElements.get('north-star-pickup-map')) customElements.define('north-star-pickup-map', NorthStarPickupMap);
})();
