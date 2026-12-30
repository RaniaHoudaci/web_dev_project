
(() => {
  const API = (window.SEAFINDER_API || "").replace(/\/$/, "");
  const app = document.getElementById("fish-guide");
  if (!app) return;
  app.classList.add("fg");
  const MONTHS = ["J","F","M","A","M","J","J","A","S","O","N","D"];
  const SEASON_MONTHS = {
    spring:[2,3,4], summer:[5,6,7], autumn:[8,9,10], fall:[8,9,10], winter:[11,0,1],
    "all year":[0,1,2,3,4,5,6,7,8,9,10,11], "year-round":[0,1,2,3,4,5,6,7,8,9,10,11]
  };

  /* ---------- fallback data (same ids as the database) ---------- */
  const FALLBACK = [
    {id:1,name:"European Seabass",cutout:true,img:"img/fish/1.png",sci:"Dicentrarchus labrax",ar:"القاروص",fr:"Loup / Bar",type:"bass",
     size:"30–70 cm",habitat:"Rocky coast, river mouths",bait:"Live shrimp, sardine, lures",when:"Dawn and dusk",season:"Autumn, Winter",
     tips:["Fish at dawn or dusk near rocks and river mouths.","Use live shrimp, sardine or a small lure.","Work the bait slowly; bass strike when it moves naturally."]},
    {id:2,name:"Gilthead Seabream",cutout:true,img:"img/fish/2.png",sci:"Sparus aurata",ar:"الدنيس",fr:"Dorade royale",type:"bream",
     size:"25–50 cm",habitat:"Rocks, sandy bottoms",bait:"Mussels, crab, shrimp",when:"Early morning",season:"Spring, Autumn",
     tips:["Look for rocks and the edge where rock meets sand.","Use a small hook with mussel, crab or shrimp.","Be patient. Bites are often light, so stay alert."]},
    {id:3,name:"Red Mullet",cutout:true,img:"img/fish/3.png",sci:"Mullus barbatus",ar:"سلطان إبراهيم",fr:"Rouget de vase",type:"mullet",
     size:"15–25 cm",habitat:"Sandy and muddy bottoms",bait:"Worms, small shrimp",when:"Calm days",season:"Summer, Autumn",
     tips:["Fish close to the bottom over sand or mud.","Use small hooks with worms or tiny shrimp.","Keep your line light; mullet nibble gently."]},
    {id:4,name:"Atlantic Bonito",cutout:true,img:"img/fish/4.png",credit:"Illustration © 1998 Diane Rome Peebles",sci:"Sarda sarda",ar:"البونيت",fr:"Bonite à dos rayé",type:"bonito",
     size:"40–70 cm",habitat:"Open water, near the surface",bait:"Shiny lures, small fish",when:"Warm months",season:"Summer, Autumn",
     tips:["Watch for birds and splashes: bonito hunt in schools.","Cast a shiny metal lure and retrieve fast.","Hold the rod firmly; the first run is powerful."]},
    {id:5,name:"Dusky Grouper",credit:"Diego Delso, Wikimedia Commons, CC BY-SA 4.0",sci:"Epinephelus marginatus",ar:"الناجل / الميرو",fr:"Mérou brun",type:"grouper",
     size:"50–100 cm",habitat:"Deep rocky caves",bait:"Not targeted (protected)",when:"All year",season:"All year",is_protected:true,
     tips:["This species is protected. Do not keep it.","If hooked by accident, handle it gently and wet your hands.","Release it quickly and report the sighting if you can."]},
    {id:6,name:"Sardine",cutout:true,img:"img/fish/6.png",sci:"Sardina pilchardus",ar:"السردين",fr:"Sardine",type:"sardine",
     size:"12–20 cm",habitat:"Open water, in big schools",bait:"Tiny hooks, bread dough",when:"Evening, at the harbour",season:"Spring, Summer, Autumn",
     tips:["Look for schools near harbours and the surface.","Use a sabiki rig or tiny hooks with bread dough.","Keep them cool and fresh once caught."]}
  ];

  /* ---------- API layer ---------- */
  async function getJSON(path) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 4000);
    try {
      const r = await fetch(API + path, {signal: ctl.signal});
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  // Map any backend field names to what the UI needs. Adjust ONLY here if your model differs.
  function normalize(raw) {
    const f = raw.fish || raw;                        // /zones/{id}/fish nests the fish...
    const z = raw;                                    // ...and puts abundance/season next to it
    const fb = FALLBACK.find(x => x.id === (f.id ?? raw.fish_id)) || {};
    return {
      ...fb,
      id: f.id ?? raw.fish_id ?? fb.id,
      name: f.name ?? f.common_name ?? f.name_en ?? fb.name ?? "Unknown",
      sci: f.scientific_name ?? f.sci ?? fb.sci ?? "",
      ar: f.name_ar ?? fb.ar ?? "",
      fr: f.name_fr ?? fb.fr ?? "",
      is_protected: Boolean(f.is_protected ?? fb.is_protected),
      size: f.size ?? fb.size ?? "—",
      habitat: f.habitat ?? fb.habitat ?? "—",
      bait: f.bait ?? fb.bait ?? "—",
      when: f.best_time ?? fb.when ?? "—",
      season: z.season ?? f.season ?? fb.season ?? "",
      abundance: z.abundance ?? null,
      tips: f.tips ?? fb.tips ?? [],
      // real photo: from the API (image_url) or from the local folder img/fish/<id>.jpg
      img: f.image_url ?? fb.img ?? `img/fish/${f.id ?? fb.id}.jpg`,
      cutout: f.cutout ?? fb.cutout ?? false,           // transparent PNG → real volume made of stacked layers
      credit: f.image_credit ?? fb.credit ?? "",
      model: f.model_url ?? fb.model ?? "",          // optional real 3D model (.glb), e.g. "img/fish/2.glb"
      type: fb.type ?? "bream"
    };
  }

  async function loadAll(zoneId) {
    try {
      const data = zoneId ? await getJSON(`/api/zones/${zoneId}/fish`) : await getJSON("/api/fish");
      if (Array.isArray(data) && data.length) {
        return data.map(normalize);
      }
    } catch (e) { /* offline → fallback */ }
    return FALLBACK.map(normalize);
  }
  async function loadOne(id, zoneId) {
    const list = await loadAll(zoneId);
    return list.find(f => String(f.id) === String(id)) || (await loadAll()).find(f => String(f.id) === String(id));
  }

  /* ---------- hand-drawn fish SVG (head on the left) ---------- */
  const PROFILE = { // h = half body height, t = tail base x, th = tail half spread
    bream:{h:40,t:168,th:26}, bass:{h:30,t:172,th:24}, mullet:{h:26,t:172,th:22},
    bonito:{h:28,t:170,th:30}, grouper:{h:42,t:166,th:24}, sardine:{h:20,t:176,th:22}
  };
  function fishSVG(type) {
    const p = PROFILE[type] || PROFILE.bream, {h, t, th} = p, y = 55;
    const body = `M18,${y} C40,${y-h*1.3} ${t-60},${y-h} ${t},${y-h*.25} L${t},${y+h*.25} C${t-60},${y+h} 40,${y+h*1.3} 18,${y} Z`;
    const tail = `M${t-2},${y} L${t+36},${y-th} Q${t+24},${y} ${t+36},${y+th} Z`;
    const top = y - h*.95;
    let dorsal = `<path class="fg-line fg-fin" d="M${t-95},${top+6} Q${t-70},${top-22} ${t-28},${top+10}"/>`;
    if (type === "bass") dorsal = `<path class="fg-line fg-fin" d="M${t-100},${top+6} l8,-14 l8,12 l8,-14 l8,12 l8,-14 l8,12 l8,-10"/>`;
    if (type === "mullet" || type === "bonito")
      dorsal = `<path class="fg-line fg-fin" d="M${t-100},${top+4} L${t-86},${top-18} L${t-72},${top+4}"/><path class="fg-line fg-fin" d="M${t-52},${top+4} Q${t-40},${top-12} ${t-26},${top+6}"/>`;
    const belly = `<path class="fg-line fg-fin" d="M${t-85},${y+h*.85} L${t-72},${y+h+14} L${t-52},${y+h*.8}"/>`;
    const eye = `<circle class="fg-solid" cx="${type==="sardine"?36:44}" cy="${y-6}" r="${type==="grouper"?5:4}"/>`;
    const gill = `<path class="fg-thin" d="M${t-110},${y-h*.55} Q${t-98},${y} ${t-110},${y+h*.55}"/>`;
    let deco = "";
    if (type === "bream") deco = `<path class="fg-thin" d="M60,${y-22} Q80,${y-34} 108,${y-26}"/>` + [0,1,2].map(i=>`<circle class="fg-solid" cx="${96+i*13}" cy="${y+(i%2?4:-4)}" r="2.6"/>`).join("");
    if (type === "bass") deco = `<path class="fg-thin" d="M70,${y} L${t-14},${y}"/>` + [0,1,2,3].map(i=>`<path class="fg-thin" d="M${60+i*3},${y-26+i*2} v6"/>`).join("");
    if (type === "mullet") deco = `<path class="fg-thin" d="M36,${y+4} q-8,12 -12,16 M38,${y+6} q-4,12 -10,18"/><path class="fg-thin" d="M70,${y-4} L${t-14},${y-4}"/>`;
    if (type === "bonito") deco = [0,1,2,3,4,5].map(i=>`<path class="fg-thin" d="M${86+i*14},${y-24} l8,18"/>`).join("") + `<path class="fg-thin" d="M90,${y+4} L${t-6},${y+4}"/>`;
    if (type === "grouper") deco = [[84,y-14],[102,y+2],[120,y-10],[96,y+18],[132,y+10],[72,y+6],[150,y-4]].map(([cx,cy])=>`<circle class="fg-solid" cx="${cx}" cy="${cy}" r="3.2"/>`).join("");
    if (type === "sardine") deco = `<path class="fg-thin" d="M44,${y+2} L${t-8},${y+2}"/>` + [0,1,2,3,4,5,6].map(i=>`<circle class="fg-thin" cx="${60+i*15}" cy="${y-8+(i%2)*3}" r="3.2"/>`).join("");
    return `<svg class="fg-fish" viewBox="0 0 230 110" role="img" aria-hidden="true">
      <g class="fg-tail"><path class="fg-line fg-fin" d="${tail}"/></g>
      ${dorsal}${belly}
      <path class="fg-line fg-body" d="${body}"/>
      ${gill}${deco}${eye}
    </svg>`;
  }

  /* ---------- interactive behaviour: tilt on hover, spin on click, drag on the big fish ---------- */
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function bubbles(stage, n = 5) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const b = document.createElement("span");
      const s = 6 + Math.random() * 10;
      b.className = "fg-bubble";
      b.style.cssText = `width:${s}px;height:${s}px;left:${20 + Math.random() * 60}%;bottom:${10 + Math.random() * 25}%;animation-delay:${i * 70}ms`;
      stage.appendChild(b);
      setTimeout(() => b.remove(), 1400);
    }
  }

  function makeInteractive(stage, {drag = false} = {}) {
    const tilt = stage.querySelector(".fg-tilt");
    const spin = stage.querySelector(".fg-spin");
    let angle = 0, vel = 0, dragging = false, lastX = 0, raf = 0, spinning = false;

    const setSpin = a => { spin.style.transform = `rotateY(${a}deg)`; };

    // 1) follow the pointer (mouse or finger): fish turns toward the cursor
    const move = e => {
      if (dragging) return;
      const r = stage.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - .5;
      const dy = (e.clientY - r.top) / r.height - .5;
      stage.style.setProperty("--fg-gx", `${(dx + .5) * 100}%`);
      stage.style.setProperty("--fg-gy", `${(dy + .5) * 100}%`);
      tilt.style.setProperty("--fg-ry", `${dx * 70}deg`);
      tilt.style.setProperty("--fg-rx", `${-dy * 40}deg`);
      tilt.style.setProperty("--fg-rz", `${dx * -10}deg`);
    };
    const reset = () => {
      tilt.style.setProperty("--fg-ry", "0deg"); tilt.style.setProperty("--fg-rx", "0deg"); tilt.style.setProperty("--fg-rz", "0deg");
    };
    if (!reduced) {
      stage.addEventListener("pointermove", move);
      stage.addEventListener("pointerleave", reset);
    }

    // 2) click / tap = full 360° flip + bubbles
    const flip = () => {
      if (spinning || reduced) return;
      spinning = true;
      const a0 = angle;
      const anim = spin.animate(
        [{transform: `rotateY(${a0}deg)`}, {transform: `rotateY(${a0 + 360}deg)`}],
        {duration: 750, easing: "cubic-bezier(.3,1.4,.5,1)"});
      anim.onfinish = () => { spinning = false; };
      bubbles(stage);
    };

    if (!drag) { stage.addEventListener("click", flip); return; }

    // 3) big fish: drag to spin it freely, with inertia
    const loop = () => {
      if (!dragging) {
        angle += vel; vel *= .95; setSpin(angle);
        if (Math.abs(vel) < .15) { vel = 0; return; }
      }
      raf = requestAnimationFrame(loop);
    };
    stage.addEventListener("pointerdown", e => {
      dragging = true; lastX = e.clientX; vel = 0; stage.classList.add("fg-dragging");
      stage.setPointerCapture(e.pointerId); cancelAnimationFrame(raf);
    });
    stage.addEventListener("pointermove", e => {
      if (!dragging) return;
      const d = e.clientX - lastX; lastX = e.clientX;
      angle += d * .9; vel = d * .9; setSpin(angle);
    });
    const up = () => {
      if (!dragging) return;
      dragging = false; stage.classList.remove("fg-dragging");
      if (Math.abs(vel) < 1) { bubbles(stage, 3); vel = 14; }   // a simple tap → kick it into a spin
      raf = requestAnimationFrame(loop);
    };
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    stage.addEventListener("dblclick", () => { cancelAnimationFrame(raf); vel = 0; angle = 0; spin.style.transition = "transform .5s"; setSpin(0); setTimeout(() => spin.style.transition = "", 520); });
  }

  // The photo is built as a thick 3D slab (front, mirrored back, 4 sides) so it has real depth when it turns.
  // If the species has a .glb model it is shown with <model-viewer> instead (detail page).
  // If the photo file is missing, the hand-drawn fish stays as a fallback.
  let mvLoaded = false;
  function loadModelViewer() {
    if (mvLoaded) return; mvLoaded = true;
    const sc = document.createElement("script");
    sc.type = "module";
    sc.src = "https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js";
    document.head.appendChild(sc);
  }
  const stageHTML = (f, big = false) => {
    if (big && f.model) {
      loadModelViewer();
      return `<div class="fg-stage fg-big fg-model"><model-viewer src="${esc(f.model)}" alt="${esc(f.name)} 3D model"
        camera-controls auto-rotate auto-rotate-delay="0" interaction-prompt="none" shadow-intensity="1" exposure="1.1"
        style="width:100%;height:300px;background:transparent"></model-viewer>
        <div class="fg-hint">drag to rotate · scroll to zoom</div></div>`;
    }
    const src = esc(f.img), alt = esc(f.name);
    const L = big ? 18 : 9;                               // number of stacked layers for cutouts
    const layers = Array.from({length: L}, (_, i) => {
      const k = i / (L - 1);                              // 0 = back, 1 = front
      const last = i === L - 1;
      return `<img class="fg-layer" src="${src}" alt="${last ? alt : ""}" draggable="false"
        style="transform:translateZ(calc(var(--fg-depth) * ${(k - .5).toFixed(3)}));filter:brightness(${(.55 + .45 * k).toFixed(2)})"
        ${last ? `onload="const p=this.closest('.fg-photo');p.style.aspectRatio=this.naturalWidth+'/'+this.naturalHeight;p.classList.add('fg-ok')" onerror="this.closest('.fg-photo').remove()"` : ""}>`;
    }).join("");
    if (f.cutout) return `
    <div class="fg-stage${big ? " fg-big" : ""}" ${big ? 'aria-label="Drag to rotate the fish"' : ""}>
      <div class="fg-tilt"><div class="fg-spin"><div class="fg-float">
        <div class="fg-photo fg-cutout"><div class="fg-slab">${layers}</div></div>
        ${fishSVG(f.type)}
      </div></div></div>
      <div class="fg-shadow"></div>
      ${big ? '<div class="fg-hint">drag to spin · double-click to reset</div>' : ""}
    </div>`;
    return `
    <div class="fg-stage${big ? " fg-big" : ""}" ${big ? 'aria-label="Drag to rotate the fish"' : ""}>
      <div class="fg-tilt"><div class="fg-spin"><div class="fg-float">
        <div class="fg-photo"><div class="fg-slab">
          <div class="fg-face fg-front"><img src="${src}" alt="${alt}" draggable="false"
            onload="this.closest('.fg-photo').classList.add('fg-ok')" onerror="this.closest('.fg-photo').remove()"></div>
          <div class="fg-face fg-back"><img src="${src}" alt="" draggable="false"></div>
          <i class="fg-side fg-r"></i><i class="fg-side fg-l"></i><i class="fg-side fg-t"></i><i class="fg-side fg-b"></i>
        </div></div>
        ${fishSVG(f.type)}
      </div></div></div>
      <div class="fg-shadow"></div>
      ${big ? '<div class="fg-hint">drag to spin · double-click to reset</div>' : ""}
    </div>`;
  };

  /* ---------- views ---------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const qs = () => new URLSearchParams(location.search);
  const zoneParam = () => qs().get("zone");
  const withZone = h => zoneParam() ? `${location.pathname}?zone=${encodeURIComponent(zoneParam())}${h}` : h;

  async function guideView() {
    app.innerHTML = `<h1 class="fg-fg-title">Fish guide</h1><p class="fg-sub"><p>Explore which species you can catch on the Algerian coast!</p>
      <div class="fg-empty">Loading fish…</div>`;
    const zone = zoneParam();
    const fish = await loadAll(zone);
    let filter = "all", text = "";

    app.innerHTML = `<h1 class="fg-fg-title">Species guide</h1>
      <p class="fg-sub">Learn what you might catch on the Algerian coast!</p>
      ${zone ? `<div class="fg-zone-note">Showing fish found at beach #${esc(zone)}. <a href="${location.pathname}#guide">See all species</a></div>` : ""}
      <div class="fg-toolbar">
        <button class="fg-pill fg-active" data-f="all">All</button>
        <button class="fg-pill" data-f="free">Catchable</button>
        <button class="fg-pill" data-f="protected">Protected</button>
        <input class="fg-search" type="search" placeholder="Search (bass, دنيس, rouget…)" aria-label="Search species">
      </div>
      <div class="fg-grid"></div>
      <p class="fg-note" style="margin-top:24px">Indicative information only. Always check local rules, size limits and closed seasons.</p>`;

    const grid = app.querySelector(".fg-grid");
    const draw = () => {
      const q = text.trim().toLowerCase();
      const list = fish.filter(f =>
        (filter === "all" || (filter === "protected") === f.is_protected) &&
        (!q || [f.name, f.sci, f.ar, f.fr].join(" ").toLowerCase().includes(q)));
      grid.innerHTML = list.length ? list.map((f, i) => `
        <article class="card fg-card" tabindex="0" data-id="${f.id}" style="animation-delay:${i * 60}ms">
          ${f.is_protected ? '<span class="fg-badge">Protected</span>' : ""}
          ${stageHTML(f)}
          <div>
            <h3>${esc(f.name)}</h3>
            <div class="fg-sci">${esc(f.sci)} · <span class="fg-ar">${esc(f.ar)}</span></div>
            <dl>
              <dt>Size</dt><dd>${esc(f.size)}</dd>
              <dt>Bait</dt><dd>${esc(f.bait)}</dd>
              <dt>Where</dt><dd>${esc(f.habitat)}</dd>
            </dl>
          </div>
          <a class="fg-pill fg-solid fg-more" href="${withZone("#fish-" + f.id)}">Learn more →</a>
        </article>`).join("") : `<div class="fg-empty">No species match your search.</div>`;
      grid.querySelectorAll(".fg-stage").forEach(s => makeInteractive(s));
      grid.querySelectorAll(".fg-card").forEach(c => {
        const go = () => (location.hash = `#fish-${c.dataset.id}`);
        c.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
        // clicking the card text/button opens details; clicking the fish only flips it
        c.addEventListener("click", e => { if (!e.target.closest(".fg-stage") && !e.target.closest("a")) go(); });
      });
    };
    app.querySelectorAll("[data-f]").forEach(b => b.addEventListener("click", () => {
      filter = b.dataset.f;
      app.querySelectorAll("[data-f]").forEach(x => x.classList.toggle("fg-active", x === b));
      draw();
     
    }));
    app.querySelector(".fg-search").addEventListener("input", e => { text = e.target.value; draw(); });
    draw();
    startSea(); 
  }




  function monthsOn(season) {
    const set = new Set();
    String(season || "").toLowerCase().split(/[,/&]| and /).forEach(part => {
      const k = part.trim();
      (SEASON_MONTHS[k] || []).forEach(m => set.add(m));
    });
    return set;
  }

  
  
  
  
  
  
  
  
  
  async function detailView(id) {
    app.innerHTML = `<a class="fg-pill fg-solid fg-backlink" href="${withZone("#guide")}">← Species guide</a><div class="fg-empty">Loading…</div>`;
    const f = await loadOne(id, zoneParam());
    if (!f) { app.innerHTML = `<a class="fg-pill fg-solid fg-backlink" href="#guide">← Species guide</a><div class="fg-empty">Species not found.</div>`; return; }
    const on = monthsOn(f.season);
    const level = {low:1, medium:2, high:3}[String(f.abundance).toLowerCase()] ?? (Number(f.abundance) || 0);

    app.innerHTML = `<a class="fg-pill fg-solid fg-backlink" href="${withZone("#guide")}">← Species guide</a>
      <section class="fg-detail">
        <div>
          ${stageHTML(f, true)}
          <p class="fg-note" style="margin-top:14px">${f.is_protected
            ? "This species is protected. Never keep it."
            : "Found along the Algerian coast. Check the species list for your beach on the home screen."}
            ${f.credit ? `<br><small>Image: ${esc(f.credit)}</small>` : ""}</p>
        </div>
        <div>
          <h1 class="fg-fg-title">${esc(f.name)}</h1>
          <div class="fg-sub" style="margin:2px 0 0;font-style:italic">${esc(f.sci)}</div>
          <div class="fg-names">
            ${f.ar ? `<span class="fg-pill fg-ar">${esc(f.ar)}</span>` : ""}
            ${f.fr ? `<span class="fg-pill">${esc(f.fr)}</span>` : ""}
            ${f.is_protected ? `<span class="fg-pill" style="background:var(--fg-warn);color:#fff;border-color:var(--fg-warn)">Protected</span>` : ""}
          </div>
          <div class="fg-stats">
            <div class="fg-stat"><small>Size</small><b>${esc(f.size)}</b></div>
            <div class="fg-stat"><small>Habitat</small><b>${esc(f.habitat)}</b></div>
            <div class="fg-stat"><small>Bait</small><b>${esc(f.bait)}</b></div>
          </div>
          <h2>${f.is_protected ? "If you meet it" : "How to fish it"}</h2>
          <ol class="fg-steps">${f.tips.map((t, i) => `<li><span class="fg-n">${i + 1}</span><span>${esc(t)}</span></li>`).join("")}</ol>
          <div class="fg-season">
            <h2 style="margin:0">Season</h2>
            <div class="fg-months">${MONTHS.map((m, i) => `<span class="${on.has(i) ? "fg-on" : ""}" title="${esc(f.season)}">${m}</span>`).join("")}</div>
            ${f.abundance != null ? `<div class="fg-abund">Abundance here: ${[1,2,3].map(n => `<i class="${n <= level ? "fg-f" : ""}"></i>`).join("")} <span>${esc(f.abundance)}</span></div>` : ""}
          </div>
          <p class="fg-note ${f.is_protected ? "fg-warn" : ""}">Indicative information only. Always check local rules, size limits and closed seasons.</p>
        </div>
      </section>`;
    makeInteractive(app.querySelector(".fg-stage"), {drag: true});
  }

  
  
  
  
  
  
  /* ---------- ambient school: the real fish swim behind the page and flee from the mouse  */
  function startSea() {
    if (reduced || app.querySelector(".fg-sea")) return;
    const sea = document.createElement("div");
    sea.className = "fg-sea";
    app.prepend(sea);                                // swims inside the fish section only
    const W = () => app.clientWidth, H = () => app.clientHeight;
    let mx = -999, my = -999;
    addEventListener("pointermove", e => { const r = app.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });

    const swimmers = [1, 2, 3, 4, 6, 1, 3].map(id => {
      const img = new Image();
      img.src = `img/fish/${id}.png`;                // only the transparent cutouts swim
      img.className = "fg-swimmer";
      img.draggable = false;
      const size = 70 + Math.random() * 80;
      img.style.width = size + "px";
      const dir = Math.random() < .5 ? -1 : 1;
      const f = {img, size, x: Math.random() * W(), y: 40 + Math.random() * Math.max(200, H() - 160),
                 base: dir * (.35 + Math.random() * .7), vx: 0, vy: 0, t: Math.random() * 10};
      f.vx = f.base;
      img.onload = () => sea.appendChild(img);       // missing file = that fish simply does not appear
      return f;
    });






    (function frame() {
      for (const f of swimmers) {
         if (!sea.isConnected) return;
        const dx = f.x + f.size / 2 - mx, dy = f.y - my, d = Math.hypot(dx, dy) || 1, R = 170;
        if (d < R) { const k = (R - d) / R; f.vx += dx / d * k * .9; f.vy += dy / d * k * .9; }   // flee from the mouse
        f.vx += (f.base - f.vx) * .03;                                                          // back to cruising speed
        f.vy *= .94;
        f.t += .035;
        f.x += f.vx;
        f.y += f.vy + Math.sin(f.t) * .35;
        f.y = Math.min(H() - f.size * .5, Math.max(10, f.y));
        if (f.x > W() + f.size) f.x = -f.size;                                                   // wrap around
        if (f.x < -f.size * 1.2) f.x = W() + f.size * .2;
        const face = f.vx < 0 ? -1 : 1;
        const tilt = Math.max(-28, Math.min(28, f.vy * 9 + Math.sin(f.t) * 3));
        f.img.style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) scaleX(${face}) rotate(${tilt.toFixed(1)}deg)`;
      }
      requestAnimationFrame(frame);
    })();
  }













  /* ---------- router ---------- */
  let firstRoute = true;
  function route() {
    const m = location.hash.match(/^#\/?fish[\/-](\d+)/);   // #fish-2 (new) and #/fish/2 (old) both work
    if (!firstRoute) app.scrollIntoView({block: "start", behavior: "smooth"});
    firstRoute = false;
    m ? detailView(m[1]) : guideView();
  }
  addEventListener("hashchange", route);
  startSea();
  route();
})();
   



