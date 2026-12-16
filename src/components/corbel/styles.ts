/* Corbel: tokens, superfícies e animações, copiados do dashboard.md (system design do painel).
   A ponte no final liga os tokens do shadcn (hsl(var(--x))) à paleta/tema ativos. */
export const CORBEL_STYLE = String.raw`
.cb{
  --cb-bg:#e6ecef;--cb-mesh-a:#bcd9f2;--cb-mesh-b:#bfe6d6;--cb-mesh-c:#f6cfc7;
  --cb-glass:rgba(255,255,255,.5);--cb-glass-2:rgba(255,255,255,.66);--cb-glass-3:rgba(255,255,255,.86);--cb-rim:rgba(255,255,255,.82);
  --cb-float:#fbfcfd;--cb-surface:#fbfcfd;--cb-surface-2:rgba(255,255,255,.55);
  --cb-well:rgba(20,32,42,.06);--cb-line:rgba(20,32,42,.09);--cb-line-2:rgba(20,32,42,.16);
  --cb-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 24px 48px -30px rgba(28,60,82,.3);
  --cb-shadow-lift:0 1px 2px rgba(20,32,42,.05),0 14px 30px -16px rgba(28,60,82,.3);
  --cb-shadow-pop:0 24px 60px -18px rgba(20,40,56,.34),0 2px 6px rgba(20,40,56,.08);
  --cb-text:#14202a;--cb-muted:#4c5a65;--cb-faint:#5f6d78;
  --cb-primary:#2a6f9a;--cb-primary-2:#8ec3ea;--cb-primary-ink:#1d5578;--cb-primary-soft:#d6e8f5;
  --cb-pill:#14202a;--cb-on-pill:#f3f7f8;--cb-dock:#14202a;--cb-on-dock:#f3f7f8;
  --cb-sky:#a9d2f1;--cb-mint:#a7e1ca;--cb-coral:#f6b4a3;--cb-lemon:#f1e08f;
  --cb-ocean:#1f4d6a;--cb-oc-1:#a9d2f1;--cb-oc-2:#a7e1ca;--cb-oc-3:#f1e08f;--cb-sat:1;
  --cb-c1:#2a6f9a;--cb-c2:#8ec3ea;--cb-c3:#2f9a7e;--cb-c4:#df7659;--cb-c5:#cf9426;
  --cb-hatch:rgba(42,111,154,.22);--cb-hatch-bg:rgba(42,111,154,.05);
  --cb-heat-0:#e3ebef;--cb-heat-1:#cbe1f0;--cb-heat-2:#98c5e5;--cb-heat-3:#5a9bc8;--cb-heat-4:#2a6f9a;
  --cb-up:#22735c;--cb-up-soft:#d5eee4;--cb-down:#b1412a;--cb-down-soft:#f8e1da;
  --cb-warn:#85580a;--cb-warn-soft:#f5ead2;--cb-sea:#1b6e78;--cb-sea-soft:#d3ecee;
  --background:var(--cb-bg);--foreground:var(--cb-text);--muted-foreground:var(--cb-muted);--border:var(--cb-line);--card:var(--cb-float);
  color-scheme:light;color:var(--cb-text);background:var(--cb-bg);
  font-family:'Urbanist Variable','Urbanist','Avenir Next','Avenir','Segoe UI Variable Display','Segoe UI','Helvetica Neue',ui-sans-serif,system-ui,-apple-system,sans-serif;
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.cb[data-theme="dark"]{
  --cb-bg:#0c1216;--cb-mesh-a:rgba(70,140,200,.32);--cb-mesh-b:rgba(46,160,128,.24);--cb-mesh-c:rgba(230,120,95,.15);
  --cb-glass:rgba(255,255,255,.05);--cb-glass-2:rgba(255,255,255,.085);--cb-glass-3:#1d272e;--cb-rim:rgba(255,255,255,.075);
  --cb-float:#1a242b;--cb-surface:#172129;--cb-surface-2:rgba(255,255,255,.06);
  --cb-well:rgba(255,255,255,.065);--cb-line:rgba(255,255,255,.085);--cb-line-2:rgba(255,255,255,.16);
  --cb-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 48px -30px rgba(0,0,0,.7);
  --cb-shadow-lift:0 1px 2px rgba(0,0,0,.3),0 14px 32px -16px rgba(0,0,0,.75);
  --cb-shadow-pop:0 24px 60px -18px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);
  --cb-text:#e8eef1;--cb-muted:#a7b3bb;--cb-faint:#8d9aa3;
  --cb-primary:#79b6e3;--cb-primary-2:#a9d2f1;--cb-primary-ink:#a9d2f1;--cb-primary-soft:rgba(121,182,227,.15);
  --cb-pill:#e8eef1;--cb-on-pill:#0f171c;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#e8eef1;--cb-ocean:#24597a;
  --cb-c1:#79b6e3;--cb-c2:#b8daf3;--cb-c3:#5fcaa8;--cb-c4:#f09a82;--cb-c5:#e7b552;
  --cb-hatch:rgba(140,195,235,.26);--cb-hatch-bg:rgba(140,195,235,.06);
  --cb-heat-0:#172128;--cb-heat-1:#1d3a50;--cb-heat-2:#27597b;--cb-heat-3:#3e83b4;--cb-heat-4:#8ec3ea;
  --cb-up:#6fd3b0;--cb-up-soft:rgba(111,211,176,.13);--cb-down:#f2937c;--cb-down-soft:rgba(242,147,124,.13);
  --cb-warn:#e8bd62;--cb-warn-soft:rgba(232,189,98,.13);--cb-sea:#6ccbd3;--cb-sea-soft:rgba(108,203,211,.13);
  color-scheme:dark;
}
.cb[data-palette="mono"]{
  --cb-bg:#efefed;--cb-mesh-a:#e1e1de;--cb-mesh-b:#f9f9f7;--cb-mesh-c:#e6e6e3;
  --cb-glass:rgba(255,255,255,.64);--cb-glass-2:rgba(255,255,255,.78);--cb-glass-3:rgba(255,255,255,.94);--cb-rim:rgba(255,255,255,.92);
  --cb-float:#fcfcfb;--cb-surface:#fcfcfb;
  --cb-well:rgba(17,17,17,.06);--cb-line:rgba(17,17,17,.09);--cb-line-2:rgba(17,17,17,.17);
  --cb-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 22px 44px -30px rgba(0,0,0,.22);
  --cb-text:#121212;--cb-muted:#4f4f4c;--cb-faint:#636360;
  --cb-primary:#121212;--cb-primary-2:#a3a39e;--cb-primary-ink:#121212;--cb-primary-soft:#e4e4e1;
  --cb-pill:#121212;--cb-on-pill:#f6f6f4;--cb-dock:#121212;--cb-on-dock:#f6f6f4;
  --cb-sky:#121212;--cb-mint:#ffffff;--cb-lemon:#e2e2de;--cb-coral:#d2d2cd;
  --cb-ocean:#121212;--cb-oc-1:#ffffff;--cb-oc-2:#8e8e89;--cb-oc-3:#cfcfca;
  --cb-c1:#121212;--cb-c2:#b4b4af;--cb-c3:#6a6a66;--cb-c4:#8e8e89;--cb-c5:#c8c8c3;
  --cb-hatch:rgba(0,0,0,.16);--cb-hatch-bg:rgba(0,0,0,.035);
  --cb-heat-0:#e8e8e5;--cb-heat-1:#d0d0cc;--cb-heat-2:#a6a6a1;--cb-heat-3:#696965;--cb-heat-4:#121212;
  --cb-sea:#3f3f3c;--cb-sea-soft:#e4e4e1;--cb-sat:0;
}
.cb[data-palette="mono"][data-theme="dark"]{
  --cb-bg:#0b0b0b;--cb-mesh-a:rgba(255,255,255,.05);--cb-mesh-b:rgba(255,255,255,.025);--cb-mesh-c:rgba(255,255,255,.035);
  --cb-glass:rgba(255,255,255,.045);--cb-glass-2:rgba(255,255,255,.08);--cb-glass-3:#202020;--cb-rim:rgba(255,255,255,.075);
  --cb-float:#1a1a1a;--cb-surface:#161616;
  --cb-well:rgba(255,255,255,.065);--cb-line:rgba(255,255,255,.085);--cb-line-2:rgba(255,255,255,.16);
  --cb-shadow:0 1px 0 rgba(255,255,255,.05) inset,0 24px 48px -30px rgba(0,0,0,.8);
  --cb-text:#ededeb;--cb-muted:#a9a9a5;--cb-faint:#8e8e8a;
  --cb-primary:#ededeb;--cb-primary-2:#6c6c68;--cb-primary-ink:#ffffff;--cb-primary-soft:rgba(255,255,255,.1);
  --cb-pill:#ededeb;--cb-on-pill:#111111;--cb-dock:rgba(255,255,255,.08);--cb-on-dock:#ededeb;
  --cb-sky:#f0f0ee;--cb-mint:#d6d6d2;--cb-lemon:#c2c2bd;--cb-coral:#ababa6;--cb-ocean:#222222;
  --cb-c1:#ededeb;--cb-c2:#6c6c68;--cb-c3:#a9a9a5;--cb-c4:#8e8e8a;--cb-c5:#c4c4bf;
  --cb-hatch:rgba(255,255,255,.2);--cb-hatch-bg:rgba(255,255,255,.04);
  --cb-heat-0:#1a1a1a;--cb-heat-1:#2e2e2e;--cb-heat-2:#4c4c4a;--cb-heat-3:#8a8a86;--cb-heat-4:#ededeb;
  --cb-sea:#c4c4bf;--cb-sea-soft:rgba(255,255,255,.1);
}
.cb[data-palette="ocean"]{
  --cb-bg:#e4ebf0;--cb-mesh-a:#b4d3ef;--cb-mesh-b:#b6e2e6;--cb-mesh-c:#cfe0f3;
  --cb-sky:#9fcbef;--cb-mint:#9fdce0;--cb-lemon:#cfe3f5;--cb-coral:#8fc6d6;
  --cb-ocean:#173f5f;--cb-oc-1:#9fcbef;--cb-oc-2:#9fdce0;--cb-oc-3:#ffffff;
}
.cb[data-palette="ocean"][data-theme="dark"]{
  --cb-bg:#0a1118;--cb-mesh-a:rgba(60,130,200,.34);--cb-mesh-b:rgba(40,160,170,.24);--cb-mesh-c:rgba(90,140,210,.16);
  --cb-ocean:#1e4c70;
}
.cb[data-palette="sage"]{
  --cb-bg:#e9ebe4;--cb-mesh-a:#cfe3c8;--cb-mesh-b:#e6e2c6;--cb-mesh-c:#c9e2d6;
  --cb-primary:#2f6b4f;--cb-primary-2:#9ccdb2;--cb-primary-ink:#245640;--cb-primary-soft:#dcede3;
  --cb-sky:#bfe0c4;--cb-mint:#a9dcc6;--cb-lemon:#ece2a8;--cb-coral:#e9c9a7;
  --cb-ocean:#234a3a;--cb-oc-1:#bfe0c4;--cb-oc-2:#ece2a8;--cb-oc-3:#ffffff;
  --cb-c1:#2f6b4f;--cb-c2:#9ccdb2;--cb-c3:#5c9a3e;--cb-c4:#d0864f;--cb-c5:#c79a2a;
  --cb-hatch:rgba(47,107,79,.22);--cb-hatch-bg:rgba(47,107,79,.05);
  --cb-heat-0:#e5ebe3;--cb-heat-1:#cfe5d6;--cb-heat-2:#9fcbb0;--cb-heat-3:#5f9e7c;--cb-heat-4:#2f6b4f;
}
.cb[data-palette="sage"][data-theme="dark"]{
  --cb-bg:#0c120f;--cb-mesh-a:rgba(80,160,110,.28);--cb-mesh-b:rgba(200,180,90,.14);--cb-mesh-c:rgba(60,150,130,.2);
  --cb-primary:#8fd1ad;--cb-primary-2:#b9e3c8;--cb-primary-ink:#b9e3c8;--cb-primary-soft:rgba(143,209,173,.15);--cb-ocean:#2a5845;
  --cb-c1:#8fd1ad;--cb-c2:#c9e8d3;--cb-c3:#a6d36f;--cb-c4:#f0a576;--cb-c5:#e7c159;
  --cb-hatch:rgba(150,215,175,.26);--cb-hatch-bg:rgba(150,215,175,.06);
  --cb-heat-0:#151d18;--cb-heat-1:#1d3a2b;--cb-heat-2:#295c43;--cb-heat-3:#3f8d64;--cb-heat-4:#8fd1ad;
}
@layer components{
.cb *,.cb *::before,.cb *::after{box-sizing:border-box}
.cb button{cursor:pointer}
.cb :focus-visible{outline:2px solid var(--cb-text);outline-offset:2px}
.cb ::selection{background:var(--cb-sky);color:#14202a}
.cb-muted{color:var(--cb-muted)}.cb-faint{color:var(--cb-faint)}
.cb-pane{position:relative;min-width:0;border-radius:22px;background:var(--cb-glass);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)}
.cb-float{background:var(--cb-float);box-shadow:var(--cb-shadow-pop),inset 0 0 0 1px var(--cb-line)}
.cb-well{background:var(--cb-well)}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);font-weight:600;font-size:13.5px;white-space:nowrap;transition:background-color .2s,color .2s}
.cb-btn:hover{background:var(--cb-glass-3)}
.cb-btn-ink{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:none}
.cb-btn-ink:hover{background:color-mix(in srgb,var(--cb-pill) 84%,var(--cb-primary))}
.cb-btn-ghost{background:transparent;box-shadow:none;color:var(--cb-muted)}
.cb-btn-ghost:hover{background:var(--cb-well);color:var(--cb-text)}
.cb-btn-sm{height:34px;padding:0 13px;font-size:12.5px}
.cb-input{width:100%;height:40px;padding:0 14px;border:0;border-radius:14px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;transition:box-shadow .2s}
.cb-input::placeholder{color:var(--cb-faint)}
.cb-input:focus{outline:none;box-shadow:inset 0 0 0 1.5px var(--cb-text)}
.cb-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;font-weight:700;letter-spacing:.02em;
  background:hsl(var(--h) calc(62% * var(--cb-sat)) 88%);color:hsl(var(--h) calc(45% * var(--cb-sat)) 24%)}
.cb[data-theme="dark"] .cb-av{background:hsl(var(--h) calc(32% * var(--cb-sat)) 28%);color:hsl(var(--h) calc(80% * var(--cb-sat)) 88%)}
.cb-thumb{display:inline-grid;place-items:center;flex:none;font-weight:700;
  background:hsl(var(--h) calc(52% * var(--cb-sat)) 85%);color:hsl(var(--h) calc(42% * var(--cb-sat)) 24%)}
.cb[data-theme="dark"] .cb-thumb{background:hsl(var(--h) calc(30% * var(--cb-sat)) 28%);color:hsl(var(--h) calc(75% * var(--cb-sat)) 88%)}
.cb-delta{display:inline-flex;align-items:center;gap:2px;height:20px;padding:0 7px 0 5px;border-radius:999px;background:var(--cb-up-soft);color:var(--cb-up);font-size:11px;font-weight:700}
.cb-delta.is-down{background:var(--cb-down-soft);color:var(--cb-down)}
.cb-delta.is-down svg{transform:rotate(180deg)}
/* solid tiles: a tile re-points the tokens its contents read */
.cb-tile{
  --cb-text:#14202a;--cb-muted:rgba(20,32,42,.76);--cb-faint:rgba(20,32,42,.7);
  --cb-well:rgba(20,32,42,.08);--cb-line:rgba(20,32,42,.12);--cb-line-2:rgba(20,32,42,.2);
  --cb-surface:rgba(255,255,255,.7);--cb-up:#1b5e4a;--cb-up-soft:rgba(255,255,255,.55);--cb-down:#8f3220;--cb-down-soft:rgba(255,255,255,.55);
  --cb-primary:#14202a;--cb-primary-ink:#14202a;--cb-c1:#14202a;--cb-c2:rgba(20,32,42,.32);--cb-c3:#14202a;--cb-rim:rgba(255,255,255,.4);
  color:var(--cb-text);border-radius:22px;
}
.cb-sky{background:var(--cb-sky)}.cb-mint{background:var(--cb-mint)}.cb-lemon{background:var(--cb-lemon)}.cb-coral{background:var(--cb-coral)}
.cb-ocean,.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-sky{
  --cb-text:#f3f7f8;--cb-muted:rgba(243,247,248,.78);--cb-faint:rgba(243,247,248,.7);
  --cb-well:rgba(255,255,255,.12);--cb-line:rgba(255,255,255,.14);--cb-line-2:rgba(255,255,255,.24);
  --cb-surface:var(--cb-ocean);--cb-up:#8fe3c4;--cb-up-soft:rgba(143,227,196,.16);--cb-down:#ffb3a1;--cb-down-soft:rgba(255,179,161,.16);
  --cb-primary:#f3f7f8;--cb-primary-ink:#f3f7f8;--cb-c1:var(--cb-oc-1);--cb-c2:var(--cb-oc-2);--cb-c4:var(--cb-oc-3);--cb-rim:rgba(255,255,255,.1);
  color:var(--cb-text);
}
.cb-ocean{background:var(--cb-ocean);border-radius:22px}
.cb-hatch{background:repeating-linear-gradient(-45deg,var(--cb-hatch) 0 2px,transparent 2px 7px),var(--cb-hatch-bg)}
.cb-hatch-fc{border:1.5px dashed color-mix(in srgb,var(--cb-primary) 50%,transparent);background:repeating-linear-gradient(-45deg,color-mix(in srgb,var(--cb-hatch) 55%,transparent) 0 2px,transparent 2px 7px)}
.cb-lens{background:linear-gradient(180deg,var(--cb-primary-2),var(--cb-primary) 40%,var(--cb-primary-ink));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.cb-lens.is-fc{background:repeating-linear-gradient(-45deg,rgba(255,255,255,.28) 0 2px,transparent 2px 7px),linear-gradient(180deg,var(--cb-primary-2),var(--cb-primary))}
.cb-tip{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:var(--cb-shadow-pop)}
.cb-tip .is-up{color:#5ee6b4}.cb-tip .is-down{color:#ff9ea2}
.cb[data-theme="dark"] .cb-tip .is-up{color:#08775a}.cb[data-theme="dark"] .cb-tip .is-down{color:#c22d34}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.95}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;left:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-mesh-a),transparent);animation:cb-drift-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;right:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-mesh-b),transparent);animation:cb-drift-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;right:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-mesh-c),transparent);animation:cb-drift-c 22s ease-in-out infinite alternate}
@keyframes cb-drift-a{to{transform:translate3d(8vmax,6vmax,0) scale(1.08)}}
@keyframes cb-drift-b{to{transform:translate3d(-7vmax,-5vmax,0) scale(1.1)}}
@keyframes cb-drift-c{to{transform:translate3d(-6vmax,7vmax,0) scale(.92)}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-ping 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes cb-ping{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
.cb-dock-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;opacity:.74;transition:opacity .2s,background-color .2s}
.cb-dock-btn:hover,.cb-dock-btn:focus-visible,.cb-dock-btn[aria-current="page"],.cb-dock-btn[aria-expanded="true"]{opacity:1;background:rgba(255,255,255,.13)}
.cb-dock-btn:focus-visible{outline-color:var(--cb-on-dock)}
.cb-dock-btn[aria-current="page"]::after{content:'';position:absolute;right:3px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:var(--cb-mint)}
.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-dock-btn[aria-current="page"]::after{background:#fff}
.cb-tipr{position:absolute;left:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--cb-float);color:var(--cb-text);box-shadow:var(--cb-shadow-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s}
.cb-dock-btn:hover .cb-tipr,.cb-dock-btn:focus-visible .cb-tipr{opacity:1}
@media (max-width:1023.98px){
  .cb-dock-btn[aria-current="page"]::after{right:auto;left:50%;top:auto;bottom:3px;margin:0 0 0 -2.5px}
  .cb-tipr{display:none}
}
.cb-scroll{scrollbar-width:thin;scrollbar-color:var(--cb-line-2) transparent}
.cb-noscroll{scrollbar-width:none}.cb-noscroll::-webkit-scrollbar{display:none}
.cb-fade-x{-webkit-mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent);mask-image:linear-gradient(90deg,transparent,#000 14px,#000 calc(100% - 14px),transparent)}
.cb-row{transition:background-color .15s}
.cb-row:hover{background:var(--cb-surface-2)}
/* full-template pages: the info card and the page's skeleton side by side on xl */
.cb-locked{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
@media (min-width:1280px){.cb-locked{grid-template-columns:minmax(320px,1fr) minmax(0,2fr);flex:1;min-height:560px;gap:18px}}
.cb-callout{color:#f3f7f8;background:radial-gradient(110% 130% at 100% 0%,color-mix(in srgb,var(--cb-primary-2) 34%,transparent),transparent 58%),linear-gradient(140deg,var(--cb-ocean),color-mix(in srgb,var(--cb-ocean) 58%,#000))}
.cb[data-palette="mono"][data-theme="dark"] .cb-callout{background:radial-gradient(110% 130% at 100% 0%,rgba(255,255,255,.12),transparent 58%),linear-gradient(140deg,#2a2a2a,#111)}
.cb-sk{--cb-glass-2:color-mix(in srgb,var(--cb-float) 88%,transparent)}
.cb-dock-btn[data-on="true"]{opacity:1;background:rgba(255,255,255,.13)}
.cb-dock-btn[data-on="true"]::after{content:'';position:absolute;left:50%;bottom:3px;width:5px;height:5px;margin-left:-2.5px;border-radius:50%;background:var(--cb-mint)}
.cb[data-palette="mono"]:not([data-theme="dark"]) .cb-dock-btn[data-on="true"]::after{background:#fff}
@media (prefers-reduced-motion:reduce){.cb-mesh i,.cb-ping::after{animation:none}}
}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}

/* ── Ponte NAF: tokens do shadcn (hsl) seguem a paleta/tema do Corbel ───────── */
.cb{
  --background:60 5% 94%;--foreground:0 0% 7%;--card:60 14% 99%;--card-foreground:0 0% 7%;
  --popover:60 14% 99%;--popover-foreground:0 0% 7%;--primary:0 0% 7%;--primary-foreground:60 9% 97%;
  --secondary:60 4% 90%;--secondary-foreground:0 0% 7%;--muted:60 4% 90%;--muted-foreground:60 2% 33%;
  --accent:60 4% 90%;--accent-foreground:0 0% 7%;--destructive:9 62% 43%;--destructive-foreground:0 0% 100%;
  --border:60 3% 85%;--input:60 3% 80%;--ring:0 0% 7%;--radius:0.9rem;
}
.cb[data-palette="pastel"],.cb[data-palette="ocean"]{--primary:203 57% 39%;--ring:203 57% 39%;--background:200 16% 92%}
.cb[data-palette="sage"]{--primary:152 39% 30%;--ring:152 39% 30%;--background:75 10% 90%}
.cb[data-theme="dark"]{
  --background:0 0% 5%;--foreground:60 5% 93%;--card:0 0% 10%;--card-foreground:60 5% 93%;
  --popover:0 0% 11%;--popover-foreground:60 5% 93%;--primary:60 5% 93%;--primary-foreground:0 0% 7%;
  --secondary:0 0% 15%;--secondary-foreground:60 5% 93%;--muted:0 0% 14%;--muted-foreground:60 2% 66%;
  --accent:0 0% 16%;--accent-foreground:60 5% 93%;--destructive:12 82% 72%;--destructive-foreground:0 0% 7%;
  --border:0 0% 19%;--input:0 0% 22%;--ring:60 5% 93%;
}
.cb[data-theme="dark"][data-palette="pastel"],.cb[data-theme="dark"][data-palette="ocean"]{--primary:205 64% 68%;--ring:205 64% 68%;--background:204 29% 7%;--card:204 25% 13%}
.cb[data-theme="dark"][data-palette="sage"]{--primary:147 43% 69%;--ring:147 43% 69%;--background:150 20% 6%;--card:150 15% 12%}
.cb .font-cb{font-family:inherit}
/* módulos existentes (cb-legacy): cards e superfícies viram vidro do Corbel */
.cb-legacy .rounded-xl.border.bg-card,.cb-legacy .rounded-lg.border.bg-card{border-radius:22px;border-color:transparent;background:var(--cb-glass);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow);backdrop-filter:blur(12px)}
.cb-legacy .bg-white{background-color:var(--cb-float)}
.cb-legacy :is(.bg-gray-50,.bg-slate-50,.bg-gray-100,.bg-slate-100){background-color:var(--cb-well)}
.cb-legacy :is(.text-gray-900,.text-slate-900,.text-gray-800,.text-slate-800){color:var(--cb-text)}
.cb-legacy :is(.text-gray-600,.text-slate-600,.text-gray-500,.text-slate-500,.text-gray-700,.text-slate-700){color:var(--cb-muted)}
.cb-legacy :is(.border-gray-200,.border-slate-200,.border-gray-100,.border-slate-100){border-color:var(--cb-line)}
.cb[data-theme="dark"] .cb-legacy :is(.dark\:bg-gray-900,.dark\:bg-gray-950,.dark\:bg-slate-900,.dark\:bg-slate-950){background-color:var(--cb-float)}
.cb[data-theme="dark"] .cb-legacy :is(.dark\:bg-gray-800,.dark\:bg-slate-800){background-color:var(--cb-well)}
.cb[data-theme="dark"] .cb-legacy :is(.dark\:border-gray-800,.dark\:border-gray-700,.dark\:border-slate-800){border-color:var(--cb-line)}
.cb[data-theme="dark"] .cb-legacy :is(.dark\:text-white,.dark\:text-gray-100,.dark\:text-gray-200){color:var(--cb-text)}
.cb[data-theme="dark"] .cb-legacy :is(.dark\:text-gray-400,.dark\:text-gray-300){color:var(--cb-muted)}
.cb-legacy table thead tr{background:var(--cb-surface-2)}
.cb-legacy [role="tablist"]{border-radius:999px}
.cb[data-theme="dark"] .cb-legacy :is(.from-white,.from-slate-50,.from-gray-50,.from-slate-100,.from-gray-100,.from-zinc-50){background-image:none;background-color:var(--cb-well)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-white/"],.bg-slate-200,.bg-gray-200){background-color:var(--cb-well)}
.cb[data-theme="dark"] .cb-legacy :is(.text-black,.text-gray-950,.text-slate-950){color:var(--cb-text)}
.cb[data-theme="dark"] .cb-legacy :is(.text-gray-400,.text-slate-400){color:var(--cb-muted)}
.cb[data-theme="dark"] .cb-legacy :is(.border-white,.border-gray-300,.border-slate-300,[class*="border-white/"]){border-color:var(--cb-line)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-blue-50/"],[class*="bg-blue-100/"]){background-color:rgba(59,130,246,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-sky-50/"],[class*="bg-sky-100/"]){background-color:rgba(14,165,233,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-cyan-50/"],[class*="bg-cyan-100/"]){background-color:rgba(6,182,212,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-green-50/"],[class*="bg-green-100/"]){background-color:rgba(34,197,94,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-emerald-50/"],[class*="bg-emerald-100/"]){background-color:rgba(16,185,129,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-amber-50/"],[class*="bg-amber-100/"]){background-color:rgba(245,158,11,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-yellow-50/"],[class*="bg-yellow-100/"]){background-color:rgba(234,179,8,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-orange-50/"],[class*="bg-orange-100/"]){background-color:rgba(249,115,22,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-red-50/"],[class*="bg-red-100/"]){background-color:rgba(239,68,68,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-purple-50/"],[class*="bg-purple-100/"]){background-color:rgba(168,85,247,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-indigo-50/"],[class*="bg-indigo-100/"]){background-color:rgba(99,102,241,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-slate-50/"],[class*="bg-slate-100/"]){background-color:rgba(148,163,184,.12)}
.cb[data-theme="dark"] .cb-legacy :is([class*="bg-gray-50/"],[class*="bg-gray-100/"]){background-color:rgba(156,163,175,.12)}
/* borda padrão segue o tema (o padrão do Tailwind é cinza claro e vira linha branca no escuro); especificidade zero para não vencer cores explícitas */
:where(.cb) :where(*,::before,::after){border-color:hsl(var(--border))}
/* hover dos módulos antigos: nada de fundo branco por cima do tema */
.cb-legacy :is(.hover\:bg-white,.hover\:bg-gray-50,.hover\:bg-gray-100,.hover\:bg-slate-50,.hover\:bg-slate-100):hover{background-color:var(--cb-well)}
.cb[data-theme="dark"] .cb-legacy :is(.dark\:hover\:bg-gray-800,.dark\:hover\:bg-gray-700,.dark\:hover\:bg-slate-800,.dark\:hover\:bg-gray-900):hover{background-color:var(--cb-well)}
.cb[data-theme="dark"] .cb-legacy .divide-gray-200>:not([hidden])~:not([hidden]),.cb[data-theme="dark"] .cb-legacy .divide-gray-100>:not([hidden])~:not([hidden]){border-color:var(--cb-line)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-blue-50,.hover\:bg-blue-100):hover{background-color:rgba(59,130,246,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-sky-50,.hover\:bg-sky-100):hover{background-color:rgba(14,165,233,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-cyan-50,.hover\:bg-cyan-100):hover{background-color:rgba(6,182,212,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-green-50,.hover\:bg-green-100):hover{background-color:rgba(34,197,94,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-emerald-50,.hover\:bg-emerald-100):hover{background-color:rgba(16,185,129,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-amber-50,.hover\:bg-amber-100):hover{background-color:rgba(245,158,11,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-yellow-50,.hover\:bg-yellow-100):hover{background-color:rgba(234,179,8,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-orange-50,.hover\:bg-orange-100):hover{background-color:rgba(249,115,22,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-red-50,.hover\:bg-red-100):hover{background-color:rgba(239,68,68,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-purple-50,.hover\:bg-purple-100):hover{background-color:rgba(168,85,247,.16)}
.cb[data-theme="dark"] .cb-legacy :is(.hover\:bg-indigo-50,.hover\:bg-indigo-100):hover{background-color:rgba(99,102,241,.16)}
/* modo escuro: tons pastel dos módulos antigos viram tinta translúcida legível */
.cb[data-theme="dark"] .cb-legacy :is(.bg-blue-50,.bg-blue-100){background-color:rgba(59,130,246,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-blue-200{background-color:rgba(59,130,246,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-blue-600,.text-blue-700,.text-blue-800,.text-blue-900){color:#93c5fd}
.cb[data-theme="dark"] .cb-legacy :is(.border-blue-100,.border-blue-200,.border-blue-300){border-color:rgba(59,130,246,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-blue-50,.from-blue-100){background-image:none;background-color:rgba(59,130,246,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-sky-50,.bg-sky-100){background-color:rgba(14,165,233,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-sky-200{background-color:rgba(14,165,233,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-sky-600,.text-sky-700,.text-sky-800,.text-sky-900){color:#7dd3fc}
.cb[data-theme="dark"] .cb-legacy :is(.border-sky-100,.border-sky-200,.border-sky-300){border-color:rgba(14,165,233,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-sky-50,.from-sky-100){background-image:none;background-color:rgba(14,165,233,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-cyan-50,.bg-cyan-100){background-color:rgba(6,182,212,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-cyan-200{background-color:rgba(6,182,212,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-cyan-600,.text-cyan-700,.text-cyan-800,.text-cyan-900){color:#67e8f9}
.cb[data-theme="dark"] .cb-legacy :is(.border-cyan-100,.border-cyan-200,.border-cyan-300){border-color:rgba(6,182,212,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-cyan-50,.from-cyan-100){background-image:none;background-color:rgba(6,182,212,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-teal-50,.bg-teal-100){background-color:rgba(20,184,166,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-teal-200{background-color:rgba(20,184,166,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-teal-600,.text-teal-700,.text-teal-800,.text-teal-900){color:#5eead4}
.cb[data-theme="dark"] .cb-legacy :is(.border-teal-100,.border-teal-200,.border-teal-300){border-color:rgba(20,184,166,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-teal-50,.from-teal-100){background-image:none;background-color:rgba(20,184,166,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-green-50,.bg-green-100){background-color:rgba(34,197,94,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-green-200{background-color:rgba(34,197,94,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-green-600,.text-green-700,.text-green-800,.text-green-900){color:#86efac}
.cb[data-theme="dark"] .cb-legacy :is(.border-green-100,.border-green-200,.border-green-300){border-color:rgba(34,197,94,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-green-50,.from-green-100){background-image:none;background-color:rgba(34,197,94,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-emerald-50,.bg-emerald-100){background-color:rgba(16,185,129,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-emerald-200{background-color:rgba(16,185,129,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-emerald-600,.text-emerald-700,.text-emerald-800,.text-emerald-900){color:#6ee7b7}
.cb[data-theme="dark"] .cb-legacy :is(.border-emerald-100,.border-emerald-200,.border-emerald-300){border-color:rgba(16,185,129,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-emerald-50,.from-emerald-100){background-image:none;background-color:rgba(16,185,129,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-lime-50,.bg-lime-100){background-color:rgba(132,204,22,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-lime-200{background-color:rgba(132,204,22,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-lime-600,.text-lime-700,.text-lime-800,.text-lime-900){color:#bef264}
.cb[data-theme="dark"] .cb-legacy :is(.border-lime-100,.border-lime-200,.border-lime-300){border-color:rgba(132,204,22,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-lime-50,.from-lime-100){background-image:none;background-color:rgba(132,204,22,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-yellow-50,.bg-yellow-100){background-color:rgba(234,179,8,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-yellow-200{background-color:rgba(234,179,8,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-yellow-600,.text-yellow-700,.text-yellow-800,.text-yellow-900){color:#fde047}
.cb[data-theme="dark"] .cb-legacy :is(.border-yellow-100,.border-yellow-200,.border-yellow-300){border-color:rgba(234,179,8,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-yellow-50,.from-yellow-100){background-image:none;background-color:rgba(234,179,8,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-amber-50,.bg-amber-100){background-color:rgba(245,158,11,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-amber-200{background-color:rgba(245,158,11,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-amber-600,.text-amber-700,.text-amber-800,.text-amber-900){color:#fcd34d}
.cb[data-theme="dark"] .cb-legacy :is(.border-amber-100,.border-amber-200,.border-amber-300){border-color:rgba(245,158,11,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-amber-50,.from-amber-100){background-image:none;background-color:rgba(245,158,11,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-orange-50,.bg-orange-100){background-color:rgba(249,115,22,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-orange-200{background-color:rgba(249,115,22,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-orange-600,.text-orange-700,.text-orange-800,.text-orange-900){color:#fdba74}
.cb[data-theme="dark"] .cb-legacy :is(.border-orange-100,.border-orange-200,.border-orange-300){border-color:rgba(249,115,22,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-orange-50,.from-orange-100){background-image:none;background-color:rgba(249,115,22,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-red-50,.bg-red-100){background-color:rgba(239,68,68,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-red-200{background-color:rgba(239,68,68,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-red-600,.text-red-700,.text-red-800,.text-red-900){color:#fca5a5}
.cb[data-theme="dark"] .cb-legacy :is(.border-red-100,.border-red-200,.border-red-300){border-color:rgba(239,68,68,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-red-50,.from-red-100){background-image:none;background-color:rgba(239,68,68,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-rose-50,.bg-rose-100){background-color:rgba(244,63,94,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-rose-200{background-color:rgba(244,63,94,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-rose-600,.text-rose-700,.text-rose-800,.text-rose-900){color:#fda4af}
.cb[data-theme="dark"] .cb-legacy :is(.border-rose-100,.border-rose-200,.border-rose-300){border-color:rgba(244,63,94,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-rose-50,.from-rose-100){background-image:none;background-color:rgba(244,63,94,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-pink-50,.bg-pink-100){background-color:rgba(236,72,153,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-pink-200{background-color:rgba(236,72,153,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-pink-600,.text-pink-700,.text-pink-800,.text-pink-900){color:#f9a8d4}
.cb[data-theme="dark"] .cb-legacy :is(.border-pink-100,.border-pink-200,.border-pink-300){border-color:rgba(236,72,153,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-pink-50,.from-pink-100){background-image:none;background-color:rgba(236,72,153,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-purple-50,.bg-purple-100){background-color:rgba(168,85,247,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-purple-200{background-color:rgba(168,85,247,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-purple-600,.text-purple-700,.text-purple-800,.text-purple-900){color:#d8b4fe}
.cb[data-theme="dark"] .cb-legacy :is(.border-purple-100,.border-purple-200,.border-purple-300){border-color:rgba(168,85,247,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-purple-50,.from-purple-100){background-image:none;background-color:rgba(168,85,247,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-violet-50,.bg-violet-100){background-color:rgba(139,92,246,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-violet-200{background-color:rgba(139,92,246,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-violet-600,.text-violet-700,.text-violet-800,.text-violet-900){color:#c4b5fd}
.cb[data-theme="dark"] .cb-legacy :is(.border-violet-100,.border-violet-200,.border-violet-300){border-color:rgba(139,92,246,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-violet-50,.from-violet-100){background-image:none;background-color:rgba(139,92,246,.12)}
.cb[data-theme="dark"] .cb-legacy :is(.bg-indigo-50,.bg-indigo-100){background-color:rgba(99,102,241,.12)}
.cb[data-theme="dark"] .cb-legacy .bg-indigo-200{background-color:rgba(99,102,241,.22)}
.cb[data-theme="dark"] .cb-legacy :is(.text-indigo-600,.text-indigo-700,.text-indigo-800,.text-indigo-900){color:#a5b4fc}
.cb[data-theme="dark"] .cb-legacy :is(.border-indigo-100,.border-indigo-200,.border-indigo-300){border-color:rgba(99,102,241,.32)}
.cb[data-theme="dark"] .cb-legacy :is(.from-indigo-50,.from-indigo-100){background-image:none;background-color:rgba(99,102,241,.12)}
`
