const $ = (id) => document.getElementById(id);
const COL = {
  Urgent: "#D94A4A",
  "Needs Assistance": "#F2C94C",
  "Rescue in Progress": "#3B82C4",
  Rescued: "#43A66C",
};
const PH = [
  [
    [18.5, 120.6],
    [18.4, 122.2],
    [16.5, 122.3],
    [14.1, 124.2],
    [13.8, 121.5],
    [14.0, 120.6],
    [16.0, 119.8],
    [18.0, 120.3],
  ],
  [
    [11.9, 123.1],
    [11.5, 125.2],
    [10.0, 125.1],
    [9.6, 123.9],
    [10.1, 122.5],
    [11.4, 122.0],
  ],
  [
    [9.7, 125.4],
    [8.5, 126.5],
    [6.5, 126.4],
    [6.1, 125.2],
    [7.0, 122.1],
    [8.6, 123.4],
    [9.0, 125.0],
  ],
  [
    [11.4, 119.3],
    [10.0, 119.8],
    [9.2, 118.0],
    [8.4, 117.2],
    [9.8, 118.4],
  ],
];
let CASES = [];
[
  ["Quezon City", 14.676, 121.044, 10],
  ["Manila", 14.599, 120.984, 7],
  ["Cebu City", 10.315, 123.885, 6],
  ["Davao City", 7.07, 125.61, 5],
  ["Baguio", 16.402, 120.596, 3],
  ["Iloilo", 10.72, 122.56, 3],
].forEach(([c, la, ln, n], k) => {
  for (let i = 0; i < n; i++) {
    const st = ["Urgent", "Needs Assistance", "Rescue in Progress", "Rescued"][
        (i + k) % 4
      ],
      an = ["Dog", "Cat", "Dog", "Other"][i % 4],
      cd = ["Injured", "Stray", "Sick", "Abandoned", "Malnourished"][
        (i * 3 + k) % 5
      ];
    CASES.push({
      t: `Sample case ${CASES.length + 1} — ${c}`,
      a: an,
      c: cd,
      d: `2026-09-${String(1 + ((i * 3 + k) % 28)).padStart(2, "0")}`,
      s: st,
      ll: [la + Math.sin(i * 7 + k) * 0.04, ln + Math.cos(i * 5 + k) * 0.04],
    });
  }
});
function genData() {
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647,
    N = Date.now(),
    B = [
      ["Batasan Hills", 14.685, 121.098, 16],
      ["Commonwealth", 14.676, 121.087, 18],
      ["Payatas", 14.716, 121.103, 20],
      ["Holy Spirit", 14.69, 121.077, 11],
      ["Fairview", 14.708, 121.058, 13],
      ["Culiat", 14.67, 121.056, 9],
      ["Tondo", 14.62, 120.97, 8],
      ["Lahug", 10.33, 123.9, 8],
      ["Buhangin", 7.12, 125.62, 6],
      ["Aurora Hill", 16.41, 120.6, 4],
      ["Jaro", 10.72, 122.56, 4],
    ],
    o = [];
  B.forEach(([b, la, ln, n]) => {
    for (let i = 0; i < n; i++) {
      const d = Math.floor(Math.pow(r(), 1.6) * 364),
        p = r();
      let st =
        p < 0.2
          ? "Urgent"
          : p < 0.45
            ? "Needs Assistance"
            : p < 0.65
              ? "Rescue in Progress"
              : "Rescued";
      if (d > 60 && r() < 0.6) st = "Rescued";
      const q = r();
      o.push({
        b,
        a: q < 0.5 ? "Dog" : q < 0.85 ? "Cat" : "Other",
        c: ["Injured", "Sick", "Abandoned", "Stray", "Malnourished"][
          Math.floor(r() * 5)
        ],
        s: st,
        dt: new Date(N - d * 864e5 - r() * 5e7),
        ll: [la + (r() - 0.5) * 0.016, ln + (r() - 0.5) * 0.016],
      });
    }
  });
  o.sort((x, y) => y.dt - x.dt);
  o.forEach((c, i) => {
    c.id = "PF-S-" + String(i + 1).padStart(4, "0");
    c.t = "Sample case " + c.id;
    c.d = c.dt.toISOString().slice(0, 10);
  });
  return o;
}
CASES = genData();
const ORGS = [
  [
    "Sample Paws Rescue Network",
    "Animal Rescue",
    14.655,
    121.03,
    "Dogs, cats, injured strays",
  ],
  [
    "Demo Barangay Animal Welfare League",
    "Animal Welfare Organization",
    14.69,
    121.07,
    "Advocacy, community spay/neuter",
  ],
  [
    "Sample Hope Animal Shelter",
    "Animal Shelter",
    14.62,
    121.01,
    "Temporary shelter, adoption",
  ],
  [
    "Demo Metro Vet Clinic",
    "Veterinary Clinic",
    14.68,
    121.0,
    "Emergency checkups, vaccination",
  ],
  [
    "Sample Second Chance Rescue",
    "Animal Rescue",
    14.72,
    121.1,
    "Abandoned and trapped animals",
  ],
  [
    "Demo City Animal Care Center",
    "Animal Shelter",
    14.585,
    120.99,
    "Shelter, stray intake",
  ],
].map((o, i) => ({
  id: i,
  n: o[0],
  t: o[1],
  ll: [o[2], o[3]],
  sv: o[4],
  ph: "(sample) 0900-000-000" + i,
  em: "org" + i + "@sample.example",
  web: "https://example.com/sample-org-" + i,
  ad: "Sample address, Metro Manila (demo)",
  ds: "Fictional organization created for prototype demonstration.",
}));
let S = { rep: null, draft: null, assess: null, org: null };
try {
  S = Object.assign(S, JSON.parse(localStorage.getItem("pf") || "{}"));
} catch (e) {}
let photo = null,
  maps = {},
  pinLL = null;
function save() {
  try {
    localStorage.setItem(
      "pf",
      JSON.stringify({
        rep: S.rep,
        draft: S.draft,
        assess: S.assess,
        org: S.org,
      }),
    );
  } catch (e) {}
}
function mk(id, c, z) {
  return phMap(id, c, z);
}
function pin(c, sel) {
  return L.divIcon({
    className: "",
    html: `<div class="pin${sel ? " sel" : ""}" style="background:${c}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 18],
    popupAnchor: [0, -16],
  });
}
/* Which HTML file holds each section */
const PAGE_FILE = {
  home: "community.html",
  report: "community.html",
  assess: "community.html",
  orgs: "community.html",
  summary: "community.html",
  acct: "community.html",
  stats: "stats.html",
};
function go(p, anchor) {
  if (p === "home" && anchor === "about") {
    location.href = "about.html";
    return;
  }
  if (!$(p)) {
    // The section is on another page: open that page
    const extra = p === "acct" ? AV : anchor;
    location.href = PAGE_FILE[p] + "#" + p + (extra ? ":" + extra : "");
    return;
  }
  history.replaceState(null, "", "#" + p + (p === "acct" ? ":" + AV : ""));
  document
    .querySelectorAll("section.page")
    .forEach((s) => s.classList.remove("on"));
  $("app").style.display = "block";
  $(p).classList.add("on");
  window.scrollTo(0, 0);
  ico();
  updNav();
  if (p === "home") initHome();
  if (p === "stats") initStats();
  if (p === "acct") initAcct();
  if (p === "report") initReport();
  if (p === "assess") {
    if (!S.rep) {
      go("report");
      return;
    }
    initAssess();
  }
  if (p === "orgs") {
    if (!S.rep) {
      go("report");
      return;
    }
    initOrgs();
  }
  if (p === "summary") {
    if (!S.rep) {
      go("report");
      return;
    }
    initSummary();
  }
  if (anchor)
    setTimeout(() => $(anchor).scrollIntoView({ behavior: "smooth" }), 60);
}
document.querySelectorAll(".steps").forEach((s) => {
  const a = +s.dataset.s;
  s.innerHTML = [
    "1 Report",
    "2 Assessment",
    "3 Find Organizations",
    "4 Summary",
  ]
    .map(
      (t, i) => `<span class="${i === a ? "a" : i < a ? "d" : ""}">${t}</span>`,
    )
    .join("");
});
/* HOME */
function homePad() {
  const p = document.querySelector(".hm-panel");
  if (!p || getComputedStyle(p).position !== "absolute") return 0;
  return Math.round(p.getBoundingClientRect().right - $("hm").getBoundingClientRect().left + 14);
}
function fitHome() {
  const m = maps.home;
  if (!m) return;
  m.invalidateSize();
  const pl = homePad();
  m.setMinZoom(1);
  m.fitBounds(PHB, {
    paddingTopLeft: [pl, pl ? 76 : 130],
    paddingBottomRight: [16, 16],
    animate: false,
  });
  m.setMinZoom(m.getZoom());
}
function initHome() {
  const n = CASES.length;
  $("statcards").innerHTML = [
    ["📋", n + (S.rep ? 1 : 0), "Total Reported Cases"],
    ["💚", CASES.filter((c) => c.s === "Rescued").length, "Animals Successfully Rescued"],
    [
      "🚨",
      CASES.filter((c) => c.s === "Urgent" || c.s === "Needs Assistance").length,
      "Cases Requiring Assistance",
    ],
    ["🏥", ORGS.length, "Active Rescue Organizations"],
  ]
    .map(
      (x) =>
        `<div class="card stat"><div class="ic">${x[0]}</div><div class="n">${x[1]}</div><small>${x[2]}</small></div>`,
    )
    .join("");
  if (maps.home) {
    maps.home.remove();
    maps.home = null;
    $("lh").checked = true;
    $("lm").checked = false;
  }
  const m = (maps.home = phMap("homemap", [12.5, 122], 6, true));
  m.zoomControl.setPosition("bottomright");
  m.createPane("heat");
  m.getPane("heat").style.zIndex = 450;
  m.getPane("heat").style.pointerEvents = "none";
  const heat = L.layerGroup().addTo(m),
    mkr = L.layerGroup();
  CASES.forEach((c) => {
    const k = CASES.filter(
        (o) =>
          Math.abs(o.ll[0] - c.ll[0]) < 0.03 &&
          Math.abs(o.ll[1] - c.ll[1]) < 0.03,
      ).length,
      col = k >= 8 ? "#D94A4A" : k >= 4 ? "#F28C28" : "#f7e27a";
    L.circleMarker(c.ll, {
      pane: "heat", interactive: false, radius: 34,
      stroke: false, fillColor: col, fillOpacity: 0.38,
    }).addTo(heat);
    L.circleMarker(c.ll, {
      pane: "heat", interactive: false, radius: 16,
      stroke: false, fillColor: col, fillOpacity: 0.55,
    }).addTo(heat);
        L.marker(c.ll, { icon: pin(COL[c.s]) })
      .on("click", () =>
        caseSummary(c.t, [
          ["Animal", c.a],
          ["Condition", c.c],
          ["Reported", c.d],
          ["Status", `<b style="color:${COL[c.s]}">● ${c.s}</b>`],
          ["Coordinates", c.ll.join(", ")],
          ["Note", "Sample data"],
        ], c.ll))
      .addTo(mkr);
  });
  if (S.rep && S.rep.ll) {
    const r = S.rep, f = r.f;
    L.marker(r.ll, { icon: pin(COL[r.status]) })
      .on("click", () =>
        caseSummary("Your report (prototype)", [
          ["Reference", r.ref],
          ["Submitted", r.at],
          ["Animal", `${f.atype} · ${f.count} · ${f.age}`],
          ["Condition", f.cond],
          ["Description", esc(f.desc)],
          ["Location", esc([f.street, f.brgy, f.city, f.prov].filter(Boolean).join(", "))],
          ["Status", `<b style="color:${COL[r.status]}">● ${r.status}</b>`],
        ], r.ll, r.photo))
      .addTo(mkr);
  }
  $("lh").onchange = (e) =>
    e.target.checked ? heat.addTo(m) : m.removeLayer(heat);
  $("lm").onchange = (e) =>
    e.target.checked ? mkr.addTo(m) : m.removeLayer(mkr);
  m.setMaxBounds(PHB.pad(2));   /* room to shift the country away from the panel */
  fitHome();
   addStreets(m); 
  if (!window.__hmResize) {
    window.__hmResize = 1;
    window.addEventListener("resize", () => {
      clearTimeout(window.__hmT);
      window.__hmT = setTimeout(() => {
        if ($("home").classList.contains("on")) fitHome();
      }, 200);
    });
  }
}
function resetMap() {
  fitHome();
}
function searchLoc() {
  const q = $("msearch").value.trim().toLowerCase(),
    P = {
      "quezon city": [14.676, 121.044, 13],
      manila: [14.599, 120.984, 12],
      cebu: [10.315, 123.885, 12],
      davao: [7.07, 125.61, 12],
      baguio: [16.402, 120.596, 13],
      iloilo: [10.72, 122.56, 12],
      philippines: [12.5, 122, 6],
    },
    k = Object.keys(P).find((x) => q && (x.includes(q) || q.includes(x)));
  if (!k) {
    alert(
      "Location not in the prototype gazetteer. Try: " +
        Object.keys(P).join(", "),
    );
    return;
  }
  if (k === "philippines") return fitHome();
  maps.home.setView([P[k][0], P[k][1]], P[k][2], { animate: false });
  maps.home.panBy([-homePad() / 2, 0], { animate: false }); // keep the city clear of the glass panel
}
function viewCase() {
  go("home", "mapsec");
  setTimeout(() => {
    $("lm").checked = true;
    $("lm").dispatchEvent(new Event("change"));
    if (S.rep && S.rep.ll) maps.home.setView(S.rep.ll, 14);
  }, 300);
}
/* REPORT */
const F = [
  "atype",
  "count",
  "age",
  "cond",
  "desc",
  "street",
  "brgy",
  "city",
  "prov",
  "rname",
  "rcon",
  "rnotes",
];
function initReport() {
  if (!maps.rep) {
    const m = (maps.rep = mk("repmap", [12.5, 122], 5));
    addStreets(m, 0); // show real roads and place names right away
    PH.forEach((p) =>
      L.polygon(p, {
  color: "#245C45",
  weight: 1.5,
  fillColor: "#cfe6d7",
  fillOpacity: 0,
  interactive: false,
}).addTo(m),
    );
    m.on("click", (e) => setPin(e.latlng.lat, e.latlng.lng));

    const d = $("drop");
    ["dragover", "dragenter"].forEach((ev) =>
      d.addEventListener(ev, (e) => {
        e.preventDefault();
        d.classList.add("h");
      }),
    );
    ["dragleave", "drop"].forEach((ev) =>
      d.addEventListener(ev, (e) => {
        e.preventDefault();
        d.classList.remove("h");
      }),
    );
    d.addEventListener("drop", (e) => takeFile(e.dataTransfer.files[0]));
    $("file").onchange = (e) => takeFile(e.target.files[0]);
  }
  const src = S.rep || S.draft;
  if (src && !$("rform").dataset.filled) {
    F.forEach((f) => {
      if (src.f && src.f[f] != null) $(f).value = src.f[f];
    });
    if (src.ll) setPin(src.ll[0], src.ll[1], 1);
    $("rform").dataset.filled = 1;
  }
  setTimeout(() => maps.rep.invalidateSize(), 50);
}
let repMarker;
function setPin(a, b) {
  pinLL = [a, b];
  $("e_loc").textContent = "";
  if (repMarker) maps.rep.removeLayer(repMarker);
  repMarker = L.marker(pinLL, { icon: pin("#D94A4A"), draggable: true }).addTo(
    maps.rep,
  );
  repMarker.on("dragend", (e) => {
    const p = e.target.getLatLng();
    pinLL = [p.lat, p.lng];
  });
  maps.rep.setView(pinLL, Math.max(maps.rep.getZoom(), 12));
}
function takeFile(f) {
  $("e_photo").textContent = "";
  if (!f) return;
  if (!/^image\/(jpeg|png)$/.test(f.type)) {
    $("e_photo").textContent = "Only JPG, JPEG, or PNG files are allowed.";
    return;
  }
  if (f.size > 5 * 1024 * 1024) {
    $("e_photo").textContent = "File is too large (max 5 MB).";
    return;
  }
  const r = new FileReader();
  r.onload = () => {
    photo = r.result;
    showPrev();
  };
  r.readAsDataURL(f);
}
function showPrev() {
  $("prev").innerHTML = photo
    ? `<div style="margin-top:10px;display:flex;gap:12px;align-items:center"><img src="${photo}" alt="Uploaded animal preview" style="width:120px;height:120px;object-fit:cover;border-radius:12px"><button type="button" class="btn o" onclick="file.click()">Replace</button><button type="button" class="btn r" onclick="photo=null;showPrev()">Remove</button></div>`
    : "";
}
function val() {
  let ok = true;
  const need = {
    atype: "Please choose an animal type.",
    cond: "Please choose the observed condition.",
    desc: "Please describe the animal.",
    street: "Enter a street or landmark.",
    city: "Enter a city or municipality.",
    rname: "Enter a name or display name.",
    rcon: "Enter a phone number or email.",
  };
  Object.keys(need).forEach((k) => {
    const bad = !$(k).value.trim();
    $("e_" + k).textContent = bad ? need[k] : "";
    if (bad) ok = false;
  });
  if (!(+$("count").value >= 1)) {
    $("e_count").textContent = "Enter at least 1.";
    ok = false;
  } else $("e_count").textContent = "";
  const rc = $("rcon").value.trim();
  if (rc && !/^(\+?[\d\s-]{7,15}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(rc)) {
    $("e_rcon").textContent = "Enter a valid phone number or email.";
    ok = false;
  }
  if (!pinLL) {
    $("e_loc").textContent =
      "Click the map to place a pin at the approximate location.";
    ok = false;
  } else $("e_loc").textContent = "";
  return ok;
}
function vals() {
  const f = {};
  F.forEach((k) => (f[k] = $(k).value));
  return f;
}
function saveDraft() {
  S.draft = { f: vals(), ll: pinLL };
  save();
  alert("Draft saved locally in this browser.");
}
function discard() {
  dlg.close();
  F.forEach(
    (k) => ($(k).value = k === "count" ? 1 : k === "age" ? "Unknown" : ""),
  );
  photo = null;
  showPrev();
  pinLL = null;
  if (repMarker) maps.rep.removeLayer(repMarker);
  S.rep = S.draft = S.assess = S.org = null;
  delete $("rform").dataset.filled;
  save();
  go("home");
}
function submitReport() {
  if (!val()) {
    const e = document.querySelector(".err:not(:empty)");
    e && e.scrollIntoView({ block: "center" });
    return;
  }
  const f = vals(),
    old = S.rep;
  S.rep = {
    f,
    ll: pinLL,
    photo,
    status:
      f.cond === "Injured" || f.cond === "Trapped"
        ? "Urgent"
        : "Needs Assistance",
    ref: old
      ? old.ref
      : "PF-" +
        new Date().toISOString().slice(0, 10).replace(/-/g, "") +
        "-" +
        Math.floor(1000 + Math.random() * 9000),
    at: old ? old.at : new Date().toLocaleString(),
  };
  save();
  $("toast") && $("toast").remove();
  const t = document.createElement("div");
  t.id = "toast";
  t.className = "note";
  t.style.cssText =
    "position:fixed;top:80px;right:20px;z-index:3000;background:#e3f3ea";
  t.textContent = "Report submitted (prototype). Continuing to assessment…";
  document.body.appendChild(t);
  setTimeout(() => {
    t.remove();
    go("assess");
  }, 1100);
}
/* ASSESS */
const QS = [
  "Does the animal have visible wounds or bleeding?",
  "Is the animal unable to stand, walk, or move normally?",
  "Is the animal having difficulty breathing?",
  "Does the animal appear unconscious or unresponsive?",
  "Does the animal appear severely weak or unable to move?",
  "Does the animal appear severely underweight or malnourished?",
  "Is the animal trapped or in immediate physical danger?",
  "Does the animal show signs of illness, such as unusual discharge or persistent coughing?",
  "Is the animal a very young puppy or kitten without an apparent caregiver?",
  "Is the animal located in a dangerous area, such as a busy road?",
];
function ans() {
  return QS.map(
    (_, i) =>
      (document.querySelector(`input[name=q${i}]:checked`) || {}).value || null,
  );
}
function result(a) {
  const y = (i) => a[i] === "Yes";
  if ([0, 1, 2, 3, 4].some(y)) return "u";
  if (a.some((x) => x === "Yes")) return "n";
  return a.every((x) => !x || x === "Not Sure") && !S.rep.f.cond
    ? "f"
    : a.filter(Boolean).length
      ? "f"
      : "f";
}
function initAssess() {
  const r = S.rep,
    f = r.f;
  $("asum").innerHTML =
    (r.photo
      ? `<img src="${r.photo}" alt="Reported animal" style="width:90px;height:90px;object-fit:cover;border-radius:12px">`
      : logo(48)) +
    `<div><b>${f.atype} · ${f.count} animal(s) · ${f.age}</b><br>Condition: ${f.cond}<br><small>${f.street}, ${f.city} · Ref ${r.ref}</small></div>`;
  const sv = (S.assess && S.assess.a) || [];
  $("qs").innerHTML = QS.map(
    (q, i) =>
      `<div class="q"><span>${i + 1}. ${q}</span><div class="o">${["Yes", "No", "Not Sure"].map((o) => `<label><input type="radio" name="q${i}" value="${o}" ${sv[i] === o ? "checked" : ""}> ${o}</label>`).join("")}</div></div>`,
  ).join("");
  if (S.assess) $("anotes").value = S.assess.notes || "";
  $("qs").onchange = showRes;
  showRes();
}
function showRes() {
  const a = ans(),
    k = result(a),
    M = {
      u: ["Urgent Concern", "One or more critical signs were reported."],
      n: [
        "Needs Assistance",
        "The animal appears to be sick, injured, abandoned, or otherwise in need of help.",
      ],
      f: [
        "Further Assessment Needed",
        "The available answers do not establish the animal's condition clearly.",
      ],
    }[k];
  $("ares").innerHTML =
    `<div class="res ${k}"><b>${M[0]}</b> — ${M[1]}${k === "u" ? "<br><b>" + I("triangle-alert") + " Please contact a qualified rescue organization or veterinarian as soon as possible.</b>" : ""}<br><small>This is a preliminary observation, not a veterinary diagnosis. A qualified professional should assess the animal.</small></div>`;
  return k;
}
function submitAssess() {
  const a = ans(),
    k = showRes();
  S.assess = { a, notes: $("anotes").value, k };
  S.rep.status = k === "u" ? "Urgent" : "Needs Assistance";
  save();
  go("orgs");
}
/* ORGS */
function hav(a, b) {
  const R = 6371,
    r = (x) => (x * Math.PI) / 180,
    dl = r(b[0] - a[0]),
    dn = r(b[1] - a[1]),
    h =
      Math.sin(dl / 2) ** 2 +
      Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
let omarkers = {};
function initOrgs() {
  const c = S.rep.ll;
  if (!maps.org) {
    maps.org = mk("orgmap", c, 13);
    maps.org.layer = L.layerGroup().addTo(maps.org);
    ["osearch", "ofilter", "osort"].forEach((i) => ($(i).oninput = renderOrgs));
  }
  maps.org.setView(c, 13);
  setTimeout(() => maps.org.invalidateSize(), 50);
  renderOrgs();
}
function renderOrgs() {
  const m = maps.org,
    c = S.rep.ll,
    q = $("osearch").value.toLowerCase(),
    t = $("ofilter").value;
  m.layer.clearLayers();
  omarkers = {};
  L.marker(c, { icon: pin(COL[S.rep.status]) })
    .bindPopup("<b>Reported animal (approx. location)</b><br>" + S.rep.ref)
    .addTo(m.layer);
  let l = ORGS.filter((o) => dirOn(o.id))
    .map((o) => ({ ...o, km: hav(c, o.ll) }))
    .filter(
      (o) =>
        (!t || o.t === t) &&
        (!q || (o.n + o.t + o.sv).toLowerCase().includes(q)),
    );
  l.sort(
    $("osort").value === "n"
      ? (a, b) => a.n.localeCompare(b.n)
      : (a, b) => a.km - b.km,
  );
  $("olist").innerHTML = l.length
    ? l
        .map(
          (o) =>
            `<button class="oi ${S.org === o.id ? "sel" : ""}" onclick="pick(${o.id})"><b>${o.n}</b><br><span class="tag">${o.t}</span> <small>≈ ${o.km.toFixed(1)} km (straight-line)</small></button>`,
        )
        .join("")
    : '<div class="card">No organizations match your filters.</div>';
  l.forEach((o) => {
    const mk = L.marker(o.ll, { icon: pin("#3B82C4", S.org === o.id) })
      .addTo(m.layer)
      .on("click", () => pick(o.id));
    omarkers[o.id] = mk;
  });
}
function pick(id) {
  S.org = id;
  save();
  renderOrgs();
  const o = ORGS[id],
    km = hav(S.rep.ll, o.ll);
  maps.org.panTo(o.ll);
  omarkers[id] &&
    omarkers[id]
      .bindPopup(
        `<b>${o.n}</b><br><span class="tag">${o.t}</span><br>${o.ad}<br>Phone: ${o.ph}<br>Email: ${o.em}<br>Web: <a href="${o.web}" target="_blank" rel="noopener">${o.web.replace("https://", "")}</a><br>${o.ds}<br>Serves: ${o.sv}<br>≈ ${km.toFixed(1)} km (straight-line)<br><small><i>Sample data</i></small><br><a class="btn" style="padding:6px 12px;color:#fff;margin:6px 4px 0 0" href="${dir(o)}" target="_blank" rel="noopener">${I("navigation", 14)} Directions</a><button class="btn o" style="padding:6px 12px" onclick="details(${id})">View Details</button>`,
      )
      .openPopup();
}
function dir(o) {
  return `https://www.openstreetmap.org/directions?from=${S.rep.ll[0]},${S.rep.ll[1]}&to=${o.ll[0]},${o.ll[1]}`;
}
function details(id) {
  const o = ORGS[id];
  $("odlg").innerHTML =
    `${logo(40)}<h2>${o.n}</h2><span class="tag">${o.t}</span><div class="note">Prototype sample data — fictional organization.</div><table><tr><td>Address</td><td>${o.ad}</td></tr><tr><td>Contact</td><td>${o.ph}</td></tr><tr><td>Email</td><td>${o.em}</td></tr><tr><td>Website</td><td>${o.web}</td></tr><tr><td>Services</td><td>${o.sv}</td></tr><tr><td>Coordinates</td><td>${o.ll.join(", ")}</td></tr><tr><td>About</td><td>${o.ds}</td></tr></table><div class="bar" style="justify-content:flex-end;margin-top:14px"><button class="btn o" onclick="odlg.close()">Close</button><a class="btn" href="${dir(o)}" target="_blank" rel="noopener">Open Directions</a></div>`;
  $("odlg").showModal();
}
/* SUMMARY */
function initSummary() {
  const r = S.rep,
    f = r.f,
    a = S.assess,
    o = S.org != null ? ORGS[S.org] : null,
    k = a ? a.k : null,
    lab = {
      u: "Urgent Concern",
      n: "Needs Assistance",
      f: "Further Assessment Needed",
    };
  $("sumbody").innerHTML =
    (r.photo
      ? `<img src="${r.photo}" alt="Reported animal" style="max-width:220px;border-radius:12px;float:right;margin:0 0 10px 14px">`
      : "") +
    `<table><tr><td>Reference number</td><td>${r.ref} (prototype)</td></tr><tr><td>Submitted</td><td>${r.at}</td></tr><tr><td>Animal</td><td>${f.atype} · ${f.count} · ${f.age}</td></tr><tr><td>Description</td><td>${esc(f.desc)}</td></tr><tr><td>Observed condition</td><td>${f.cond}</td></tr><tr><td>Location</td><td>${esc(f.street)}, ${esc(f.brgy)} ${esc(f.city)} ${esc(f.prov)}<br>(${r.ll.map((x) => (+x).toFixed(4)).join(", ")})</td></tr><tr><td>Current case status</td><td><b style="color:${COL[r.status]}">● ${r.status}</b></td></tr><tr><td>Assessment result</td><td>${k ? lab[k] + " <small>(preliminary, not a diagnosis)</small>" : "Not completed"}</td></tr><tr><td>Assessment answers</td><td>${a ? QS.map((q, i) => `${i + 1}. ${q} — <b>${a.a[i] || "—"}</b>`).join("<br>") : "—"}${a && a.notes ? "<br>Notes: " + esc(a.notes) : ""}</td></tr><tr><td>Selected organization</td><td>${o ? o.n + " <small>(selected for reference only — not confirmed to have accepted the case)</small>" : "None selected"}</td></tr></table>`;
}
function esc(s) {
  return String(s || "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
}

/* ---------- Next original script block ---------- */

const PT = {
  house:
    '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  "file-plus-2":
    '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M3 15h6"/><path d="M6 12v6"/>',
  "chart-no-axes-combined":
    '<path d="M12 16v5"/><path d="M16 14v7"/><path d="M20 10v11"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18v3"/><path d="M8 14v7"/>',
  "map-pinned":
    '<path d="M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0"/><circle cx="12" cy="8" r="2"/><path d="M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712"/>',
  "clipboard-list":
    '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  "heart-handshake":
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M12 5 9.04 7.96a2.17 2.17 0 0 0 0 3.08c.82.82 2.13.85 3 .07l2.07-1.9a2.82 2.82 0 0 1 3.79 0l2.96 2.66"/>',
  "triangle-alert":
    '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  "building-2":
    '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  "map-pin":
    '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  "image-plus":
    '<path d="M16 5h6"/><path d="M19 2v6"/><path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/><circle cx="9" cy="9" r="2"/>',
  "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
};
function I(n, s = 18) {
  return `<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${PT[n] || ""}</svg>`;
}
function logo(s, c = "#245C45") {
  const bg = c === "#245C45" ? "#FAFAF6" : "#173D30";
  return `<svg width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 95C28 66 14 52 14 36a36 36 0 0172 0c0 16-14 30-36 59z" fill="${c}"/><circle cx="50" cy="38" r="26" fill="${bg}"/><g fill="${c}"><ellipse cx="50" cy="45" rx="10" ry="8"/><ellipse cx="36" cy="35" rx="4.5" ry="6"/><ellipse cx="45" cy="27" rx="4.5" ry="6"/><ellipse cx="55" cy="27" rx="4.5" ry="6"/><ellipse cx="64" cy="35" rx="4.5" ry="6"/></g></svg>`;
}
function ico() {
  document
    .querySelectorAll("[data-i]")
    .forEach((e) => (e.outerHTML = I(e.dataset.i, +e.dataset.s || 18)));
  document
    .querySelectorAll("[data-logo]")
    .forEach(
      (e) => (e.outerHTML = logo(+e.dataset.logo, e.dataset.c || undefined)),
    );
}
/* ANALYTICS */
const STL = {
    Urgent: "Urgent Assistance Needed",
    "Needs Assistance": "Needs Assistance",
    "Rescue in Progress": "Rescue in Progress",
    Rescued: "Successfully Rescued",
    "Unable to Rescue": "Unable to Rescue",
  },
  STK = Object.keys(STL);
let per = 30,
  charts = {},
  dmode = "heat",
  dsel = null,
  dmk = {};
function ALL() {
  return S.rep
    ? CASES.concat([
        {
          id: S.rep.ref,
          b: S.rep.f.brgy || "Unspecified",
          a: ["Dog", "Cat"].includes(S.rep.f.atype) ? S.rep.f.atype : "Other",
          c: S.rep.f.cond,
          s:
            ((A && A.cm[S.rep.ref]) || {}).status ||
            (S.rep.status === "Urgent" ? "Urgent" : "Needs Assistance"),
          dt: new Date(),
          d: new Date().toISOString().slice(0, 10),
          ll: S.rep.ll,
        },
      ])
    : CASES;
}
function inP(c, days, off = 0) {
  const e = Date.now() - off * 864e5;
  return c.dt <= e && c.dt > e - days * 864e5;
}
function ch(id, cfg) {
  if (charts[id]) charts[id].destroy();
  charts[id] = new Chart($(id), cfg);
}
function initStats() {
  Chart.defaults.font.family = "Inter,sans-serif";
  $("pseg").innerHTML = [
    [7, "7 days"],
    [30, "30 days"],
    [182, "6 months"],
    [365, "1 year"],
  ]
    .map(
      ([d, l]) =>
        `<button class="${d === per ? "on" : ""}" onclick="per=${d};initStats()">${l}</button>`,
    )
    .join("");
  const A = ALL(),
    P = A.filter((c) => inP(c, per)),
    Q = A.filter((c) => inP(c, per, per));
  $("s4").innerHTML = [
    ["Total Reported Cases", "clipboard-list", () => 1],
    ["Successfully Rescued Cases", "heart-handshake", (c) => c.s === "Rescued"],
    [
      "Pending Assistance",
      "triangle-alert",
      (c) => c.s === "Urgent" || c.s === "Needs Assistance",
    ],
    [
      "Cases Currently in Progress",
      "navigation",
      (c) => c.s === "Rescue in Progress",
    ],
  ]
    .map(([t, ic, f]) => {
      const v = P.filter(f).length,
        p = Q.filter(f).length,
        cmp =
          per <= 182
            ? p
              ? `${v >= p ? "+" : ""}${Math.round(((v - p) / p) * 100)}% vs previous ${per <= 7 ? "7 days" : per <= 30 ? "30 days" : "6 months"}`
              : "No prior data"
            : "Last 12 months";
      return `<div class="card sc"><div class="sh"><span>${t}</span>${I(ic, 18)}</div><div class="n">${v}</div><small>${cmp} · sample data</small></div>`;
    })
    .join("");
  const nb = per <= 30 ? per : per <= 182 ? 26 : 12,
    step = per <= 30 ? 1 : per <= 182 ? 7 : 30.4375,
    LB = [],
    R = [],
    K = [];
  for (let i = nb - 1; i >= 0; i--) {
    const e = Date.now() - i * step * 864e5,
      s = e - step * 864e5,
      g = A.filter((c) => c.dt > s && c.dt <= e);
    LB.push(
      new Date(e).toLocaleDateString(
        "en-US",
        step > 30
          ? { month: "short", year: "2-digit" }
          : { month: "short", day: "numeric" },
      ),
    );
    R.push(g.length);
    K.push(g.filter((c) => c.s === "Rescued").length);
  }
  ch("cLine", {
    type: "line",
    data: {
      labels: LB,
      datasets: [
        {
          label: "Reported cases",
          data: R,
          borderColor: "#245C45",
          backgroundColor: "#245C45",
          tension: 0.3,
          pointRadius: per <= 30 ? 2 : 3,
        },
        {
          label: "Rescued cases",
          data: K,
          borderColor: "#43A66C",
          backgroundColor: "#43A66C",
          borderDash: [5, 4],
          tension: 0.3,
          pointRadius: per <= 30 ? 2 : 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { precision: 0 },
          title: { display: true, text: "Cases" },
        },
        x: { ticks: { maxTicksLimit: 10 } },
      },
      plugins: { legend: { position: "bottom" } },
    },
  });
  const bm = {};
  P.forEach((c) => (bm[c.b] = (bm[c.b] || 0) + 1));
  const top = Object.entries(bm)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  ch("cBar", {
    type: "bar",
    data: {
      labels: top.map((x) => x[0]),
      datasets: [
        {
          label: "Reported cases",
          data: top.map((x) => x[1]),
          backgroundColor: "#245C45",
          borderRadius: 4,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      onClick: (e, el) => {
        if (el.length) focusB(top[el[0].index][0]);
      },
      onHover: (e, el) =>
        (e.native.target.style.cursor = el.length ? "pointer" : "default"),
      scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
      plugins: { legend: { display: false } },
    },
  });
  const sc = STK.map((k) => P.filter((c) => c.s === k).length),
    tot = sc.reduce((a, b) => a + b, 0) || 1;
  ch("cDon", {
    type: "doughnut",
    data: {
      labels: STK.map((k) => STL[k]),
      datasets: [
        {
          data: sc,
          backgroundColor: STK.map((k) => COL[k]),
          borderColor: "#fff",
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (x) =>
              `${x.label}: ${x.raw} (${Math.round((x.raw / tot) * 100)}%)`,
          },
        },
      },
    },
  });
  $("donLg").innerHTML = STK.map(
    (k, i) =>
      `<span><i style="background:${COL[k]}"></i>${STL[k]}: ${sc[i]} (${Math.round((sc[i] / tot) * 100)}%)</span>`,
  ).join("");
  const ty = ["Dog", "Cat", "Other"];
  ch("cType", {
    type: "bar",
    data: {
      labels: ["Dogs", "Cats", "Other animals"],
      datasets: [
        {
          label: "Reported cases",
          data: ty.map((t) => P.filter((c) => c.a === t).length),
          backgroundColor: ["#245C45", "#3B82C4", "#F2C94C"],
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (x) => `${x.raw} cases` } },
      },
    },
  });
  $("rtab").innerHTML =
    "<tr><th>Report ID</th><th>Animal</th><th>Barangay</th><th>Condition</th><th>Date</th><th>Status</th></tr>" +
    (P.slice()
      .sort((a, b) => b.dt - a.dt)
      .slice(0, 10)
      .map(
        (c) =>
          `<tr tabindex="0" onclick="locate('${c.id}')" onkeydown="if(event.key==='Enter')locate('${c.id}')"><td>${c.id}</td><td>${c.a}</td><td>${esc(c.b)}</td><td>${c.c}</td><td>${c.d}</td><td><span class="sd" style="background:${COL[c.s]}"></span>${STL[c.s]}</td></tr>`,
      )
      .join("") || '<tr><td colspan="6">No reports in this period.</td></tr>');
  if (!maps.d) {
    const m = (maps.d = mk("dmap", [12.5, 122], 6));
    PH.forEach((p) =>
      L.polygon(p, {
        color: "#245C45",
        weight: 1.5,
        fillColor: "#cfe6d7",
        fillOpacity: 0.5,
      }).addTo(m),
    );
    m.layer = L.layerGroup().addTo(m);
  }
  setTimeout(() => {
    maps.d.invalidateSize();
    drawD();
  }, 60);
}
function drawD() {
  const A = ALL().filter(
      (c) =>
        inP(c, per) &&
        (!$("fs").value || c.s === $("fs").value) &&
        (!$("ft").value || c.a === $("ft").value) &&
        (!$("fc").value || c.c === $("fc").value),
    ),
    m = maps.d;
  m.layer.clearLayers();
  dmk = {};
  if (dmode === "heat") {
    const ks = A.map(
        (c) =>
          A.filter(
            (o) =>
              Math.abs(o.ll[0] - c.ll[0]) < 0.03 &&
              Math.abs(o.ll[1] - c.ll[1]) < 0.03,
          ).length,
      ),
      M = Math.max(1, ...ks);
    A.forEach((c, i) => {
      const r = ks[i] / M,
        col = r >= 0.66 ? "#D94A4A" : r >= 0.33 ? "#F28C28" : "#f7e27a";
      L.circleMarker(c.ll, {
        radius: 26,
        stroke: false,
        fillColor: col,
        fillOpacity: 0.28,
      }).addTo(m.layer);
      L.circleMarker(c.ll, {
        radius: 12,
        stroke: false,
        fillColor: col,
        fillOpacity: 0.35,
      }).addTo(m.layer);
    });
  } else
    A.forEach(
      (c) =>
        (dmk[c.id] = L.marker(c.ll, { icon: pin(COL[c.s]) })
          .bindPopup(
            `<b>${c.id}</b><br>${c.a} · ${c.c}<br>Barangay: ${esc(c.b)}<br>Reported: ${c.d}<br>Status: <b>${STL[c.s]}</b><br><small>Sample data</small>`,
          )
          .addTo(m.layer)),
    );
  $("dcount").textContent = A.length + " cases shown";
  $("dsel").innerHTML = dsel
    ? `<div class="note">${I("map-pin", 14)} Focused on <b>${esc(dsel)}</b> (${ALL().filter((c) => c.b === dsel && inP(c, per)).length} cases in period) <button class="btn o" style="padding:3px 10px;margin-left:8px" onclick="resetD()">Clear</button></div>`
    : "";
}
function setMode(x) {
  dmode = x;
  document
    .querySelectorAll("#mseg button")
    .forEach((b, i) => b.classList.toggle("on", (i === 0) === (x === "heat")));
  drawD();
}
function resetD() {
  dsel = null;
  maps.d.fitBounds(PHB);
  drawD();
}
function focusB(n) {
  dsel = n;
  const pts = ALL()
    .filter((c) => c.b === n)
    .map((c) => c.ll);
  if (pts.length)
    maps.d.fitBounds(L.latLngBounds(pts).pad(0.5), { maxZoom: 16 });
  drawD();
  $("dmapcard").scrollIntoView({ behavior: "smooth" });
}
function locate(id) {
  const c = ALL().find((x) => x.id === id);
  if (!c) return;
  dmode = "mk";
  setMode("mk");
  maps.d.setView(c.ll, 16);
  $("dmapcard").scrollIntoView({ behavior: "smooth" });
  dmk[id] && dmk[id].openPopup();
}

/* ---------- Next original script block ---------- */

Object.assign(PT, {
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  "shield-check":
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  "log-in":
    '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
  "log-out":
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
});
Object.assign(COL, { "Unable to Rescue": "#667085" });
/* ===== Mock account layer (client-side prototype, NOT production security) ===== */
const NOW = () => new Date().toISOString(),
  hrs = (h) => new Date(Date.now() - h * 36e5).toISOString(),
  ageH = (t) => (Date.now() - new Date(t)) / 36e5,
  fd = (t) => new Date(t).toLocaleString();
let A = null,
  SES = null,
  AV = "home",
  CV = null,
  BF = { q: "", a: "", c: "", s: "" },
  MF = "Rescue in Progress";
try {
  SES = sessionStorage.getItem("pfs");
} catch (e) {}
const H = async (p, s) =>
  [
    ...new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + p)),
    ),
  ]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
function sync() {
  try {
    const j = localStorage.getItem("pfa");
    if (j) A = JSON.parse(j);
  } catch (e) {}
}
function sv() {
  try {
    localStorage.setItem("pfa", JSON.stringify(A));
  } catch (e) {}
}
function log(by, act, det) {
  A.audit.unshift({ at: NOW(), by, act, det: det || "" });
  A.audit = A.audit.slice(0, 200);
}
function toast(t, bad) {
  const d = document.createElement("div");
  d.className = "note";
  d.setAttribute("role", "status");
  d.style.cssText =
    "position:fixed;top:80px;right:20px;z-index:3000;max-width:340px;background:" +
    (bad ? "#fdecec" : "#e3f3ea");
  d.textContent = t;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 3800);
}
const QC = [
    "Batasan Hills",
    "Commonwealth",
    "Payatas",
    "Holy Spirit",
    "Fairview",
    "Culiat",
  ],
  CITY = {
    Tondo: "Manila",
    Lahug: "Cebu City",
    Buhangin: "Davao City",
    "Aurora Hill": "Baguio",
    Jaro: "Iloilo",
  },
  BC = {
    "Batasan Hills": [14.685, 121.098],
    Commonwealth: [14.676, 121.087],
    Payatas: [14.716, 121.103],
    "Holy Spirit": [14.69, 121.077],
    Fairview: [14.708, 121.058],
    Culiat: [14.67, 121.056],
  };
const city = (c) => (QC.includes(c.b) ? "Quezon City" : CITY[c.b] || ""),
  REC = {
    Injured: ["Veterinary care", "Rescue"],
    Sick: ["Veterinary care"],
    Abandoned: ["Sheltering", "Rescue"],
    Stray: ["Rescue", "Sheltering", "Neutering"],
    Trapped: ["Rescue"],
    Malnourished: ["Veterinary care", "Sheltering"],
    Other: ["Rescue"],
  };
const TYPES = [
    "Animal Rescue",
    "Animal Welfare Organization",
    "Animal Shelter",
    "Veterinary Clinic",
    "Transport Provider",
    "Neutering Provider",
    "Independent Rescuer",
  ],
  SVC = ["Rescue", "Sheltering", "Veterinary care", "Transport", "Neutering"],
  FIN = ["Rescued", "Unable to Rescue"];
function score(o, c) {
  const r = REC[c.c] || ["Rescue"],
    m = r.filter((x) => o.services.includes(x)).length / r.length,
    p =
      city(c) && o.coverage.toLowerCase().includes(city(c).toLowerCase())
        ? 1
        : 0,
    cap = { Low: 0.3, Moderate: 0.7, High: 1 }[o.capacity] || 0.5;
  return Math.round(m * 40 + p * 30 + cap * 15 + 7.5);
} /* 7.5 = neutral fallback when no response history */
function hid(s) {
  let h = 0;
  for (const x of String(s)) h = (h * 31 + x.charCodeAt(0)) % 997;
  return h;
}
const ready = (async () => {
  sync();
  if (!A) {
    const mu = async (id, email, role, pw, org) => ({
      id,
      email,
      role,
      salt: "s" + id,
      hash: await H(pw, "s" + id),
      status: "active",
      org,
    });
    const og = (id, name, type, cov, s, cap, st, d, em) => ({
      id,
      name,
      type,
      contact: "Demo Contact",
      email: em,
      phone: "(sample) 0900-000-0000",
      desc: "Demonstration organization profile.",
      address: "Sample address (demo)",
      coverage: cov,
      services: s,
      capacity: cap,
      docs: ["registration-demo.pdf"],
      status: st,
      reg: hrs(d * 24),
    });
    A = {
      users: [
        await mu("u1", "admin@demo.pawfinder.test", "admin", "DemoAdmin#2026"),
        await mu(
          "u2",
          "verified@demo.pawfinder.test",
          "organization",
          "DemoOrg#2026",
          "o1",
        ),
        await mu(
          "u3",
          "pending@demo.pawfinder.test",
          "organization",
          "DemoOrg#2026",
          "o2",
        ),
        await mu(
          "u4",
          "provisional@demo.pawfinder.test",
          "organization",
          "DemoOrg#2026",
          "o3",
        ),
      ],
      orgs: [
        og(
          "o1",
          "Demo Paws Rescue Collective",
          "Animal Rescue",
          "Quezon City, Manila",
          ["Rescue", "Sheltering", "Transport"],
          "Moderate",
          "Verified",
          20,
          "verified@demo.pawfinder.test",
        ),
        og(
          "o2",
          "Demo Neighborhood Vet Clinic",
          "Veterinary Clinic",
          "Quezon City",
          ["Veterinary care"],
          "High",
          "Pending",
          2,
          "pending@demo.pawfinder.test",
        ),
        og(
          "o3",
          "Demo Shelter Network",
          "Animal Shelter",
          "Quezon City, Cebu City",
          ["Sheltering", "Neutering"],
          "Low",
          "Pending",
          9,
          "provisional@demo.pawfinder.test",
        ),
      ],
      cm: {},
      arch: {},
      audit: [],
      notes: [],
      dir: ORGS.map((o, i) => ({
        id: o.id,
        on: true,
        flag: false,
        fails: i === 2 ? 4 : i === 4 ? 1 : 0,
      })),
      flags: [
        [
          "F-001",
          "Dog",
          "Injured",
          "Payatas",
          52,
          66,
          "Low ML confidence on condition",
          2,
        ],
        [
          "F-002",
          "Cat",
          "Sick",
          "Commonwealth",
          48,
          71,
          "Photo missing; low credibility score",
          5,
        ],
        [
          "F-003",
          "Other",
          "Stray",
          "Fairview",
          41,
          58,
          "Species unclear (low ML confidence)",
          30,
        ],
        [
          "F-004",
          "Dog",
          "Abandoned",
          "Batasan Hills",
          63,
          54,
          "Possible duplicate of an existing report",
          8,
        ],
        [
          "F-005",
          "Cat",
          "Trapped",
          "Culiat",
          37,
          77,
          "Automated validation: location mismatch",
          12,
        ],
      ].map(([id, a, c, b, cred, conf, reason, h]) => ({
        id: "PF-" + id,
        a,
        c,
        b,
        cred,
        conf,
        reason,
        at: hrs(h),
        dec: null,
        revs: [],
      })),
    };
    log("system", "Demo data seeded");
  }
  expire();
  sv();
})();
function applyOv() {
  if (!A) return;
  Object.entries(A.cm).forEach(([id, c]) => {
    const k = CASES.find((x) => x.id === id);
    if (k) k.s = c.status;
  });
  A.flags.forEach((f) => {
    if (f.dec && f.dec.d === "Approved" && !CASES.some((x) => x.id === f.id)) {
      CASES.push({
        id: f.id,
        b: f.b,
        a: f.a,
        c: f.c,
        s: "Needs Assistance",
        dt: new Date(f.dec.at),
        d: f.dec.at.slice(0, 10),
        ll: BC[f.b] || [14.676, 121.044],
        t: "Sample case " + f.id,
      });
    }
  });
}
function expire() {
  if (!A) return;
  let ch = false;
  A.flags.forEach((f) => {
    if (!f.dec && ageH(f.at) > 24) {
      f.dec = {
        d: "Rejected",
        r: "Auto-rejected: unreviewed after 24 hours",
        by: "system",
        at: NOW(),
      };
      log("system", "Flagged report auto-rejected", f.id);
      ch = true;
    }
  });
  A.orgs.forEach((o) => {
    if (o.status === "Pending" && ageH(o.reg) > 168) {
      o.status = "Provisional";
      o.rv = {
        by: "system",
        at: NOW(),
        r: "7-day provisional verification (review unattended)",
      };
      log("system", "Provisional verification", o.name);
      ch = true;
    }
  });
  Object.entries(A.cm).forEach(([id, c]) => {
    if (c.status === "Rescue in Progress" && ageH(c.upd) > 72) {
      c.hist.push({
        from: "Rescue in Progress",
        to: "Needs Assistance",
        note: "Claim released after 72 h timeout; returned to re-routing",
        at: NOW(),
        by: "system",
      });
      A.arch[id] = (A.arch[id] || []).concat(c.hist);
      delete A.cm[id];
      const k = ALL().find((x) => x.id === id);
      if (k) k.s = "Needs Assistance";
      log("system", "Claim released (timeout)", id);
      ch = true;
    }
  });
  if (ch) sv();
  applyOv();
}
const dirOn = (id) => {
  const d = A && A.dir.find((x) => String(x.id) === String(id));
  return !d || d.on !== false;
};
const E = (s) => esc(s),
  tg = (t, c) =>
    `<span class="tag" style="${c ? `background:${c};color:#fff` : ""}">${E(t)}</span>`,
  OST = {
    Verified: "#43A66C",
    Provisional: "#3B82C4",
    Pending: "#9a7400",
    Rejected: "#D94A4A",
    "Documents Requested": "#667085",
  };
const sess = () => {
    if (!A) return null;
    const u = A.users.find((x) => x.id === SES);
    return u && u.status === "active" ? u : null;
  },
  myOrg = (u) => A.orgs.find((o) => o.id === u.org),
  canClaim = (o) => ["Verified", "Provisional"].includes(o.status);
const req = (r) => {
  const u = sess();
  if (!u || u.role !== r) {
    toast("Unauthorized: " + r + " role required.", 1);
    return null;
  }
  return u;
};
const T = (h, r) =>
    `<div class="tw tt"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.join("") || `<tr><td colspan="${h.length}">Nothing to show.</td></tr>`}</table></div>`,
  row = (c) => `<tr>${c.map((x) => `<td>${x}</td>`).join("")}</tr>`;
const sc = (t, v, ic, s) =>
  `<div class="card sc"><div class="sh"><span>${t}</span>${I(ic)}</div><div class="n">${v}</div><small>${s || ""}</small></div>`;
const fld = (id, l, t, x) =>
  `<label class="req" for="${id}">${l}</label><input id="${id}" type="${t || "text"}" ${x || ""}><div class="err" id="E_${id}"></div>`;
const dot = (s) =>
  `<span class="sd" style="background:${COL[s]}"></span>${STL[s]}`;
const TABS = {
  admin: [
    ["a-dash", "Overview"],
    ["a-flag", "Flagged Reports"],
    ["a-orgs", "Organization Verification"],
    ["a-dir", "Directory"],
    ["a-mon", "Case Monitoring"],
    ["a-acc", "Accounts"],
    ["a-audit", "Audit Log"],
  ],
  organization: [
    ["o-dash", "Dashboard"],
    ["o-browse", "Browse Cases"],
    ["o-my", "My Cases"],
    ["o-prof", "Profile"],
  ],
};
function openAcct(v) {
  AV = v;
  go("acct");
}
function navAcct() {
  const u = sess();
  AV = u ? (u.role === "admin" ? "a-dash" : "o-dash") : "login-org";
  go("acct");
}
function updNav() {
  const u = sess(),
    n = document.getElementById("navacct");
  if (n) n.innerHTML = u ? I("layout") + " Dashboard" : "";
  n && (n.style.display = u ? "" : "none");
  const r = $("rolego");
  if (r)
    r.innerHTML = u
      ? `<a href="#" class="lk" onclick="navAcct();return false">Go to ${u.role === "admin" ? "Administrator" : "Organization"} Dashboard</a>`
      : "";
}
function logout() {
  SES = null;
  try {
    sessionStorage.removeItem("pfs");
  } catch (e) {}
  if (A) {
    log("system", "Logout");
  }
  AV = "login-org";
  updNav();
  toStart();
}
function tp(id, b) {
  const i = $(id);
  i.type = i.type === "password" ? "text" : "password";
  b.setAttribute(
    "aria-label",
    i.type === "password" ? "Show password" : "Hide password",
  );
}
async function initAcct() {
  await ready;
  expire();
  const u = sess();
  let v = AV,
    h;
  if (!u) {
    if (!["login-org", "login-admin", "register", "reg-ok"].includes(v))
      v = "login-org";
    AV = v;
    h = VW[v]();
  } else {
    const m = u.role === "admin" ? "a-" : "o-";
    if (/^[ao]-/.test(v) && !v.startsWith(m))
      h =
        '<div class="card" style="max-width:520px;margin:auto"><h2>403 · Unauthorized</h2><p>Your role does not have access to this area.</p></div>';
    else {
      if (!v.startsWith(m) || !VW[v]) v = m + "dash";
      AV = v;
      h = VW[v](u);
    }
  }
  $("ahead").innerHTML = u
    ? `<div class="ph"><small>${u.role === "admin" ? "Administrator console" : "Organization workspace"}</small><h1>${u.role === "admin" ? "System Administrator" : E(myOrg(u).name)}</h1><p>${u.role === "admin" ? "Prototype demo data" : E(myOrg(u).type) + " · " + myOrg(u).status}</p></div>`
    : "";
  $("atabs").innerHTML = u
    ? TABS[u.role]
        .map(
          (t) =>
            `<button class="${t[0] === AV ? "on" : ""}" onclick="openAcct('${t[0]}')">${t[1]}</button>`,
        )
        .join("") +
      `<button onclick="logout()">${I("log-out", 15)} Log out</button>`
    : "";
  $("acctv").innerHTML = h;
  updNav();
  if (AV === "a-dash") setTimeout(adCh, 50);
}
function lf(role) {
  const ad = role === "admin";
  return `<div class="auth"><div class="ap">${logo(60, "#F1EBDD")}<h2>${ad ? "Administrator" : "Organization"} Portal</h2><p>${ad ? "Verify organizations, review flagged reports and monitor platform operations." : "Claim available cases, post rescue progress and manage your services."}</p></div><div class="af"><h2>Welcome back</h2><p style="color:var(--gray);margin:0 0 6px">Log in to continue.</p><form onsubmit="return doLogin('${role}',event)" novalidate><label for="le">Email</label><input id="le" type="email" autocomplete="username"><label for="lp">Password</label><div style="display:flex;gap:6px"><input id="lp" type="password" autocomplete="current-password"><button type="button" class="btn o" onclick="tp('lp',this)" aria-label="Show password">${I("eye")}</button></div><div class="err" id="le_e" role="alert"></div><button class="btn" style="margin-top:8px">${I("log-in")}Log in</button></form>${ad ? "" : '<p><a href="#" onclick="openAcct(\'register\');return false">Register your organization</a></p>'}<p><a href="#" onclick="toStart();return false">Back to start</a> · <a href="#" onclick="go('home');return false">Landing page</a></p><div class="note"><b>Demo accounts (prototype only):</b><br>${ad ? "admin@demo.pawfinder.test · DemoAdmin#2026" : "verified@demo.pawfinder.test (verified) · pending@demo.pawfinder.test (pending) · DemoOrg#2026"}</div></div></div>`;
}
async function doLogin(role, e) {
  e.preventDefault();
  await ready;
  sync();
  const em = $("le").value.trim().toLowerCase(),
    pw = $("lp").value,
    er = $("le_e");
  if (!em || !pw) {
    er.textContent = "Enter your email and password.";
    return;
  }
  const u = A.users.find((x) => x.email === em && x.role === role);
  if (!u || (await H(pw, u.salt)) !== u.hash) {
    er.textContent = "Invalid email or password.";
    return;
  }
  if (u.status !== "active") {
    er.textContent =
      "This account is suspended or deactivated. Contact an administrator.";
    return;
  }
  SES = u.id;
  try {
    sessionStorage.setItem("pfs", u.id);
  } catch (x) {}
  log(u.id, "Login", role);
  sv();
  AV = role === "admin" ? "a-dash" : "o-dash";
  initAcct();
}
async function doReg(e) {
  e.preventDefault();
  await ready;
  sync();
  const g = (id) => $(id).value.trim(),
    er = {};
  [
    ["rn", "Enter the organization name."],
    ["rc", "Enter the contact person."],
    ["rp", "Enter a contact number."],
    ["rd", "Add a short description."],
    ["ra", "Enter an address."],
    ["rcv", "Enter service coverage."],
  ].forEach(([k, m]) => {
    if (!g(k)) er[k] = m;
  });
  const em = g("re").toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) er.re = "Enter a valid email.";
  else if (A.users.some((u) => u.email === em))
    er.re = "This email is already registered.";
  if ($("rpw").value.length < 8) er.rpw = "Use at least 8 characters.";
  if ($("rpw").value !== $("rpw2").value) er.rpw2 = "Passwords do not match.";
  const ss = [...document.querySelectorAll(".svc:checked")].map((x) => x.value);
  if (!ss.length) er.svc = "Select at least one service.";
  const fl = [...$("rdoc").files];
  if (!fl.length) er.rdoc = "Upload at least one supporting document.";
  else if (
    fl.some((f) => !/\.(pdf|jpe?g|png)$/i.test(f.name) || f.size > 5 * 1048576)
  )
    er.rdoc = "Only PDF, JPG or PNG files up to 5 MB are allowed.";
  if (!$("rag").checked)
    er.rag = "You must agree to the privacy policy and terms.";
  [
    "rn",
    "rc",
    "re",
    "rp",
    "rpw",
    "rpw2",
    "rd",
    "ra",
    "rcv",
    "svc",
    "rdoc",
    "rag",
  ].forEach((k) => {
    const x = $("E_" + k);
    if (x) x.textContent = er[k] || "";
  });
  if (Object.keys(er).length) {
    const f = document.querySelector(".err:not(:empty)");
    f && f.scrollIntoView({ block: "center" });
    return;
  }
  const n = Date.now() % 1e7,
    id = "o" + n,
    uid = "u" + n;
  A.orgs.push({
    id,
    name: g("rn"),
    type: $("rt").value,
    contact: g("rc"),
    email: em,
    phone: g("rp"),
    desc: g("rd"),
    address: g("ra"),
    coverage: g("rcv"),
    services: ss,
    capacity: $("rcap").value,
    docs: fl.map((f) => f.name),
    status: "Pending",
    reg: NOW(),
  });
  A.users.push({
    id: uid,
    email: em,
    role: "organization",
    salt: "s" + uid,
    hash: await H($("rpw").value, "s" + uid),
    status: "active",
    org: id,
  });
  log(uid, "Organization registered", g("rn"));
  sv();
  AV = "reg-ok";
  initAcct();
}
function claim(id) {
  const u = req("organization");
  if (!u) return;
  sync();
  const o = myOrg(u);
  if (!canClaim(o))
    return toast(
      "Your organization is not verified yet. Claiming is disabled.",
      1,
    );
  const c = ALL().find((x) => x.id === id);
  if (!c) return toast("Case not found.", 1);
  if (A.cm[id])
    return toast(
      "This case has already been claimed by another organization.",
      1,
    );
  if (FIN.includes(c.s))
    return toast("This case is not eligible for claiming.", 1);
  const t = NOW();
  A.cm[id] = {
    org: o.id,
    at: t,
    upd: t,
    status: "Rescue in Progress",
    hist: [
      {
        from: c.s,
        to: "Rescue in Progress",
        note: "Case claimed",
        at: t,
        by: o.name,
      },
    ],
  }; /* check-and-set in one synchronous step (prototype stand-in for an atomic server operation) */
  log(u.id, "Case claimed", id);
  A.notes.unshift({
    at: t,
    to: "reporter+admin",
    t: id + " claimed by " + o.name,
  });
  sv();
  applyOv();
  toast("Case claimed. It is now assigned to your organization.");
  initAcct();
}
function upd(id) {
  const u = req("organization");
  if (!u) return;
  sync();
  const o = myOrg(u),
    c = A.cm[id];
  if (!c || c.org !== o.id)
    return toast("You can only update cases claimed by your organization.", 1);
  const n = $("nn_" + id).value.trim(),
    s = $("ns_" + id).value,
    f = $("np_" + id).files[0],
    er = $("ne_" + id);
  if (!n) {
    er.textContent = "Progress notes are required.";
    return;
  }
  if (f && (!/\.(jpe?g|png)$/i.test(f.name) || f.size > 5 * 1048576)) {
    er.textContent = "Photo must be JPG or PNG up to 5 MB.";
    return;
  }
  c.hist.push({
    from: c.status,
    to: s,
    note: n,
    at: NOW(),
    by: o.name,
    photo: f ? f.name : "",
  });
  c.status = s;
  c.upd = NOW();
  log(u.id, "Case status updated", id + " → " + s);
  A.notes.unshift({ at: NOW(), to: "reporter+admin", t: id + " is now " + s });
  sv();
  applyOv();
  toast("Status updated. Reporter and administrator notified (simulated).");
  initAcct();
}
function saveProf() {
  const u = req("organization");
  if (!u) return;
  sync();
  const o = myOrg(u),
    g = (id) => $(id).value.trim(),
    er = $("E_prof"),
    ss = [...document.querySelectorAll(".psv:checked")].map((x) => x.value);
  if (!g("pn") || !g("pa") || !g("pcv") || !g("pp") || !g("pd") || !ss.length) {
    er.textContent =
      "Name, address, coverage, contact number, description and at least one service are required.";
    return;
  }
  const fl = [...$("pdoc").files];
  if (
    fl.some((f) => !/\.(pdf|jpe?g|png)$/i.test(f.name) || f.size > 5 * 1048576)
  ) {
    er.textContent = "Documents must be PDF, JPG or PNG up to 5 MB.";
    return;
  }
  const crit =
    g("pn") !== o.name || $("pt").value !== o.type || g("pa") !== o.address;
  Object.assign(o, {
    name: g("pn"),
    type: $("pt").value,
    address: g("pa"),
    coverage: g("pcv"),
    phone: g("pp"),
    capacity: $("pcap").value,
    desc: g("pd"),
    services: ss,
  });
  o.docs = o.docs.concat(fl.map((f) => f.name));
  if (crit && o.status === "Verified") {
    o.status = "Pending";
    o.rv = {
      by: "system",
      at: NOW(),
      r: "Critical profile information changed; re-review required",
    };
    log(u.id, "Re-review triggered", o.name);
  }
  if (o.status === "Documents Requested" && fl.length) {
    o.status = "Pending";
  }
  log(u.id, "Profile updated", o.name);
  sv();
  toast("Profile saved.");
  initAcct();
}
function flagAct(id, d) {
  const u = req("admin");
  if (!u) return;
  sync();
  const f = A.flags.find((x) => x.id === id),
    r = $("fr_" + id).value.trim();
  if (!f || f.dec) return;
  if (!r) {
    $("fe_" + id).textContent = "A reason is required.";
    return;
  }
  const rv = { d, by: u.id, at: NOW(), r };
  f.revs.push(rv);
  if (d !== "Info requested") f.dec = rv;
  log(u.id, "Flag " + d, id + ": " + r);
  sv();
  applyOv();
  initAcct();
}
function orgAct(id, d) {
  const u = req("admin");
  if (!u) return;
  sync();
  const o = A.orgs.find((x) => x.id === id),
    r = $("vr_" + id).value.trim();
  if (!r) {
    $("ve_" + id).textContent = "A reason is required.";
    return;
  }
  o.status = d;
  o.rv = { by: u.id, at: NOW(), r };
  log(u.id, "Org " + d, o.name + ": " + r);
  sv();
  initAcct();
}
function dirAct(id, k) {
  const u = req("admin");
  if (!u) return;
  sync();
  let d = A.dir.find((x) => String(x.id) === String(id));
  if (!d) {
    d = { id, on: true, flag: false, fails: 0 };
    A.dir.push(d);
  }
  if (k === "on") d.on = d.on === false;
  else d.flag = !d.flag;
  log(u.id, "Directory " + k, String(id));
  sv();
  initAcct();
}
function dirAdd() {
  const u = req("admin");
  if (!u) return;
  sync();
  const n = $("dn").value.trim(),
    c = $("dc").value.trim();
  if (!n || !c) {
    $("de").textContent = "Name and coverage are required.";
    return;
  }
  A.dir.push({
    id: "d" + (Date.now() % 1e7),
    custom: true,
    name: n,
    type: $("dt").value,
    cov: c,
    on: true,
    flag: false,
    fails: 0,
  });
  log(u.id, "Directory entry added", n);
  sv();
  initAcct();
}
function accAct(id) {
  const u = req("admin");
  if (!u || u.id === id) return;
  sync();
  const x = A.users.find((y) => y.id === id);
  x.status = x.status === "active" ? "suspended" : "active";
  log(u.id, "Account " + x.status, x.email);
  sv();
  initAcct();
}
function blist(u) {
  const o = myOrg(u),
    q = BF.q.toLowerCase();
  let L = ALL().filter(
    (c) =>
      (!q || (c.id + c.b + city(c)).toLowerCase().includes(q)) &&
      (!BF.a || c.a === BF.a) &&
      (!BF.c || c.c === BF.c) &&
      (!BF.s ||
        (BF.s === "Available"
          ? !A.cm[c.id] && !FIN.includes(c.s)
          : c.s === BF.s)),
  );
  L = L.map((c) => [c, score(o, c)])
    .sort((x, y) => y[1] - x[1])
    .slice(0, 25);
  return T(
    ["ID", "Animal", "Condition", "Area", "Status", "Match", "Action"],
    L.map(([c, s]) =>
      row([
        c.id,
        c.a,
        c.c,
        E(c.b) + (city(c) ? ", " + city(c) : ""),
        dot(c.s),
        s + "%",
        `<button class="btn o sm" onclick="CV='${c.id}';openAcct('o-case')">Details</button>` +
          (canClaim(o) && !A.cm[c.id] && !FIN.includes(c.s)
            ? ` <button class="btn sm" onclick="claim('${c.id}')">Claim Case</button>`
            : A.cm[c.id]
              ? " " + tg("Claimed")
              : ""),
      ]),
    ),
  );
}
function bf(k, v) {
  BF[k] = v;
  $("blist").innerHTML = blist(sess());
}
function adCh() {
  const all = ALL();
  ch("aS", {
    type: "bar",
    data: {
      labels: STK.map((k) => STL[k]),
      datasets: [
        {
          data: STK.map((k) => all.filter((c) => c.s === k).length),
          backgroundColor: STK.map((k) => COL[k]),
          borderRadius: 4,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
  const cn = A.orgs.map((o) => [
    o.name,
    Object.values(A.cm).filter((c) => c.org === o.id).length,
  ]);
  ch("aO", {
    type: "bar",
    data: {
      labels: cn.map((x) => x[0]),
      datasets: [
        {
          label: "Claimed cases",
          data: cn.map((x) => x[1]),
          backgroundColor: "#245C45",
          borderRadius: 4,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { x: { beginAtZero: true, ticks: { precision: 0 } } },
    },
  });
}
const VW = {
  "login-org": () => lf("organization"),
  "login-admin": () => lf("admin"),
  "reg-ok": () =>
    `<div class="card" style="max-width:520px;margin:auto"><h2>Registration received</h2><p>Your organization account was created with <b>Pending Verification</b> status. Verification is required before you can claim cases. You can log in to view your status and update your profile or documents.</p><button class="btn" onclick="openAcct('login-org')">Go to Organization Login</button></div>`,
  register: () =>
    `<div class="auth wide"><div class="ap">${logo(60, "#F1EBDD")}<h2>Join PawFinder</h2><p>Register your rescue group, shelter, clinic or service.</p><ul><li>Browse and claim cases</li><li>Share rescue progress</li><li>Reach your community</li></ul></div><div class="af"><h2>Register Your Organization</h2><div class="note">Accounts start as Pending Verification. Administrator accounts cannot be registered here.</div><p><a href="#" onclick="toStart();return false">Back to start</a> · <a href="#" onclick="go('home');return false">Landing page</a></p><form onsubmit="return doReg(event)" novalidate><div class="g2"><div>${fld("rn", "Organization or provider name")}</div><div><label class="req" for="rt">Organization type</label><select id="rt">${TYPES.map((t) => `<option>${t}</option>`).join("")}</select></div><div>${fld("rc", "Contact person")}</div><div>${fld("re", "Email", "email")}</div><div>${fld("rp", "Contact number")}</div><div><label for="rcap">Current capacity</label><select id="rcap"><option>Low</option><option selected>Moderate</option><option>High</option></select></div><div>${fld("rpw", "Password (min. 8 characters)", "password", 'autocomplete="new-password"')}</div><div>${fld("rpw2", "Confirm password", "password", 'autocomplete="new-password"')}</div></div>${fld("ra", "Address")}${fld("rcv", "Service coverage (cities/areas)")}<label class="req" for="rd">Organization description</label><textarea id="rd" rows="3"></textarea><div class="err" id="E_rd"></div><label class="req">Available services</label><div class="bar chk">${SVC.map((s) => `<label class="ck"><input class="svc" type="checkbox" value="${s}" style="width:auto"> ${s}</label>`).join("")}</div><div class="err" id="E_svc"></div><label class="req" for="rdoc">Supporting documents (PDF/JPG/PNG, max 5 MB each)</label><input id="rdoc" type="file" multiple accept=".pdf,.jpg,.jpeg,.png"><div class="err" id="E_rdoc"></div><label style="font-weight:500"><input id="rag" type="checkbox" style="width:auto"> I agree to the privacy policy and terms.</label><div class="err" id="E_rag"></div><button class="btn" style="margin-top:8px">Register</button></form></div></div>`,
  "o-dash": (u) => {
    const o = myOrg(u),
      all = ALL(),
      mine = Object.entries(A.cm).filter(([, c]) => c.org === o.id),
      n = (s) => mine.filter(([, c]) => c.status === s).length,
      res = mine.filter(([, c]) => c.status === "Rescued"),
      rec = all
        .filter((c) => !A.cm[c.id] && !FIN.includes(c.s))
        .map((c) => [c, score(o, c)])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
      av = all.filter((c) => !A.cm[c.id] && !FIN.includes(c.s)).length,
      ms = res.length
        ? Math.round(
            res.reduce(
              (s, [, c]) => s + (new Date(c.upd) - new Date(c.at)),
              0,
            ) /
              res.length /
              36e5,
          ) + " h average to resolve"
        : "No resolved cases yet",
      ev = mine
        .flatMap(([id, c]) => c.hist.map((h) => ({ ...h, id })))
        .sort((a, b) => b.at.localeCompare(a.at))
        .slice(0, 5),
      msg = {
        Verified: "You can claim available cases.",
        Provisional:
          "Provisional status applied after 7 days without review; claiming is enabled while review is pending.",
        Rejected:
          "Verification was rejected. Update your profile and documents, or contact an administrator.",
        "Documents Requested":
          "Additional documents were requested. Upload them under Profile.",
        Pending:
          "Verification is required before claiming cases. You can browse cases and update your profile and documents.",
      }[o.status];
    return `<div class="card" style="border-left:6px solid ${OST[o.status]}">${I("shield-check")} Verification status: ${tg(o.status, OST[o.status])}<br><small>${msg}${o.rv ? " Note: " + E(o.rv.r) : ""}</small></div><div class="s4 odash-stats">${sc("Available cases", av, "clipboard-list", "Relevant ranked by match")}${sc("Claimed by us", mine.length, "building-2")}${sc("In progress", n("Rescue in Progress"), "navigation")}${sc("Rescued", n("Rescued"), "heart-handshake")}${sc("Unable to rescue", n("Unable to Rescue"), "triangle-alert")}${sc("Resolution", res.length, "chart-no-axes-combined", ms)}</div><div class="odash-head"><h3>Recommended for your services and coverage</h3><button class="btn o sm" onclick="openAcct('o-browse')">View all cases</button></div>${T(
      ["Case", "Condition", "Area", "Match", ""],
      rec.map(([c, s]) =>
        row([
          c.id,
          c.a + " · " + c.c,
          E(c.b),
          `<span class="odash-match"><span><i style="width:${s}%"></i></span><b>${s}%</b></span>`,
          `<button class="btn o sm" onclick="CV='${c.id}';openAcct('o-case')">Details</button>`,
        ]),
      ),
    )}<div class="odash-head"><h3>Recent case updates</h3></div>${ev.length ? T(
      ["Time", "Case", "Change", "Notes"],
      ev.map((h) => row([fd(h.at), h.id, h.from + " → " + h.to, E(h.note)])),
    ) : '<div class="card odash-empty"><b>No updates yet</b><p>Claim a case and its progress will show up here.</p></div>'}`;
  },
  "o-browse": (u) =>
    `<h2>Browse Cases</h2><div class="bar"><input placeholder="Search ID, barangay or city" oninput="bf('q',this.value)" aria-label="Search" value="${E(BF.q)}"><select onchange="bf('a',this.value)" aria-label="Animal"><option value="">All animals</option><option>Dog</option><option>Cat</option><option>Other</option></select><select onchange="bf('c',this.value)" aria-label="Condition"><option value="">All conditions</option>${["Injured", "Sick", "Abandoned", "Stray", "Malnourished"].map((x) => `<option>${x}</option>`).join("")}</select><select onchange="bf('s',this.value)" aria-label="Status"><option value="">All statuses</option><option value="Available">Available to claim</option>${STK.map((k) => `<option value="${k}">${STL[k]}</option>`).join("")}</select></div>${canClaim(myOrg(u)) ? "" : '<div class="note">Your organization is not verified: you can browse cases but cannot claim them.</div>'}<div id="blist">${blist(u)}</div>`,
  "o-case": (u) => {
    const o = myOrg(u),
      c = ALL().find((x) => x.id === CV);
    if (!c) return '<div class="card">Case not found.</div>';
    const cl = A.cm[c.id],
      h = hid(c.id),
      ok = canClaim(o) && !cl && !FIN.includes(c.s);
    return `<button class="btn o sm" onclick="openAcct('o-browse')">${I("arrow-left")}Back</button><div class="card" style="margin-top:10px"><h2>${c.id}</h2><div style="display:flex;gap:14px;flex-wrap:wrap"><div class="aic" style="width:110px;height:110px" title="No photo in demo">${I("image-plus", 34)}</div><div class="tw tt" style="flex:1;min-width:260px"><table><tr><td>Status</td><td>${dot(c.s)}</td></tr><tr><td>Reported</td><td>${fd(c.dt)}</td></tr><tr><td>Animal / condition</td><td>${c.a} · ${c.c}</td></tr><tr><td>Approx. location</td><td>${E(c.b)}${city(c) ? ", " + city(c) : ""} (${c.ll.map((x) => (+x).toFixed(2)).join(", ")})</td></tr><tr><td>ML triage (simulated)</td><td>Species ${c.a} · urgency ${c.s === "Urgent" ? "High" : "Routine"} · confidence ${72 + (h % 24)}% · credibility ${70 + (h % 25)}%</td></tr><tr><td>Recommended services</td><td>${(REC[c.c] || ["Rescue"]).join(", ")}</td></tr><tr><td>Match for your organization</td><td>${score(o, c)}%</td></tr></table></div></div><p><small>Reporter contact details are not shown here; they would be shared through the notification workflow only after a claim (not implemented in this prototype).</small></p>${ok ? `<button class="btn" onclick="claim('${c.id}')">Claim Case</button>` : `<div class="note">${cl ? (cl.org === o.id ? "Claimed by your organization." : "Already claimed by another organization.") : canClaim(o) ? "Not eligible for claiming." : "Verification is required before claiming."}</div>`}</div>`;
  },
  "o-my": (u) => {
    const o = myOrg(u),
      mine = Object.entries(A.cm).filter(
        ([, c]) => c.org === o.id && (MF === "All" || c.status === MF),
      );
    return (
      `<h2>My Cases</h2><div class="seg">${["Rescue in Progress", "Rescued", "Unable to Rescue", "All"].map((s) => `<button class="${s === MF ? "on" : ""}" onclick="MF='${s}';initAcct()">${s}</button>`).join("")}</div>` +
      (mine
        .map(([id, c]) => {
          const k = ALL().find((x) => x.id === id) || {};
          return (
            `<div class="card" style="margin-top:12px"><b>${id}</b> · ${k.a || ""} · ${k.c || ""} · ${E(k.b || "")} &nbsp;${dot(c.status)}<br><small>Claimed ${fd(c.at)} · last update ${fd(c.upd)}</small>` +
            (c.status === "Rescue in Progress"
              ? `<div class="g2"><div><label for="ns_${id}">New status</label><select id="ns_${id}"><option>Rescue in Progress</option><option>Rescued</option><option>Unable to Rescue</option></select></div><div><label for="np_${id}">Progress photo (optional)</label><input id="np_${id}" type="file" accept=".jpg,.jpeg,.png"></div></div><label class="req" for="nn_${id}">Progress notes</label><textarea id="nn_${id}" rows="2"></textarea><div class="err" id="ne_${id}"></div><button class="btn sm" onclick="upd('${id}')">Update status</button>`
              : "") +
            `<details><summary>Status history (${c.hist.length})</summary>${c.hist.map((h) => `<div><small>${fd(h.at)} · ${h.from} → ${h.to} · ${E(h.by)}<br>${E(h.note)}${h.photo ? " · photo: " + E(h.photo) : ""}</small></div>`).join("")}</details></div>`
          );
        })
        .join("") ||
        '<div class="card" style="margin-top:12px">No cases in this view.</div>')
    );
  },
  "o-prof": (u) => {
    const o = myOrg(u);
    return `<h2>Organization Profile</h2><div class="card">Verification status: ${tg(o.status, OST[o.status])}<div class="note">You cannot change your verification status. Changing name, type or address of a verified organization sends it back for re-review.</div><div class="g2"><div>${fld("pn", "Organization name", "text", `value="${E(o.name)}"`)}</div><div><label for="pt">Type</label><select id="pt">${TYPES.map((t) => `<option ${t === o.type ? "selected" : ""}>${t}</option>`).join("")}</select></div><div>${fld("pa", "Address", "text", `value="${E(o.address)}"`)}</div><div>${fld("pcv", "Service coverage", "text", `value="${E(o.coverage)}"`)}</div><div>${fld("pp", "Public contact number", "text", `value="${E(o.phone)}"`)}</div><div><label for="pcap">Capacity</label><select id="pcap">${["Low", "Moderate", "High"].map((t) => `<option ${t === o.capacity ? "selected" : ""}>${t}</option>`).join("")}</select></div></div><label for="pd">Description</label><textarea id="pd" rows="3">${E(o.desc)}</textarea><label>Services</label><div class="bar chk">${SVC.map((s) => `<label class="ck"><input class="psv" type="checkbox" value="${s}" style="width:auto" ${o.services.includes(s) ? "checked" : ""}> ${s}</label>`).join("")}</div><label for="pdoc">Add supporting documents</label><input id="pdoc" type="file" multiple accept=".pdf,.jpg,.jpeg,.png"><small>Current: ${o.docs.map(E).join(", ")}</small><div class="err" id="E_prof" role="alert"></div><button class="btn" onclick="saveProf()">Save profile</button></div>`;
  },
  "a-dash": () => {
    const all = ALL(),
      n = (f) => all.filter(f).length;
    return `<h2>Administrator Overview</h2><div class="note">Demonstration data: generated sample dataset, the same source as Rescue Statistics.</div><div class="s4">${[
      sc("Total reported cases", all.length, "clipboard-list"),
      sc(
        "Successfully rescued",
        n((c) => c.s === "Rescued"),
        "heart-handshake",
      ),
      sc(
        "Pending assistance",
        n((c) => c.s === "Urgent" || c.s === "Needs Assistance"),
        "triangle-alert",
      ),
      sc(
        "In progress",
        n((c) => c.s === "Rescue in Progress"),
        "navigation",
      ),
      sc(
        "Reports awaiting review",
        A.flags.filter((f) => !f.dec).length,
        "search",
      ),
      sc(
        "Organizations awaiting verification",
        A.orgs.filter((o) => o.status === "Pending").length,
        "building-2",
      ),
    ].join(
      "",
    )}</div><div class="dg"><div class="card"><h3>Cases by status</h3><div class="chartc"><canvas id="aS"></canvas></div></div><div class="card"><h3>Organization activity (claims)</h3><div class="chartc"><canvas id="aO"></canvas></div></div><div class="card wide"><h3>Recent system activity</h3>${T(
      ["Time", "Actor", "Action", "Detail"],
      A.audit
        .slice(0, 8)
        .map((a) => row([fd(a.at), E(a.by), E(a.act), E(a.det)])),
    )}</div></div>`;
  },
  "a-flag": () => {
    const P = A.flags.filter((f) => !f.dec),
      D = A.flags.filter((f) => f.dec);
    return (
      `<h2>Flagged Report Review</h2><div class="note">Only flagged or low-confidence reports appear here; high-credibility, high-confidence reports follow automatic publication. Reports unreviewed after 24 hours are auto-rejected.</div>` +
      (P.map(
        (f) =>
          `<div class="card" style="margin-bottom:12px"><div style="display:flex;gap:14px;flex-wrap:wrap"><div class="aic" style="width:84px;height:84px" title="No photo in demo">${I("image-plus", 28)}</div><div style="flex:1;min-width:220px"><b>${f.id}</b> · ${f.a} · ${f.c}<br><small>Approx. location: ${E(f.b)} · Credibility ${f.cred}% · ML confidence ${f.conf}%<br>Flag reason: ${E(f.reason)}<br>Flagged ${fd(f.at)} · auto-rejects in about ${Math.max(0, Math.round(24 - ageH(f.at)))} h</small></div></div><label for="fr_${f.id}">Decision reason (required)</label><input id="fr_${f.id}"><div class="err" id="fe_${f.id}"></div><div class="bar"><button class="btn sm" onclick="flagAct('${f.id}','Approved')">Approve</button><button class="btn o sm" onclick="flagAct('${f.id}','Info requested')">Request information</button><button class="btn r sm" onclick="flagAct('${f.id}','Rejected')">Reject</button></div>${f.revs.map((r) => `<small>${fd(r.at)} · ${r.d} · ${r.by}: ${E(r.r)}</small>`).join("<br>")}</div>`,
      ).join("") || '<div class="card">No reports awaiting review.</div>') +
      `<h3>Decided</h3>` +
      T(
        ["ID", "Report", "Decision", "By", "When", "Reason"],
        D.map((f) =>
          row([
            f.id,
            f.a + " · " + f.c + " · " + E(f.b),
            f.dec.d,
            E(f.dec.by),
            fd(f.dec.at),
            E(f.dec.r),
          ]),
        ),
      )
    );
  },
  "a-orgs": () =>
    `<h2>Organization Verification</h2><div class="note">Pending organizations unattended for 7 days become Provisional. Verification is not required for public reporting or viewing published cases.</div>` +
    A.orgs
      .map(
        (o) =>
          `<div class="card" style="margin-bottom:12px"><b>${E(o.name)}</b> ${tg(o.status, OST[o.status])} ${tg(o.type)}<details><summary>Inspect details and documents</summary><table class="tt"><tr><td>Contact person</td><td>${E(o.contact)}</td></tr><tr><td>Email</td><td>${E(o.email)}</td></tr><tr><td>Coverage</td><td>${E(o.coverage)}</td></tr><tr><td>Services</td><td>${o.services.join(", ")}</td></tr><tr><td>Capacity</td><td>${E(o.capacity)}</td></tr><tr><td>Description</td><td>${E(o.desc)}</td></tr><tr><td>Documents</td><td>${o.docs.map(E).join(", ")} (file contents are not stored in this prototype)</td></tr><tr><td>Registered</td><td>${fd(o.reg)}</td></tr>${o.rv ? `<tr><td>Last decision</td><td>${E(o.rv.r)} · ${fd(o.rv.at)} · ${E(o.rv.by)}</td></tr>` : ""}</table></details><input id="vr_${o.id}" placeholder="Decision reason (required)" style="margin:8px 0"><div class="err" id="ve_${o.id}"></div><div class="bar"><button class="btn sm" onclick="orgAct('${o.id}','Verified')">Approve</button><button class="btn o sm" onclick="orgAct('${o.id}','Documents Requested')">Request documents</button><button class="btn r sm" onclick="orgAct('${o.id}','Rejected')">Reject</button></div></div>`,
      )
      .join(""),
  "a-dir": () => {
    const it = ORGS.map((o) => ({
      id: o.id,
      name: o.n,
      type: o.t,
      cov: o.ad,
      ch: o.ph + " · " + o.em,
      d: A.dir.find((x) => String(x.id) === String(o.id)) || {
        on: true,
        fails: 0,
      },
    })).concat(
      A.dir
        .filter((d) => d.custom)
        .map((d) => ({
          id: d.id,
          name: d.name,
          type: d.type,
          cov: d.cov,
          ch: "—",
          d,
        })),
    );
    return (
      `<h2>Organization Directory</h2><div class="note">Static directory entries (sample data) are separate from the ${A.orgs.length} registered organization accounts managed under Organization Verification. Deactivated entries disappear from the public organizations map.</div>` +
      T(
        [
          "Name",
          "Type",
          "Coverage",
          "Contact channels",
          "Notification delivery",
          "State",
          "Actions",
        ],
        it.map((i) =>
          row([
            E(i.name),
            i.type,
            E(i.cov),
            E(i.ch),
            i.d.fails >= 3
              ? tg("Repeated failures (" + i.d.fails + ")", "#D94A4A")
              : i.d.fails
                ? i.d.fails + " failed"
                : "OK",
            i.d.flag
              ? tg("Flagged", "#D94A4A")
              : i.d.on === false
                ? tg("Inactive", "#667085")
                : tg("Active", "#43A66C"),
            `<button class="btn o sm" onclick="dirAct('${i.id}','on')">${i.d.on === false ? "Activate" : "Deactivate"}</button> <button class="btn o sm" onclick="dirAct('${i.id}','flag')">${i.d.flag ? "Unflag" : "Flag"}</button>`,
          ]),
        ),
      ) +
      `<div class="card" style="margin-top:12px"><h3>Add directory entry</h3><div class="g2"><div><label for="dn">Name</label><input id="dn"></div><div><label for="dt">Type</label><select id="dt">${["Animal Rescue", "Animal Shelter", "Veterinary Clinic", "Transport Provider", "Neutering Provider", "Other"].map((x) => `<option>${x}</option>`).join("")}</select></div></div><label for="dc">Coverage</label><input id="dc"><div class="err" id="de"></div><button class="btn sm" onclick="dirAdd()">Add entry</button></div>`
    );
  },
  "a-mon": () => {
    const L = ALL()
        .filter((c) => !FIN.includes(c.s))
        .map((c) => ({ c, h: ageH(c.dt), cl: A.cm[c.id] }))
        .sort((a, b) => b.h - a.h),
      un = L.filter((x) => !x.cl),
      st = L.filter((x) => x.cl && ageH(x.cl.upd) > 48);
    return (
      `<h2>Case and Escalation Monitoring</h2><div class="note">Read-only: claimed cases stay the responsibility of the claiming organization. Escalation to the public unclaimed board and LGU/barangay contacts is simulated from case age.</div><div class="s4">${sc("Unclaimed", un.length, "clipboard-list")}${sc("Overdue (>48 h)", un.filter((x) => x.h > 48).length, "triangle-alert")}${sc("Escalated (>72 h)", un.filter((x) => x.h > 72).length, "map-pin")}${sc("Stalled claims", st.length, "navigation")}</div>` +
      T(
        ["Case", "Status", "Age", "Claimed by", "Escalation"],
        L.slice(0, 20).map((x) =>
          row([
            x.c.id,
            STL[x.c.s],
            Math.round(x.h) + " h",
            x.cl
              ? E((A.orgs.find((o) => o.id === x.cl.org) || {}).name || "")
              : "Unclaimed",
            x.cl
              ? ageH(x.cl.upd) > 48
                ? "Stalled; claim released at 72 h"
                : "Active"
              : x.h > 72
                ? "Escalated to public unclaimed board + LGU/barangay (simulated) · " +
                  fd(new Date(new Date(x.c.dt).getTime() + 72 * 36e5))
                : x.h > 48
                  ? "Overdue: re-notified (simulated)"
                  : "Within claim window",
          ]),
        ),
      ) +
      `<h3 style="margin-top:16px">Notification log (simulated)</h3>` +
      T(
        ["Time", "To", "Message"],
        A.notes.slice(0, 8).map((n) => row([fd(n.at), n.to, E(n.t)])),
      )
    );
  },
  "a-acc": (u) =>
    `<h2>User and Security Management</h2><div class="note">Roles: admin, organization. Passwords are stored only as salted hashes and are never shown. There is no public administrator registration.</div>` +
    T(
      ["Email", "Role", "Organization", "Status", "Action"],
      A.users.map((x) =>
        row([
          E(x.email),
          x.role,
          E((A.orgs.find((o) => o.id === x.org) || {}).name || "—"),
          tg(x.status, x.status === "active" ? "#43A66C" : "#667085"),
          x.id === u.id
            ? "(you)"
            : `<button class="btn o sm" onclick="accAct('${x.id}')">${x.status === "active" ? "Suspend" : "Activate"}</button>`,
        ]),
      ),
    ),
  "a-audit": () =>
    `<h2>Audit Log</h2>` +
    T(
      ["Time", "Actor", "Action", "Detail"],
      A.audit
        .slice(0, 100)
        .map((a) => row([fd(a.at), E(a.by), E(a.act), E(a.det)])),
    ),
};
PT.layout =
  '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>';
ready.then(() => {
  applyOv();
  updNav();
});

function toStart() {
  // The landing page is its own file
  if (!$("welcome")) {
    location.href = "index.html";
    return;
  }
  window.scrollTo(0, 0);
  updNav();
}
ico();
updNav();

/* ---------- Next original script block ---------- */

/* Philippines-only vector basemap (Natural Earth 10m, simplified). No other countries are drawn and no tile server is used. */
const PHC = [
  [
    [
      [120.848, 5.571],
      [120.873, 5.573],
      [120.891, 5.558],
      [120.905, 5.537],
      [120.909, 5.521],
      [120.898, 5.499],
      [120.88, 5.495],
      [120.851, 5.505],
      [120.823, 5.534],
      [120.823, 5.553],
      [120.848, 5.571],
    ],
  ],
  [
    [
      [121.903, 6.034],
      [121.928, 6.046],
      [121.942, 6.046],
      [121.939, 6.029],
      [121.913, 6.015],
      [121.87, 6.0],
      [121.859, 6.002],
      [121.805, 6.037],
      [121.784, 6.059],
      [121.777, 6.078],
      [121.795, 6.074],
      [121.845, 6.042],
      [121.87, 6.034],
      [121.903, 6.034],
    ],
  ],
  [
    [
      [125.78, 6.985],
      [125.794, 6.939],
      [125.776, 6.893],
      [125.744, 6.937],
      [125.737, 6.979],
      [125.722, 7.015],
      [125.719, 7.052],
      [125.679, 7.066],
      [125.672, 7.082],
      [125.675, 7.104],
      [125.697, 7.126],
      [125.701, 7.177],
      [125.715, 7.196],
      [125.783, 7.135],
      [125.787, 7.113],
      [125.78, 6.985],
    ],
  ],
  [
    [
      [122.972, 7.383],
      [122.943, 7.39],
      [122.954, 7.363],
      [122.95, 7.356],
      [122.943, 7.349],
      [122.925, 7.349],
      [122.882, 7.321],
      [122.857, 7.315],
      [122.842, 7.294],
      [122.817, 7.295],
      [122.799, 7.321],
      [122.795, 7.385],
      [122.803, 7.417],
      [122.828, 7.43],
      [122.842, 7.424],
      [122.867, 7.397],
      [122.882, 7.397],
      [122.889, 7.407],
      [122.893, 7.432],
      [122.903, 7.437],
      [122.925, 7.43],
      [122.972, 7.383],
    ],
  ],
  [
    [
      [125.974, 9.695],
      [126.003, 9.676],
      [125.981, 9.617],
      [125.985, 9.59],
      [125.971, 9.57],
      [125.945, 9.566],
      [125.953, 9.582],
      [125.945, 9.588],
      [125.924, 9.59],
      [125.924, 9.597],
      [125.938, 9.597],
      [125.938, 9.603],
      [125.917, 9.617],
      [125.917, 9.61],
      [125.917, 9.619],
      [125.917, 9.629],
      [125.924, 9.651],
      [125.938, 9.664],
      [125.938, 9.7],
      [125.927, 9.715],
      [125.935, 9.761],
      [125.953, 9.769],
      [125.96, 9.747],
      [125.974, 9.755],
      [125.974, 9.695],
    ],
  ],
  [
    [
      [126.568, 7.3],
      [126.619, 7.277],
      [126.579, 7.201],
      [126.55, 7.184],
      [126.529, 7.13],
      [126.475, 7.066],
      [126.467, 7.039],
      [126.467, 7.003],
      [126.453, 6.983],
      [126.417, 6.979],
      [126.349, 7.0],
      [126.323, 6.978],
      [126.309, 6.949],
      [126.302, 6.893],
      [126.345, 6.849],
      [126.349, 6.794],
      [126.338, 6.787],
      [126.309, 6.799],
      [126.291, 6.826],
      [126.269, 6.89],
      [126.244, 6.919],
      [126.212, 6.934],
      [126.19, 6.925],
      [126.194, 6.883],
      [126.187, 6.883],
      [126.172, 6.903],
      [126.169, 6.883],
      [126.208, 6.806],
      [126.255, 6.767],
      [126.259, 6.745],
      [126.244, 6.704],
      [126.23, 6.616],
      [126.226, 6.469],
      [126.201, 6.284],
      [126.187, 6.287],
      [126.176, 6.363],
      [126.14, 6.387],
      [126.136, 6.431],
      [126.115, 6.478],
      [126.1, 6.493],
      [126.082, 6.64],
      [126.097, 6.746],
      [126.086, 6.782],
      [126.079, 6.843],
      [126.021, 6.866],
      [125.985, 6.92],
      [125.978, 6.939],
      [125.985, 7.006],
      [125.974, 7.028],
      [125.902, 7.101],
      [125.891, 7.157],
      [125.852, 7.255],
      [125.852, 7.336],
      [125.845, 7.351],
      [125.827, 7.356],
      [125.809, 7.351],
      [125.686, 7.275],
      [125.668, 7.256],
      [125.654, 7.216],
      [125.661, 7.15],
      [125.639, 7.089],
      [125.603, 7.055],
      [125.575, 7.039],
      [125.51, 7.015],
      [125.488, 6.979],
      [125.481, 6.914],
      [125.423, 6.849],
      [125.402, 6.812],
      [125.387, 6.768],
      [125.377, 6.674],
      [125.398, 6.598],
      [125.405, 6.589],
      [125.423, 6.583],
      [125.434, 6.588],
      [125.431, 6.616],
      [125.467, 6.594],
      [125.535, 6.513],
      [125.553, 6.525],
      [125.575, 6.517],
      [125.589, 6.5],
      [125.596, 6.481],
      [125.6, 6.427],
      [125.643, 6.345],
      [125.647, 6.299],
      [125.708, 6.15],
      [125.711, 6.112],
      [125.693, 6.061],
      [125.701, 6.041],
      [125.668, 5.949],
      [125.596, 5.862],
      [125.499, 5.727],
      [125.438, 5.618],
      [125.402, 5.581],
      [125.373, 5.573],
      [125.308, 5.58],
      [125.301, 5.591],
      [125.301, 5.671],
      [125.287, 5.706],
      [125.265, 5.723],
      [125.236, 5.728],
      [125.222, 5.767],
      [125.193, 5.779],
      [125.182, 5.799],
      [125.207, 5.877],
      [125.265, 5.949],
      [125.279, 5.98],
      [125.276, 6.036],
      [125.261, 6.085],
      [125.251, 6.093],
      [125.193, 6.095],
      [125.168, 6.112],
      [125.157, 6.108],
      [125.157, 6.074],
      [125.089, 5.885],
      [125.071, 5.862],
      [125.002, 5.872],
      [124.963, 5.858],
      [124.937, 5.863],
      [124.837, 5.912],
      [124.768, 5.938],
      [124.732, 5.938],
      [124.707, 5.946],
      [124.642, 5.985],
      [124.635, 5.978],
      [124.606, 5.992],
      [124.595, 5.998],
      [124.585, 6.022],
      [124.423, 6.11],
      [124.246, 6.186],
      [124.189, 6.24],
      [124.178, 6.277],
      [124.099, 6.365],
      [124.073, 6.402],
      [124.055, 6.437],
      [124.041, 6.488],
      [124.034, 6.542],
      [124.055, 6.552],
      [124.055, 6.647],
      [124.034, 6.731],
      [124.041, 6.779],
      [124.037, 6.8],
      [124.016, 6.809],
      [123.998, 6.785],
      [123.969, 6.812],
      [123.965, 6.833],
      [123.973, 6.851],
      [123.976, 6.966],
      [123.987, 7.015],
      [124.03, 7.115],
      [124.052, 7.136],
      [124.131, 7.177],
      [124.185, 7.226],
      [124.196, 7.253],
      [124.221, 7.28],
      [124.225, 7.366],
      [124.246, 7.403],
      [124.232, 7.415],
      [124.189, 7.41],
      [124.174, 7.415],
      [124.163, 7.44],
      [124.142, 7.461],
      [124.095, 7.562],
      [124.066, 7.603],
      [123.911, 7.699],
      [123.904, 7.692],
      [123.865, 7.704],
      [123.793, 7.711],
      [123.724, 7.795],
      [123.703, 7.81],
      [123.587, 7.839],
      [123.505, 7.832],
      [123.443, 7.802],
      [123.447, 7.766],
      [123.497, 7.709],
      [123.487, 7.663],
      [123.443, 7.63],
      [123.4, 7.619],
      [123.393, 7.576],
      [123.361, 7.589],
      [123.353, 7.572],
      [123.397, 7.516],
      [123.404, 7.493],
      [123.451, 7.452],
      [123.458, 7.408],
      [123.451, 7.388],
      [123.433, 7.37],
      [123.418, 7.373],
      [123.343, 7.42],
      [123.285, 7.483],
      [123.281, 7.52],
      [123.263, 7.527],
      [123.245, 7.525],
      [123.227, 7.516],
      [123.213, 7.489],
      [123.184, 7.481],
      [123.17, 7.486],
      [123.141, 7.513],
      [123.127, 7.532],
      [123.127, 7.572],
      [123.177, 7.589],
      [123.188, 7.606],
      [123.188, 7.626],
      [123.177, 7.643],
      [123.152, 7.65],
      [123.141, 7.662],
      [123.13, 7.733],
      [123.119, 7.741],
      [123.051, 7.655],
      [123.055, 7.623],
      [123.033, 7.606],
      [123.04, 7.582],
      [123.011, 7.528],
      [123.008, 7.473],
      [122.997, 7.467],
      [122.975, 7.481],
      [122.95, 7.486],
      [122.929, 7.538],
      [122.918, 7.547],
      [122.893, 7.532],
      [122.875, 7.508],
      [122.878, 7.476],
      [122.853, 7.461],
      [122.821, 7.459],
      [122.806, 7.466],
      [122.813, 7.478],
      [122.81, 7.486],
      [122.799, 7.489],
      [122.788, 7.484],
      [122.785, 7.491],
      [122.795, 7.5],
      [122.792, 7.523],
      [122.795, 7.535],
      [122.81, 7.538],
      [122.828, 7.528],
      [122.831, 7.55],
      [122.806, 7.592],
      [122.795, 7.672],
      [122.81, 7.704],
      [122.813, 7.743],
      [122.803, 7.758],
      [122.738, 7.755],
      [122.705, 7.788],
      [122.659, 7.788],
      [122.619, 7.775],
      [122.511, 7.695],
      [122.443, 7.609],
      [122.432, 7.579],
      [122.453, 7.574],
      [122.486, 7.579],
      [122.486, 7.554],
      [122.468, 7.523],
      [122.443, 7.5],
      [122.45, 7.54],
      [122.439, 7.542],
      [122.407, 7.5],
      [122.36, 7.473],
      [122.349, 7.452],
      [122.353, 7.43],
      [122.371, 7.41],
      [122.378, 7.391],
      [122.374, 7.373],
      [122.345, 7.332],
      [122.335, 7.324],
      [122.299, 7.321],
      [122.281, 7.295],
      [122.266, 7.25],
      [122.245, 7.099],
      [122.201, 7.042],
      [122.169, 6.952],
      [122.155, 6.929],
      [122.119, 6.897],
      [122.097, 6.897],
      [122.039, 6.917],
      [121.96, 6.957],
      [121.939, 6.979],
      [121.899, 7.057],
      [121.899, 7.14],
      [121.935, 7.218],
      [122.007, 7.28],
      [122.039, 7.295],
      [122.05, 7.307],
      [122.05, 7.326],
      [122.032, 7.339],
      [122.047, 7.41],
      [122.047, 7.452],
      [122.068, 7.489],
      [122.068, 7.513],
      [122.147, 7.589],
      [122.115, 7.603],
      [122.111, 7.621],
      [122.122, 7.657],
      [122.122, 7.7],
      [122.119, 7.722],
      [122.097, 7.744],
      [122.104, 7.771],
      [122.129, 7.815],
      [122.216, 7.922],
      [122.252, 7.981],
      [122.291, 8.009],
      [122.439, 8.067],
      [122.464, 8.07],
      [122.479, 8.062],
      [122.489, 8.075],
      [122.504, 8.069],
      [122.601, 8.092],
      [122.651, 8.116],
      [122.68, 8.165],
      [122.691, 8.131],
      [122.734, 8.116],
      [122.857, 8.133],
      [122.867, 8.141],
      [122.914, 8.146],
      [122.947, 8.161],
      [123.004, 8.209],
      [123.015, 8.232],
      [123.001, 8.251],
      [122.965, 8.275],
      [122.957, 8.308],
      [122.986, 8.325],
      [122.997, 8.342],
      [122.993, 8.398],
      [123.022, 8.445],
      [123.04, 8.491],
      [123.083, 8.519],
      [123.195, 8.541],
      [123.213, 8.541],
      [123.224, 8.524],
      [123.242, 8.519],
      [123.299, 8.524],
      [123.317, 8.533],
      [123.346, 8.57],
      [123.371, 8.634],
      [123.386, 8.638],
      [123.404, 8.629],
      [123.436, 8.649],
      [123.393, 8.71],
      [123.389, 8.719],
      [123.397, 8.724],
      [123.425, 8.727],
      [123.49, 8.692],
      [123.512, 8.698],
      [123.523, 8.622],
      [123.541, 8.624],
      [123.569, 8.611],
      [123.58, 8.584],
      [123.591, 8.592],
      [123.595, 8.624],
      [123.616, 8.651],
      [123.602, 8.663],
      [123.616, 8.671],
      [123.634, 8.668],
      [123.631, 8.651],
      [123.724, 8.627],
      [123.739, 8.602],
      [123.753, 8.611],
      [123.76, 8.607],
      [123.785, 8.538],
      [123.829, 8.487],
      [123.843, 8.452],
      [123.865, 8.364],
      [123.868, 8.243],
      [123.886, 8.185],
      [123.883, 8.165],
      [123.767, 8.058],
      [123.746, 8.048],
      [123.703, 8.047],
      [123.685, 8.036],
      [123.67, 7.981],
      [123.67, 7.969],
      [123.677, 7.964],
      [123.742, 8.001],
      [123.875, 8.106],
      [123.908, 8.112],
      [123.969, 8.168],
      [124.037, 8.19],
      [124.156, 8.19],
      [124.199, 8.197],
      [124.232, 8.212],
      [124.275, 8.281],
      [124.261, 8.312],
      [124.261, 8.325],
      [124.275, 8.351],
      [124.271, 8.364],
      [124.3, 8.415],
      [124.3, 8.452],
      [124.322, 8.514],
      [124.372, 8.582],
      [124.405, 8.607],
      [124.444, 8.624],
      [124.469, 8.624],
      [124.477, 8.614],
      [124.48, 8.584],
      [124.527, 8.572],
      [124.581, 8.521],
      [124.657, 8.514],
      [124.635, 8.454],
      [124.635, 8.432],
      [124.642, 8.432],
      [124.649, 8.459],
      [124.664, 8.476],
      [124.682, 8.482],
      [124.711, 8.472],
      [124.732, 8.494],
      [124.754, 8.501],
      [124.747, 8.518],
      [124.75, 8.552],
      [124.772, 8.597],
      [124.772, 8.616],
      [124.75, 8.651],
      [124.747, 8.671],
      [124.75, 8.693],
      [124.786, 8.734],
      [124.779, 8.752],
      [124.786, 8.818],
      [124.786, 8.904],
      [124.779, 8.948],
      [124.79, 8.991],
      [124.808, 9.009],
      [124.822, 9.014],
      [124.844, 9.004],
      [124.876, 9.007],
      [124.916, 8.994],
      [124.948, 8.962],
      [125.027, 8.918],
      [125.056, 8.882],
      [125.074, 8.872],
      [125.092, 8.84],
      [125.107, 8.83],
      [125.117, 8.83],
      [125.161, 8.85],
      [125.186, 8.876],
      [125.197, 8.96],
      [125.193, 8.98],
      [125.179, 8.997],
      [125.179, 9.019],
      [125.193, 9.051],
      [125.193, 9.072],
      [125.207, 9.087],
      [125.218, 9.088],
      [125.269, 9.016],
      [125.312, 8.994],
      [125.441, 8.98],
      [125.463, 8.985],
      [125.517, 9.016],
      [125.528, 9.026],
      [125.542, 9.083],
      [125.542, 9.19],
      [125.521, 9.239],
      [125.521, 9.274],
      [125.503, 9.33],
      [125.485, 9.362],
      [125.474, 9.399],
      [125.467, 9.404],
      [125.463, 9.46],
      [125.438, 9.526],
      [125.398, 9.681],
      [125.405, 9.734],
      [125.459, 9.823],
      [125.506, 9.779],
      [125.567, 9.757],
      [125.589, 9.755],
      [125.585, 9.73],
      [125.611, 9.647],
      [125.643, 9.612],
      [125.672, 9.6],
      [125.693, 9.603],
      [125.686, 9.59],
      [125.697, 9.59],
      [125.711, 9.576],
      [125.755, 9.576],
      [125.78, 9.548],
      [125.848, 9.538],
      [125.902, 9.497],
      [125.935, 9.492],
      [125.953, 9.453],
      [125.967, 9.48],
      [125.974, 9.48],
      [125.967, 9.446],
      [125.92, 9.426],
      [125.909, 9.404],
      [125.927, 9.389],
      [125.956, 9.382],
      [125.992, 9.397],
      [125.996, 9.325],
      [126.01, 9.294],
      [126.057, 9.246],
      [126.089, 9.24],
      [126.143, 9.261],
      [126.179, 9.298],
      [126.201, 9.308],
      [126.219, 9.306],
      [126.226, 9.291],
      [126.194, 9.217],
      [126.179, 9.094],
      [126.183, 9.082],
      [126.215, 9.073],
      [126.241, 9.028],
      [126.313, 8.957],
      [126.323, 8.935],
      [126.334, 8.884],
      [126.331, 8.861],
      [126.345, 8.854],
      [126.316, 8.788],
      [126.298, 8.768],
      [126.233, 8.734],
      [126.233, 8.719],
      [126.262, 8.698],
      [126.255, 8.685],
      [126.208, 8.693],
      [126.197, 8.688],
      [126.14, 8.655],
      [126.118, 8.631],
      [126.111, 8.607],
      [126.129, 8.587],
      [126.158, 8.528],
      [126.201, 8.528],
      [126.23, 8.521],
      [126.241, 8.528],
      [126.219, 8.54],
      [126.219, 8.555],
      [126.259, 8.546],
      [126.269, 8.555],
      [126.291, 8.545],
      [126.356, 8.535],
      [126.37, 8.541],
      [126.381, 8.518],
      [126.403, 8.503],
      [126.406, 8.492],
      [126.399, 8.479],
      [126.41, 8.465],
      [126.385, 8.467],
      [126.374, 8.464],
      [126.37, 8.455],
      [126.367, 8.432],
      [126.385, 8.432],
      [126.388, 8.415],
      [126.381, 8.396],
      [126.334, 8.347],
      [126.345, 8.339],
      [126.356, 8.312],
      [126.388, 8.293],
      [126.377, 8.268],
      [126.345, 8.231],
      [126.338, 8.214],
      [126.345, 8.195],
      [126.363, 8.187],
      [126.424, 8.21],
      [126.46, 8.241],
      [126.464, 8.231],
      [126.453, 8.129],
      [126.467, 8.096],
      [126.442, 8.082],
      [126.431, 8.045],
      [126.435, 8.006],
      [126.453, 7.981],
      [126.395, 7.933],
      [126.385, 7.912],
      [126.385, 7.886],
      [126.392, 7.858],
      [126.406, 7.834],
      [126.424, 7.815],
      [126.457, 7.797],
      [126.489, 7.746],
      [126.511, 7.733],
      [126.561, 7.727],
      [126.583, 7.719],
      [126.568, 7.626],
      [126.593, 7.554],
      [126.608, 7.466],
      [126.597, 7.445],
      [126.565, 7.425],
      [126.565, 7.41],
      [126.59, 7.39],
      [126.579, 7.321],
      [126.568, 7.3],
    ],
  ],
  [
    [
      [125.29, 9.992],
      [125.305, 9.933],
      [125.287, 9.918],
      [125.272, 9.919],
      [125.261, 9.946],
      [125.236, 9.975],
      [125.2, 10.036],
      [125.146, 10.071],
      [125.125, 10.13],
      [125.125, 10.152],
      [125.139, 10.166],
      [125.15, 10.166],
      [125.175, 10.146],
      [125.229, 10.122],
      [125.24, 10.103],
      [125.254, 10.036],
      [125.29, 9.992],
    ],
  ],
  [
    [
      [124.354, 10.711],
      [124.387, 10.679],
      [124.39, 10.642],
      [124.379, 10.628],
      [124.3, 10.59],
      [124.286, 10.603],
      [124.307, 10.649],
      [124.318, 10.693],
      [124.34, 10.711],
      [124.354, 10.711],
    ],
  ],
  [
    [
      [124.466, 10.713],
      [124.505, 10.693],
      [124.52, 10.666],
      [124.509, 10.642],
      [124.462, 10.632],
      [124.408, 10.649],
      [124.408, 10.684],
      [124.437, 10.713],
      [124.466, 10.713],
    ],
  ],
  [
    [
      [125.823, 10.735],
      [125.83, 10.72],
      [125.827, 10.71],
      [125.812, 10.701],
      [125.769, 10.701],
      [125.74, 10.725],
      [125.683, 10.753],
      [125.679, 10.779],
      [125.686, 10.806],
      [125.708, 10.818],
      [125.733, 10.807],
      [125.744, 10.758],
      [125.762, 10.742],
      [125.823, 10.735],
    ],
  ],
  [
    [
      [124.599, 11.564],
      [124.621, 11.554],
      [124.624, 11.534],
      [124.61, 11.486],
      [124.592, 11.481],
      [124.531, 11.483],
      [124.505, 11.49],
      [124.487, 11.488],
      [124.48, 11.474],
      [124.466, 11.478],
      [124.459, 11.495],
      [124.412, 11.547],
      [124.376, 11.647],
      [124.351, 11.68],
      [124.369, 11.679],
      [124.43, 11.696],
      [124.495, 11.694],
      [124.523, 11.686],
      [124.556, 11.66],
      [124.567, 11.625],
      [124.599, 11.564],
    ],
  ],
  [
    [
      [124.815, 11.631],
      [124.829, 11.613],
      [124.855, 11.604],
      [124.847, 11.549],
      [124.833, 11.537],
      [124.808, 11.564],
      [124.808, 11.577],
      [124.801, 11.583],
      [124.786, 11.571],
      [124.772, 11.604],
      [124.786, 11.598],
      [124.786, 11.615],
      [124.775, 11.63],
      [124.765, 11.642],
      [124.739, 11.65],
      [124.721, 11.694],
      [124.732, 11.721],
      [124.79, 11.686],
      [124.801, 11.662],
      [124.815, 11.655],
      [124.815, 11.631],
    ],
  ],
  [
    [
      [122.299, 18.404],
      [122.317, 18.377],
      [122.324, 18.337],
      [122.32, 18.293],
      [122.306, 18.251],
      [122.263, 18.187],
      [122.18, 18.121],
      [122.169, 18.1],
      [122.183, 17.984],
      [122.14, 17.798],
      [122.144, 17.758],
      [122.137, 17.737],
      [122.155, 17.715],
      [122.162, 17.594],
      [122.194, 17.52],
      [122.205, 17.476],
      [122.241, 17.427],
      [122.237, 17.401],
      [122.252, 17.361],
      [122.263, 17.354],
      [122.288, 17.361],
      [122.313, 17.341],
      [122.367, 17.354],
      [122.381, 17.347],
      [122.389, 17.317],
      [122.403, 17.307],
      [122.399, 17.329],
      [122.414, 17.319],
      [122.435, 17.292],
      [122.443, 17.266],
      [122.414, 17.283],
      [122.41, 17.275],
      [122.425, 17.221],
      [122.41, 17.175],
      [122.417, 17.146],
      [122.443, 17.128],
      [122.45, 17.114],
      [122.464, 17.128],
      [122.482, 17.123],
      [122.5, 17.14],
      [122.518, 17.128],
      [122.529, 17.109],
      [122.529, 17.091],
      [122.507, 17.055],
      [122.497, 17.023],
      [122.482, 17.013],
      [122.471, 16.989],
      [122.461, 16.912],
      [122.464, 16.895],
      [122.421, 16.795],
      [122.374, 16.714],
      [122.345, 16.643],
      [122.324, 16.616],
      [122.288, 16.547],
      [122.237, 16.505],
      [122.23, 16.461],
      [122.212, 16.449],
      [122.205, 16.435],
      [122.216, 16.395],
      [122.23, 16.415],
      [122.227, 16.381],
      [122.191, 16.317],
      [122.198, 16.292],
      [122.23, 16.319],
      [122.23, 16.305],
      [122.205, 16.263],
      [122.205, 16.236],
      [122.176, 16.229],
      [122.151, 16.196],
      [122.075, 16.133],
      [122.072, 16.099],
      [122.061, 16.078],
      [122.018, 16.052],
      [121.996, 16.032],
      [121.993, 16.039],
      [122.021, 16.084],
      [122.032, 16.116],
      [122.083, 16.148],
      [122.101, 16.208],
      [122.133, 16.226],
      [122.14, 16.245],
      [122.137, 16.262],
      [122.108, 16.263],
      [122.086, 16.255],
      [122.068, 16.191],
      [122.05, 16.181],
      [122.011, 16.169],
      [121.939, 16.135],
      [121.867, 16.12],
      [121.831, 16.091],
      [121.777, 16.072],
      [121.751, 16.078],
      [121.683, 16.022],
      [121.679, 16.01],
      [121.643, 15.969],
      [121.593, 15.944],
      [121.568, 15.915],
      [121.553, 15.829],
      [121.575, 15.774],
      [121.586, 15.765],
      [121.633, 15.757],
      [121.643, 15.736],
      [121.593, 15.674],
      [121.629, 15.66],
      [121.575, 15.627],
      [121.55, 15.576],
      [121.496, 15.532],
      [121.489, 15.52],
      [121.474, 15.438],
      [121.427, 15.373],
      [121.399, 15.383],
      [121.391, 15.378],
      [121.381, 15.353],
      [121.381, 15.308],
      [121.391, 15.267],
      [121.413, 15.232],
      [121.481, 15.183],
      [121.507, 15.063],
      [121.528, 15.041],
      [121.561, 14.99],
      [121.582, 14.919],
      [121.615, 14.874],
      [121.593, 14.86],
      [121.651, 14.792],
      [121.726, 14.73],
      [121.726, 14.72],
      [121.672, 14.715],
      [121.629, 14.703],
      [121.607, 14.674],
      [121.607, 14.63],
      [121.647, 14.492],
      [121.661, 14.418],
      [121.669, 14.401],
      [121.726, 14.347],
      [121.737, 14.315],
      [121.733, 14.281],
      [121.759, 14.247],
      [121.759, 14.23],
      [121.733, 14.188],
      [121.78, 14.126],
      [121.849, 14.078],
      [121.935, 13.995],
      [122.086, 13.938],
      [122.23, 13.906],
      [122.234, 13.933],
      [122.223, 13.952],
      [122.183, 13.989],
      [122.201, 13.994],
      [122.295, 13.97],
      [122.295, 14.002],
      [122.313, 14.011],
      [122.313, 14.016],
      [122.291, 14.023],
      [122.252, 14.068],
      [122.209, 14.088],
      [122.169, 14.139],
      [122.162, 14.168],
      [122.173, 14.161],
      [122.176, 14.147],
      [122.183, 14.147],
      [122.183, 14.169],
      [122.194, 14.185],
      [122.23, 14.201],
      [122.245, 14.196],
      [122.252, 14.25],
      [122.263, 14.247],
      [122.266, 14.227],
      [122.259, 14.188],
      [122.27, 14.168],
      [122.27, 14.137],
      [122.284, 14.126],
      [122.295, 14.141],
      [122.299, 14.092],
      [122.32, 14.1],
      [122.345, 14.131],
      [122.349, 14.154],
      [122.327, 14.188],
      [122.331, 14.2],
      [122.338, 14.208],
      [122.345, 14.207],
      [122.349, 14.195],
      [122.356, 14.195],
      [122.356, 14.212],
      [122.349, 14.222],
      [122.367, 14.222],
      [122.378, 14.229],
      [122.367, 14.262],
      [122.389, 14.304],
      [122.396, 14.291],
      [122.414, 14.31],
      [122.417, 14.325],
      [122.432, 14.318],
      [122.471, 14.347],
      [122.493, 14.342],
      [122.518, 14.325],
      [122.504, 14.347],
      [122.529, 14.348],
      [122.601, 14.325],
      [122.597, 14.311],
      [122.605, 14.301],
      [122.615, 14.299],
      [122.623, 14.311],
      [122.633, 14.286],
      [122.644, 14.284],
      [122.651, 14.298],
      [122.691, 14.291],
      [122.673, 14.316],
      [122.673, 14.34],
      [122.68, 14.35],
      [122.698, 14.338],
      [122.705, 14.347],
      [122.723, 14.316],
      [122.734, 14.313],
      [122.752, 14.332],
      [122.763, 14.321],
      [122.785, 14.316],
      [122.803, 14.288],
      [122.853, 14.279],
      [122.875, 14.266],
      [122.903, 14.229],
      [122.903, 14.212],
      [122.932, 14.201],
      [122.954, 14.168],
      [123.011, 14.105],
      [123.022, 14.112],
      [123.044, 14.098],
      [123.044, 14.07],
      [123.029, 14.043],
      [123.033, 14.023],
      [123.08, 13.989],
      [123.08, 13.928],
      [123.087, 13.901],
      [123.083, 13.884],
      [123.069, 13.879],
      [123.055, 13.862],
      [123.047, 13.822],
      [123.051, 13.776],
      [123.065, 13.756],
      [123.109, 13.722],
      [123.137, 13.732],
      [123.224, 13.73],
      [123.267, 13.749],
      [123.303, 13.789],
      [123.314, 13.82],
      [123.296, 13.871],
      [123.281, 13.892],
      [123.281, 13.906],
      [123.325, 13.94],
      [123.335, 13.982],
      [123.325, 13.972],
      [123.314, 13.941],
      [123.289, 13.935],
      [123.235, 13.963],
      [123.217, 13.992],
      [123.253, 14.014],
      [123.238, 14.023],
      [123.26, 14.031],
      [123.263, 14.043],
      [123.253, 14.068],
      [123.26, 14.073],
      [123.314, 14.051],
      [123.299, 14.071],
      [123.335, 14.071],
      [123.332, 14.1],
      [123.346, 14.093],
      [123.353, 14.08],
      [123.361, 14.043],
      [123.346, 14.039],
      [123.346, 14.016],
      [123.353, 14.012],
      [123.389, 14.038],
      [123.375, 14.011],
      [123.389, 14.016],
      [123.397, 14.011],
      [123.393, 13.992],
      [123.411, 13.965],
      [123.404, 13.948],
      [123.415, 13.93],
      [123.418, 13.906],
      [123.425, 13.906],
      [123.443, 13.941],
      [123.443, 13.962],
      [123.479, 13.95],
      [123.494, 13.921],
      [123.537, 13.925],
      [123.613, 13.898],
      [123.681, 13.884],
      [123.713, 13.935],
      [123.764, 13.864],
      [123.803, 13.838],
      [123.875, 13.808],
      [123.883, 13.798],
      [123.933, 13.791],
      [123.951, 13.756],
      [123.969, 13.741],
      [123.973, 13.729],
      [123.965, 13.715],
      [123.937, 13.742],
      [123.926, 13.729],
      [123.893, 13.741],
      [123.861, 13.742],
      [123.818, 13.697],
      [123.796, 13.688],
      [123.742, 13.71],
      [123.667, 13.719],
      [123.649, 13.703],
      [123.587, 13.729],
      [123.569, 13.724],
      [123.559, 13.71],
      [123.526, 13.605],
      [123.541, 13.6],
      [123.533, 13.59],
      [123.537, 13.563],
      [123.544, 13.56],
      [123.562, 13.572],
      [123.605, 13.516],
      [123.667, 13.486],
      [123.681, 13.47],
      [123.706, 13.426],
      [123.724, 13.415],
      [123.731, 13.362],
      [123.742, 13.34],
      [123.76, 13.323],
      [123.796, 13.308],
      [123.821, 13.242],
      [123.825, 13.261],
      [123.857, 13.229],
      [123.789, 13.232],
      [123.767, 13.224],
      [123.749, 13.155],
      [123.771, 13.111],
      [123.767, 13.099],
      [123.746, 13.092],
      [123.746, 13.063],
      [123.775, 13.052],
      [123.796, 13.055],
      [123.818, 13.072],
      [123.857, 13.119],
      [123.865, 13.136],
      [123.883, 13.146],
      [123.904, 13.129],
      [123.933, 13.122],
      [123.937, 13.109],
      [123.98, 13.099],
      [124.009, 13.08],
      [124.027, 13.055],
      [124.081, 13.009],
      [124.091, 13.019],
      [124.117, 13.075],
      [124.149, 13.074],
      [124.185, 13.057],
      [124.185, 13.021],
      [124.178, 13.009],
      [124.163, 13.016],
      [124.153, 13.001],
      [124.117, 12.916],
      [124.135, 12.878],
      [124.142, 12.815],
      [124.131, 12.677],
      [124.124, 12.662],
      [124.095, 12.643],
      [124.088, 12.629],
      [124.095, 12.594],
      [124.081, 12.584],
      [124.095, 12.557],
      [124.055, 12.537],
      [124.009, 12.537],
      [123.983, 12.547],
      [123.958, 12.569],
      [123.933, 12.613],
      [123.933, 12.623],
      [123.915, 12.619],
      [123.901, 12.636],
      [123.879, 12.645],
      [123.843, 12.716],
      [123.85, 12.776],
      [123.843, 12.802],
      [123.793, 12.832],
      [123.839, 12.839],
      [123.865, 12.873],
      [123.897, 12.846],
      [123.911, 12.842],
      [123.94, 12.849],
      [123.947, 12.876],
      [123.958, 12.879],
      [123.987, 12.873],
      [124.001, 12.879],
      [124.03, 12.911],
      [124.034, 12.93],
      [124.027, 12.955],
      [124.005, 12.962],
      [123.958, 12.954],
      [123.893, 12.976],
      [123.883, 12.967],
      [123.865, 12.913],
      [123.839, 12.888],
      [123.785, 12.864],
      [123.764, 12.879],
      [123.746, 12.857],
      [123.724, 12.846],
      [123.713, 12.873],
      [123.731, 12.883],
      [123.731, 12.889],
      [123.692, 12.889],
      [123.699, 12.864],
      [123.677, 12.884],
      [123.703, 12.927],
      [123.699, 12.932],
      [123.67, 12.925],
      [123.649, 12.886],
      [123.616, 12.889],
      [123.598, 12.896],
      [123.559, 12.938],
      [123.512, 12.957],
      [123.487, 12.986],
      [123.469, 12.996],
      [123.451, 13.03],
      [123.44, 13.036],
      [123.386, 13.045],
      [123.31, 13.013],
      [123.299, 13.019],
      [123.285, 13.072],
      [123.292, 13.085],
      [123.278, 13.121],
      [123.307, 13.198],
      [123.299, 13.236],
      [123.285, 13.254],
      [123.231, 13.298],
      [123.224, 13.322],
      [123.191, 13.359],
      [123.199, 13.386],
      [123.188, 13.42],
      [123.17, 13.448],
      [123.119, 13.469],
      [123.065, 13.502],
      [123.019, 13.511],
      [122.972, 13.528],
      [122.885, 13.594],
      [122.86, 13.605],
      [122.813, 13.654],
      [122.864, 13.695],
      [122.788, 13.769],
      [122.752, 13.784],
      [122.77, 13.791],
      [122.752, 13.81],
      [122.691, 13.832],
      [122.68, 13.822],
      [122.666, 13.82],
      [122.651, 13.827],
      [122.644, 13.838],
      [122.655, 13.854],
      [122.651, 13.862],
      [122.623, 13.892],
      [122.583, 13.906],
      [122.579, 13.926],
      [122.572, 13.935],
      [122.561, 13.928],
      [122.536, 13.962],
      [122.515, 13.935],
      [122.461, 13.938],
      [122.435, 13.947],
      [122.417, 13.962],
      [122.414, 13.948],
      [122.421, 13.933],
      [122.446, 13.914],
      [122.511, 13.82],
      [122.504, 13.793],
      [122.511, 13.735],
      [122.489, 13.741],
      [122.486, 13.722],
      [122.497, 13.653],
      [122.551, 13.595],
      [122.623, 13.553],
      [122.637, 13.538],
      [122.633, 13.521],
      [122.608, 13.531],
      [122.569, 13.563],
      [122.597, 13.507],
      [122.655, 13.44],
      [122.673, 13.379],
      [122.677, 13.301],
      [122.691, 13.269],
      [122.691, 13.229],
      [122.666, 13.219],
      [122.651, 13.2],
      [122.63, 13.188],
      [122.587, 13.175],
      [122.504, 13.239],
      [122.518, 13.31],
      [122.5, 13.367],
      [122.403, 13.496],
      [122.396, 13.523],
      [122.371, 13.55],
      [122.342, 13.562],
      [122.32, 13.592],
      [122.259, 13.592],
      [122.259, 13.605],
      [122.209, 13.614],
      [122.194, 13.622],
      [122.187, 13.648],
      [122.119, 13.752],
      [122.093, 13.781],
      [122.061, 13.805],
      [122.054, 13.784],
      [122.007, 13.811],
      [121.985, 13.811],
      [121.939, 13.852],
      [121.903, 13.86],
      [121.87, 13.886],
      [121.827, 13.899],
      [121.787, 13.948],
      [121.726, 13.968],
      [121.69, 13.926],
      [121.643, 13.914],
      [121.622, 13.894],
      [121.589, 13.898],
      [121.525, 13.862],
      [121.485, 13.852],
      [121.435, 13.796],
      [121.442, 13.727],
      [121.435, 13.702],
      [121.463, 13.695],
      [121.431, 13.658],
      [121.373, 13.668],
      [121.298, 13.616],
      [121.28, 13.595],
      [121.219, 13.624],
      [121.179, 13.629],
      [121.157, 13.639],
      [121.111, 13.632],
      [121.082, 13.619],
      [121.046, 13.627],
      [121.035, 13.643],
      [121.046, 13.665],
      [121.053, 13.722],
      [121.039, 13.759],
      [121.017, 13.776],
      [120.992, 13.784],
      [120.981, 13.781],
      [120.902, 13.693],
      [120.895, 13.688],
      [120.887, 13.693],
      [120.88, 13.717],
      [120.895, 13.727],
      [120.905, 13.756],
      [120.927, 13.762],
      [120.931, 13.784],
      [120.909, 13.805],
      [120.916, 13.849],
      [120.913, 13.882],
      [120.895, 13.906],
      [120.877, 13.913],
      [120.747, 13.933],
      [120.725, 13.935],
      [120.704, 13.928],
      [120.697, 13.914],
      [120.7, 13.896],
      [120.722, 13.855],
      [120.704, 13.852],
      [120.661, 13.859],
      [120.653, 13.845],
      [120.671, 13.786],
      [120.664, 13.776],
      [120.65, 13.784],
      [120.628, 13.811],
      [120.617, 13.931],
      [120.603, 13.968],
      [120.617, 13.972],
      [120.635, 13.992],
      [120.621, 14.002],
      [120.617, 14.017],
      [120.621, 14.104],
      [120.607, 14.126],
      [120.581, 14.132],
      [120.581, 14.141],
      [120.596, 14.147],
      [120.596, 14.158],
      [120.574, 14.174],
      [120.603, 14.181],
      [120.603, 14.188],
      [120.589, 14.2],
      [120.628, 14.269],
      [120.715, 14.298],
      [120.729, 14.321],
      [120.769, 14.342],
      [120.79, 14.375],
      [120.877, 14.458],
      [120.927, 14.465],
      [120.981, 14.516],
      [120.981, 14.558],
      [120.949, 14.614],
      [120.938, 14.668],
      [120.902, 14.718],
      [120.848, 14.744],
      [120.841, 14.76],
      [120.733, 14.767],
      [120.643, 14.787],
      [120.628, 14.808],
      [120.628, 14.858],
      [120.621, 14.874],
      [120.621, 14.831],
      [120.607, 14.818],
      [120.599, 14.826],
      [120.592, 14.818],
      [120.607, 14.885],
      [120.603, 14.901],
      [120.585, 14.902],
      [120.578, 14.884],
      [120.574, 14.838],
      [120.553, 14.85],
      [120.545, 14.836],
      [120.538, 14.703],
      [120.581, 14.649],
      [120.574, 14.622],
      [120.599, 14.505],
      [120.589, 14.467],
      [120.563, 14.441],
      [120.527, 14.435],
      [120.491, 14.441],
      [120.481, 14.424],
      [120.466, 14.421],
      [120.455, 14.44],
      [120.401, 14.456],
      [120.383, 14.48],
      [120.376, 14.509],
      [120.38, 14.568],
      [120.369, 14.62],
      [120.326, 14.647],
      [120.304, 14.641],
      [120.293, 14.654],
      [120.286, 14.654],
      [120.254, 14.698],
      [120.243, 14.73],
      [120.272, 14.747],
      [120.243, 14.767],
      [120.247, 14.777],
      [120.272, 14.804],
      [120.283, 14.806],
      [120.293, 14.826],
      [120.268, 14.83],
      [120.261, 14.852],
      [120.239, 14.852],
      [120.211, 14.88],
      [120.196, 14.867],
      [120.196, 14.808],
      [120.189, 14.776],
      [120.175, 14.757],
      [120.128, 14.767],
      [120.117, 14.786],
      [120.092, 14.794],
      [120.081, 14.804],
      [120.092, 14.811],
      [120.099, 14.826],
      [120.081, 14.818],
      [120.056, 14.894],
      [120.049, 14.931],
      [120.056, 15.022],
      [120.052, 15.063],
      [120.02, 15.206],
      [120.002, 15.22],
      [120.005, 15.269],
      [119.955, 15.356],
      [119.897, 15.411],
      [119.887, 15.429],
      [119.908, 15.453],
      [119.901, 15.483],
      [119.919, 15.471],
      [119.941, 15.476],
      [119.959, 15.492],
      [119.962, 15.522],
      [119.944, 15.542],
      [119.93, 15.573],
      [119.923, 15.559],
      [119.901, 15.61],
      [119.923, 15.66],
      [119.919, 15.691],
      [119.883, 15.718],
      [119.869, 15.743],
      [119.89, 15.748],
      [119.894, 15.763],
      [119.887, 15.806],
      [119.897, 15.853],
      [119.879, 15.915],
      [119.854, 15.949],
      [119.829, 15.956],
      [119.8, 15.927],
      [119.786, 15.929],
      [119.771, 15.915],
      [119.757, 15.944],
      [119.757, 16.059],
      [119.779, 16.138],
      [119.757, 16.172],
      [119.757, 16.216],
      [119.789, 16.343],
      [119.811, 16.368],
      [119.829, 16.366],
      [119.854, 16.381],
      [119.89, 16.388],
      [119.915, 16.381],
      [119.926, 16.365],
      [119.926, 16.344],
      [119.901, 16.251],
      [119.969, 16.226],
      [120.016, 16.182],
      [120.049, 16.181],
      [120.081, 16.155],
      [120.088, 16.157],
      [120.106, 16.069],
      [120.139, 16.045],
      [120.207, 16.032],
      [120.257, 16.052],
      [120.293, 16.056],
      [120.308, 16.045],
      [120.301, 16.017],
      [120.333, 16.059],
      [120.351, 16.052],
      [120.369, 16.066],
      [120.362, 16.072],
      [120.326, 16.066],
      [120.329, 16.079],
      [120.365, 16.108],
      [120.401, 16.165],
      [120.398, 16.229],
      [120.387, 16.251],
      [120.355, 16.292],
      [120.355, 16.272],
      [120.337, 16.292],
      [120.301, 16.495],
      [120.308, 16.545],
      [120.275, 16.611],
      [120.286, 16.621],
      [120.29, 16.614],
      [120.308, 16.614],
      [120.301, 16.633],
      [120.308, 16.677],
      [120.326, 16.712],
      [120.311, 16.778],
      [120.319, 16.819],
      [120.351, 16.851],
      [120.427, 16.962],
      [120.437, 17.008],
      [120.416, 17.184],
      [120.401, 17.207],
      [120.401, 17.222],
      [120.412, 17.265],
      [120.409, 17.322],
      [120.437, 17.359],
      [120.445, 17.388],
      [120.401, 17.498],
      [120.401, 17.52],
      [120.34, 17.538],
      [120.333, 17.557],
      [120.355, 17.678],
      [120.362, 17.687],
      [120.401, 17.697],
      [120.412, 17.712],
      [120.416, 17.744],
      [120.391, 17.781],
      [120.423, 17.823],
      [120.43, 17.861],
      [120.427, 17.916],
      [120.452, 17.948],
      [120.477, 18.004],
      [120.477, 18.043],
      [120.466, 18.077],
      [120.47, 18.09],
      [120.527, 18.203],
      [120.517, 18.217],
      [120.531, 18.224],
      [120.578, 18.325],
      [120.585, 18.406],
      [120.56, 18.487],
      [120.571, 18.502],
      [120.61, 18.538],
      [120.628, 18.541],
      [120.689, 18.534],
      [120.772, 18.561],
      [120.779, 18.622],
      [120.812, 18.644],
      [120.833, 18.646],
      [120.851, 18.639],
      [120.891, 18.58],
      [120.909, 18.566],
      [120.949, 18.572],
      [120.977, 18.599],
      [121.017, 18.617],
      [121.075, 18.622],
      [121.107, 18.642],
      [121.136, 18.631],
      [121.172, 18.626],
      [121.19, 18.602],
      [121.24, 18.578],
      [121.265, 18.555],
      [121.391, 18.487],
      [121.424, 18.477],
      [121.499, 18.43],
      [121.525, 18.423],
      [121.546, 18.399],
      [121.593, 18.384],
      [121.629, 18.332],
      [121.651, 18.313],
      [121.636, 18.335],
      [121.636, 18.355],
      [121.643, 18.369],
      [121.852, 18.288],
      [121.895, 18.279],
      [121.975, 18.286],
      [122.039, 18.32],
      [122.079, 18.379],
      [122.09, 18.389],
      [122.111, 18.393],
      [122.155, 18.519],
      [122.219, 18.523],
      [122.234, 18.516],
      [122.245, 18.501],
      [122.252, 18.443],
      [122.299, 18.404],
    ],
  ],
  [
    [
      [120.243, 5.274],
      [120.254, 5.252],
      [120.229, 5.129],
      [120.218, 5.115],
      [120.193, 5.127],
      [120.185, 5.137],
      [120.182, 5.152],
      [120.189, 5.196],
      [120.182, 5.205],
      [120.175, 5.203],
      [120.167, 5.183],
      [120.146, 5.183],
      [120.121, 5.218],
      [120.11, 5.203],
      [120.11, 5.171],
      [120.099, 5.157],
      [120.085, 5.151],
      [120.045, 5.164],
      [120.027, 5.161],
      [120.016, 5.152],
      [120.005, 5.129],
      [119.98, 5.127],
      [119.969, 5.088],
      [119.955, 5.075],
      [119.923, 5.088],
      [119.901, 5.063],
      [119.89, 5.06],
      [119.861, 5.06],
      [119.84, 5.049],
      [119.829, 5.049],
      [119.818, 5.06],
      [119.818, 5.107],
      [119.811, 5.122],
      [119.944, 5.19],
      [119.955, 5.215],
      [119.966, 5.223],
      [120.038, 5.242],
      [120.052, 5.259],
      [120.088, 5.259],
      [120.092, 5.282],
      [120.146, 5.325],
      [120.2, 5.35],
      [120.207, 5.348],
      [120.218, 5.33],
      [120.221, 5.269],
      [120.243, 5.274],
    ],
  ],
  [
    [
      [120.578, 6.378],
      [120.596, 6.377],
      [120.607, 6.35],
      [120.578, 6.252],
      [120.571, 6.243],
      [120.545, 6.238],
      [120.495, 6.25],
      [120.488, 6.26],
      [120.491, 6.267],
      [120.524, 6.277],
      [120.563, 6.361],
      [120.578, 6.378],
    ],
  ],
  [
    [
      [122.252, 6.65],
      [122.331, 6.613],
      [122.335, 6.603],
      [122.302, 6.583],
      [122.255, 6.581],
      [122.234, 6.571],
      [122.209, 6.529],
      [122.198, 6.468],
      [122.187, 6.451],
      [122.122, 6.439],
      [122.057, 6.414],
      [121.964, 6.405],
      [121.957, 6.407],
      [121.957, 6.429],
      [121.949, 6.444],
      [121.881, 6.503],
      [121.881, 6.556],
      [121.874, 6.574],
      [121.816, 6.593],
      [121.805, 6.62],
      [121.809, 6.645],
      [121.838, 6.669],
      [121.949, 6.681],
      [121.957, 6.696],
      [121.996, 6.713],
      [122.021, 6.736],
      [122.068, 6.741],
      [122.115, 6.711],
      [122.155, 6.704],
      [122.169, 6.682],
      [122.227, 6.67],
      [122.252, 6.65],
    ],
  ],
  [
    [
      [118.537, 7.006],
      [118.522, 7.013],
      [118.519, 7.003],
      [118.529, 6.979],
      [118.519, 6.971],
      [118.504, 6.971],
      [118.436, 6.99],
      [118.429, 7.018],
      [118.439, 7.035],
      [118.457, 7.04],
      [118.475, 7.037],
      [118.511, 7.047],
      [118.533, 7.035],
      [118.544, 7.013],
      [118.537, 7.006],
    ],
  ],
  [
    [
      [117.086, 8.058],
      [117.079, 8.03],
      [117.093, 8.011],
      [117.071, 7.993],
      [117.086, 7.922],
      [117.079, 7.906],
      [117.079, 7.883],
      [117.086, 7.873],
      [117.071, 7.861],
      [117.057, 7.836],
      [117.025, 7.822],
      [117.035, 7.805],
      [117.025, 7.798],
      [117.01, 7.8],
      [116.996, 7.807],
      [117.003, 7.824],
      [116.974, 7.871],
      [116.956, 7.922],
      [116.963, 8.062],
      [116.974, 8.055],
      [116.974, 8.035],
      [116.981, 8.028],
      [116.996, 8.028],
      [117.014, 8.062],
      [117.075, 8.07],
      [117.086, 8.058],
    ],
  ],
  [
    [
      [117.32, 8.324],
      [117.356, 8.303],
      [117.349, 8.244],
      [117.359, 8.219],
      [117.341, 8.197],
      [117.331, 8.194],
      [117.32, 8.199],
      [117.291, 8.185],
      [117.28, 8.207],
      [117.269, 8.268],
      [117.28, 8.312],
      [117.284, 8.324],
      [117.302, 8.318],
      [117.32, 8.329],
      [117.32, 8.324],
    ],
  ],
  [
    [
      [124.783, 9.2],
      [124.804, 9.176],
      [124.804, 9.112],
      [124.801, 9.097],
      [124.772, 9.077],
      [124.765, 9.078],
      [124.757, 9.094],
      [124.732, 9.097],
      [124.671, 9.126],
      [124.646, 9.149],
      [124.635, 9.183],
      [124.646, 9.219],
      [124.675, 9.242],
      [124.707, 9.251],
      [124.747, 9.239],
      [124.772, 9.203],
      [124.783, 9.2],
    ],
  ],
  [
    [
      [123.699, 9.164],
      [123.721, 9.149],
      [123.699, 9.124],
      [123.652, 9.122],
      [123.641, 9.099],
      [123.631, 9.099],
      [123.562, 9.114],
      [123.479, 9.171],
      [123.472, 9.185],
      [123.476, 9.197],
      [123.501, 9.22],
      [123.519, 9.21],
      [123.541, 9.213],
      [123.566, 9.227],
      [123.609, 9.262],
      [123.613, 9.289],
      [123.641, 9.294],
      [123.656, 9.289],
      [123.677, 9.246],
      [123.703, 9.234],
      [123.685, 9.2],
      [123.685, 9.188],
      [123.699, 9.164],
    ],
  ],
  [
    [
      [126.143, 9.85],
      [126.176, 9.818],
      [126.179, 9.788],
      [126.122, 9.759],
      [126.093, 9.761],
      [126.043, 9.776],
      [126.05, 9.755],
      [126.017, 9.782],
      [125.992, 9.816],
      [125.992, 9.837],
      [125.974, 9.842],
      [125.967, 9.85],
      [125.992, 9.85],
      [126.014, 9.865],
      [125.989, 9.877],
      [125.981, 9.887],
      [125.985, 9.902],
      [126.046, 9.999],
      [126.046, 10.036],
      [126.071, 10.059],
      [126.082, 10.056],
      [126.125, 9.956],
      [126.136, 9.902],
      [126.133, 9.88],
      [126.111, 9.857],
      [126.143, 9.85],
    ],
  ],
  [
    [
      [124.585, 9.877],
      [124.549, 9.862],
      [124.624, 9.801],
      [124.595, 9.737],
      [124.559, 9.732],
      [124.52, 9.74],
      [124.513, 9.767],
      [124.498, 9.769],
      [124.462, 9.73],
      [124.43, 9.715],
      [124.423, 9.679],
      [124.412, 9.659],
      [124.383, 9.637],
      [124.293, 9.607],
      [124.066, 9.595],
      [123.937, 9.617],
      [123.872, 9.646],
      [123.865, 9.663],
      [123.875, 9.722],
      [123.865, 9.734],
      [123.807, 9.74],
      [123.8, 9.757],
      [123.811, 9.803],
      [123.829, 9.843],
      [123.875, 9.887],
      [123.886, 9.914],
      [123.908, 9.913],
      [123.933, 9.94],
      [124.052, 9.98],
      [124.07, 10.012],
      [124.073, 10.048],
      [124.088, 10.059],
      [124.117, 10.064],
      [124.117, 10.09],
      [124.167, 10.137],
      [124.221, 10.152],
      [124.333, 10.161],
      [124.351, 10.151],
      [124.354, 10.11],
      [124.369, 10.119],
      [124.383, 10.144],
      [124.397, 10.152],
      [124.419, 10.107],
      [124.43, 10.11],
      [124.491, 10.063],
      [124.531, 10.061],
      [124.577, 10.034],
      [124.588, 10.024],
      [124.585, 9.982],
      [124.581, 9.972],
      [124.57, 9.987],
      [124.567, 9.953],
      [124.556, 9.926],
      [124.585, 9.894],
      [124.585, 9.877],
    ],
  ],
  [
    [
      [125.719, 9.913],
      [125.722, 9.894],
      [125.715, 9.88],
      [125.701, 9.874],
      [125.679, 9.877],
      [125.665, 9.889],
      [125.657, 9.94],
      [125.621, 9.955],
      [125.611, 9.967],
      [125.625, 9.967],
      [125.611, 9.977],
      [125.618, 9.994],
      [125.593, 9.994],
      [125.582, 10.01],
      [125.596, 10.056],
      [125.607, 10.044],
      [125.614, 10.046],
      [125.618, 10.059],
      [125.596, 10.09],
      [125.589, 10.09],
      [125.585, 10.078],
      [125.56, 10.083],
      [125.535, 10.061],
      [125.521, 10.063],
      [125.51, 10.098],
      [125.495, 10.103],
      [125.495, 10.144],
      [125.51, 10.151],
      [125.517, 10.169],
      [125.521, 10.191],
      [125.513, 10.206],
      [125.528, 10.21],
      [125.542, 10.2],
      [125.531, 10.228],
      [125.531, 10.242],
      [125.542, 10.254],
      [125.528, 10.269],
      [125.531, 10.284],
      [125.521, 10.318],
      [125.557, 10.325],
      [125.564, 10.331],
      [125.564, 10.353],
      [125.557, 10.367],
      [125.564, 10.379],
      [125.575, 10.382],
      [125.593, 10.365],
      [125.611, 10.372],
      [125.629, 10.455],
      [125.65, 10.461],
      [125.686, 10.401],
      [125.661, 10.27],
      [125.657, 10.262],
      [125.639, 10.262],
      [125.639, 10.249],
      [125.668, 10.215],
      [125.657, 10.2],
      [125.665, 10.193],
      [125.654, 10.186],
      [125.657, 10.176],
      [125.668, 10.169],
      [125.686, 10.173],
      [125.675, 10.127],
      [125.708, 10.07],
      [125.683, 10.022],
      [125.693, 9.975],
      [125.683, 9.958],
      [125.69, 9.941],
      [125.719, 9.913],
    ],
  ],
  [
    [
      [119.89, 10.625],
      [120.002, 10.581],
      [120.013, 10.566],
      [119.991, 10.556],
      [119.995, 10.541],
      [119.984, 10.531],
      [119.951, 10.536],
      [119.944, 10.515],
      [119.908, 10.556],
      [119.919, 10.517],
      [119.915, 10.482],
      [119.887, 10.48],
      [119.876, 10.465],
      [119.822, 10.448],
      [119.807, 10.446],
      [119.789, 10.456],
      [119.779, 10.493],
      [119.779, 10.536],
      [119.768, 10.531],
      [119.757, 10.534],
      [119.753, 10.542],
      [119.797, 10.573],
      [119.836, 10.637],
      [119.851, 10.645],
      [119.861, 10.644],
      [119.89, 10.625],
    ],
  ],
  [
    [
      [122.713, 10.735],
      [122.738, 10.694],
      [122.738, 10.64],
      [122.687, 10.505],
      [122.666, 10.471],
      [122.633, 10.444],
      [122.594, 10.433],
      [122.605, 10.461],
      [122.594, 10.46],
      [122.547, 10.422],
      [122.529, 10.422],
      [122.518, 10.453],
      [122.522, 10.47],
      [122.493, 10.483],
      [122.482, 10.504],
      [122.518, 10.509],
      [122.529, 10.534],
      [122.554, 10.549],
      [122.536, 10.552],
      [122.529, 10.569],
      [122.529, 10.591],
      [122.536, 10.608],
      [122.576, 10.666],
      [122.623, 10.684],
      [122.633, 10.723],
      [122.669, 10.762],
      [122.713, 10.735],
    ],
  ],
  [
    [
      [123.573, 10.831],
      [123.569, 10.779],
      [123.515, 10.681],
      [123.487, 10.549],
      [123.389, 10.438],
      [123.364, 10.392],
      [123.346, 10.348],
      [123.335, 10.24],
      [123.303, 10.179],
      [123.299, 10.132],
      [123.289, 10.093],
      [123.235, 10.002],
      [123.217, 9.983],
      [123.206, 9.94],
      [123.163, 9.891],
      [123.155, 9.867],
      [123.17, 9.696],
      [123.159, 9.647],
      [123.137, 9.644],
      [123.134, 9.619],
      [123.177, 9.59],
      [123.17, 9.563],
      [123.163, 9.583],
      [123.145, 9.573],
      [123.134, 9.553],
      [123.152, 9.541],
      [123.181, 9.538],
      [123.191, 9.528],
      [123.199, 9.487],
      [123.253, 9.445],
      [123.267, 9.399],
      [123.321, 9.343],
      [123.328, 9.303],
      [123.317, 9.257],
      [123.299, 9.215],
      [123.242, 9.136],
      [123.231, 9.107],
      [123.163, 9.065],
      [123.101, 9.06],
      [123.033, 9.036],
      [122.99, 9.048],
      [122.957, 9.082],
      [122.932, 9.122],
      [122.893, 9.22],
      [122.882, 9.306],
      [122.871, 9.323],
      [122.828, 9.359],
      [122.723, 9.37],
      [122.659, 9.401],
      [122.637, 9.426],
      [122.601, 9.433],
      [122.59, 9.452],
      [122.551, 9.49],
      [122.529, 9.538],
      [122.497, 9.561],
      [122.457, 9.637],
      [122.464, 9.647],
      [122.461, 9.656],
      [122.443, 9.673],
      [122.425, 9.659],
      [122.432, 9.713],
      [122.403, 9.7],
      [122.41, 9.808],
      [122.396, 9.843],
      [122.407, 9.853],
      [122.443, 9.921],
      [122.461, 9.967],
      [122.475, 9.975],
      [122.561, 9.987],
      [122.644, 9.967],
      [122.709, 9.987],
      [122.727, 9.997],
      [122.781, 10.053],
      [122.806, 10.07],
      [122.828, 10.058],
      [122.846, 10.068],
      [122.871, 10.1],
      [122.878, 10.119],
      [122.857, 10.228],
      [122.871, 10.35],
      [122.86, 10.394],
      [122.821, 10.473],
      [122.813, 10.515],
      [122.824, 10.532],
      [122.871, 10.552],
      [122.911, 10.598],
      [122.936, 10.659],
      [122.972, 10.721],
      [122.972, 10.806],
      [122.95, 10.828],
      [122.957, 10.865],
      [122.993, 10.907],
      [123.087, 10.926],
      [123.17, 10.978],
      [123.213, 10.997],
      [123.26, 10.995],
      [123.271, 10.978],
      [123.299, 10.975],
      [123.343, 10.946],
      [123.379, 10.959],
      [123.404, 10.953],
      [123.397, 10.936],
      [123.397, 10.926],
      [123.404, 10.921],
      [123.447, 10.943],
      [123.523, 10.921],
      [123.533, 10.905],
      [123.541, 10.865],
      [123.562, 10.836],
      [123.573, 10.831],
    ],
  ],
  [
    [
      [124.048, 10.834],
      [124.045, 10.809],
      [124.019, 10.748],
      [124.023, 10.708],
      [124.052, 10.627],
      [124.055, 10.59],
      [124.034, 10.576],
      [124.041, 10.569],
      [124.041, 10.485],
      [124.009, 10.404],
      [124.019, 10.38],
      [124.016, 10.372],
      [123.994, 10.357],
      [123.987, 10.375],
      [123.98, 10.377],
      [123.973, 10.372],
      [123.973, 10.326],
      [123.89, 10.282],
      [123.868, 10.249],
      [123.857, 10.242],
      [123.807, 10.237],
      [123.793, 10.227],
      [123.775, 10.2],
      [123.721, 10.157],
      [123.706, 10.105],
      [123.685, 10.083],
      [123.656, 10.07],
      [123.645, 10.048],
      [123.645, 9.96],
      [123.631, 9.887],
      [123.602, 9.867],
      [123.508, 9.654],
      [123.505, 9.615],
      [123.479, 9.548],
      [123.443, 9.521],
      [123.371, 9.426],
      [123.343, 9.408],
      [123.328, 9.408],
      [123.314, 9.507],
      [123.364, 9.786],
      [123.404, 9.879],
      [123.411, 9.923],
      [123.382, 9.943],
      [123.386, 9.973],
      [123.4, 9.985],
      [123.411, 9.975],
      [123.418, 9.99],
      [123.422, 10.037],
      [123.508, 10.122],
      [123.523, 10.146],
      [123.533, 10.191],
      [123.58, 10.254],
      [123.605, 10.333],
      [123.706, 10.461],
      [123.724, 10.493],
      [123.717, 10.537],
      [123.728, 10.569],
      [123.753, 10.6],
      [123.764, 10.64],
      [123.778, 10.662],
      [123.85, 10.753],
      [123.915, 10.939],
      [123.933, 10.971],
      [123.919, 11.029],
      [123.944, 11.074],
      [123.944, 11.098],
      [123.951, 11.098],
      [123.973, 11.078],
      [123.951, 11.157],
      [123.958, 11.176],
      [124.019, 11.258],
      [124.045, 11.277],
      [124.073, 11.268],
      [124.07, 11.233],
      [124.055, 11.204],
      [124.041, 11.13],
      [123.998, 11.078],
      [124.009, 11.073],
      [124.016, 11.056],
      [124.055, 11.064],
      [124.052, 11.044],
      [124.063, 10.985],
      [124.052, 10.931],
      [124.07, 10.878],
      [124.048, 10.834],
    ],
  ],
  [
    [
      [123.8, 11.179],
      [123.818, 11.155],
      [123.814, 11.149],
      [123.746, 11.138],
      [123.735, 11.154],
      [123.706, 11.241],
      [123.731, 11.284],
      [123.746, 11.292],
      [123.76, 11.279],
      [123.8, 11.179],
    ],
  ],
  [
    [
      [119.671, 10.552],
      [119.714, 10.532],
      [119.725, 10.519],
      [119.71, 10.495],
      [119.667, 10.482],
      [119.649, 10.449],
      [119.595, 10.406],
      [119.577, 10.38],
      [119.541, 10.372],
      [119.491, 10.372],
      [119.462, 10.379],
      [119.419, 10.355],
      [119.379, 10.345],
      [119.285, 10.262],
      [119.257, 10.222],
      [119.239, 10.179],
      [119.221, 10.085],
      [119.195, 10.056],
      [119.113, 10.029],
      [119.073, 10.009],
      [119.026, 10.009],
      [118.983, 9.987],
      [118.875, 9.972],
      [118.821, 9.94],
      [118.796, 9.945],
      [118.774, 9.934],
      [118.756, 9.913],
      [118.749, 9.887],
      [118.785, 9.788],
      [118.778, 9.734],
      [118.763, 9.728],
      [118.735, 9.744],
      [118.731, 9.781],
      [118.713, 9.782],
      [118.702, 9.776],
      [118.702, 9.727],
      [118.72, 9.713],
      [118.717, 9.693],
      [118.742, 9.696],
      [118.76, 9.683],
      [118.756, 9.668],
      [118.731, 9.666],
      [118.717, 9.612],
      [118.699, 9.583],
      [118.673, 9.575],
      [118.591, 9.446],
      [118.551, 9.401],
      [118.537, 9.364],
      [118.493, 9.308],
      [118.432, 9.273],
      [118.353, 9.183],
      [118.295, 9.18],
      [118.249, 9.158],
      [118.187, 9.156],
      [118.137, 9.131],
      [118.112, 9.07],
      [118.112, 9.05],
      [118.094, 9.046],
      [118.09, 9.019],
      [118.058, 8.952],
      [118.015, 8.888],
      [117.91, 8.83],
      [117.842, 8.774],
      [117.755, 8.69],
      [117.712, 8.683],
      [117.669, 8.665],
      [117.59, 8.671],
      [117.565, 8.661],
      [117.557, 8.638],
      [117.557, 8.597],
      [117.55, 8.575],
      [117.521, 8.54],
      [117.514, 8.508],
      [117.493, 8.499],
      [117.485, 8.513],
      [117.471, 8.514],
      [117.345, 8.47],
      [117.32, 8.452],
      [117.305, 8.425],
      [117.269, 8.415],
      [117.262, 8.398],
      [117.197, 8.335],
      [117.19, 8.339],
      [117.19, 8.378],
      [117.205, 8.418],
      [117.223, 8.438],
      [117.223, 8.501],
      [117.233, 8.511],
      [117.248, 8.555],
      [117.269, 8.589],
      [117.262, 8.611],
      [117.28, 8.606],
      [117.291, 8.641],
      [117.327, 8.668],
      [117.352, 8.698],
      [117.338, 8.698],
      [117.359, 8.731],
      [117.377, 8.747],
      [117.417, 8.759],
      [117.435, 8.773],
      [117.521, 8.899],
      [117.622, 8.992],
      [117.655, 9.058],
      [117.712, 9.082],
      [117.719, 9.067],
      [117.73, 9.065],
      [117.763, 9.078],
      [117.791, 9.134],
      [117.784, 9.151],
      [117.795, 9.163],
      [117.867, 9.203],
      [117.889, 9.251],
      [117.903, 9.261],
      [117.946, 9.256],
      [117.968, 9.257],
      [117.989, 9.267],
      [117.989, 9.246],
      [118.004, 9.234],
      [118.054, 9.291],
      [118.133, 9.343],
      [118.133, 9.384],
      [118.148, 9.397],
      [118.195, 9.421],
      [118.216, 9.479],
      [118.277, 9.519],
      [118.299, 9.555],
      [118.328, 9.58],
      [118.346, 9.603],
      [118.346, 9.636],
      [118.36, 9.659],
      [118.371, 9.654],
      [118.382, 9.658],
      [118.421, 9.681],
      [118.429, 9.701],
      [118.443, 9.706],
      [118.529, 9.774],
      [118.547, 9.813],
      [118.594, 9.857],
      [118.619, 9.918],
      [118.666, 9.975],
      [118.655, 9.997],
      [118.673, 10.012],
      [118.724, 10.036],
      [118.771, 10.13],
      [118.778, 10.083],
      [118.763, 10.07],
      [118.778, 10.056],
      [118.799, 10.049],
      [118.832, 10.083],
      [118.839, 10.1],
      [118.817, 10.137],
      [118.81, 10.173],
      [118.821, 10.194],
      [118.843, 10.193],
      [118.889, 10.213],
      [118.933, 10.21],
      [118.951, 10.22],
      [118.958, 10.235],
      [118.961, 10.252],
      [118.951, 10.282],
      [118.958, 10.287],
      [118.969, 10.282],
      [118.994, 10.301],
      [119.026, 10.309],
      [119.023, 10.325],
      [119.033, 10.35],
      [119.019, 10.357],
      [118.983, 10.345],
      [118.976, 10.357],
      [119.001, 10.397],
      [119.026, 10.407],
      [119.073, 10.392],
      [119.084, 10.422],
      [119.105, 10.426],
      [119.084, 10.453],
      [119.087, 10.466],
      [119.12, 10.488],
      [119.113, 10.466],
      [119.12, 10.455],
      [119.127, 10.395],
      [119.134, 10.389],
      [119.181, 10.426],
      [119.195, 10.453],
      [119.221, 10.463],
      [119.231, 10.485],
      [119.264, 10.493],
      [119.278, 10.509],
      [119.246, 10.542],
      [119.249, 10.556],
      [119.271, 10.549],
      [119.311, 10.574],
      [119.347, 10.723],
      [119.318, 10.772],
      [119.303, 10.774],
      [119.293, 10.762],
      [119.275, 10.772],
      [119.267, 10.826],
      [119.224, 10.851],
      [119.257, 10.892],
      [119.228, 10.916],
      [119.239, 10.932],
      [119.224, 10.943],
      [119.231, 10.951],
      [119.246, 10.949],
      [119.249, 10.926],
      [119.257, 10.926],
      [119.264, 10.939],
      [119.275, 10.927],
      [119.293, 10.932],
      [119.278, 10.912],
      [119.293, 10.885],
      [119.271, 10.885],
      [119.278, 10.875],
      [119.289, 10.872],
      [119.314, 10.878],
      [119.307, 10.856],
      [119.332, 10.823],
      [119.347, 10.831],
      [119.35, 10.811],
      [119.386, 10.794],
      [119.404, 10.762],
      [119.419, 10.77],
      [119.444, 10.728],
      [119.469, 10.733],
      [119.44, 10.796],
      [119.458, 10.831],
      [119.451, 10.841],
      [119.419, 10.861],
      [119.372, 10.868],
      [119.354, 10.878],
      [119.347, 10.899],
      [119.361, 10.932],
      [119.325, 10.934],
      [119.318, 10.943],
      [119.325, 11.024],
      [119.332, 11.024],
      [119.339, 11.003],
      [119.361, 11.002],
      [119.329, 11.064],
      [119.325, 11.091],
      [119.336, 11.103],
      [119.361, 11.067],
      [119.379, 11.056],
      [119.408, 11.049],
      [119.415, 11.056],
      [119.419, 11.096],
      [119.433, 11.122],
      [119.397, 11.159],
      [119.386, 11.187],
      [119.401, 11.186],
      [119.415, 11.198],
      [119.429, 11.228],
      [119.422, 11.297],
      [119.426, 11.314],
      [119.44, 11.338],
      [119.451, 11.331],
      [119.465, 11.346],
      [119.476, 11.368],
      [119.483, 11.41],
      [119.501, 11.424],
      [119.509, 11.414],
      [119.523, 11.339],
      [119.537, 11.324],
      [119.552, 11.338],
      [119.566, 11.302],
      [119.57, 11.262],
      [119.563, 11.219],
      [119.519, 11.138],
      [119.516, 11.118],
      [119.563, 11.059],
      [119.573, 11.015],
      [119.559, 11.002],
      [119.537, 11.013],
      [119.523, 11.017],
      [119.516, 11.012],
      [119.505, 10.983],
      [119.512, 10.937],
      [119.505, 10.885],
      [119.53, 10.819],
      [119.555, 10.819],
      [119.595, 10.838],
      [119.602, 10.824],
      [119.595, 10.797],
      [119.599, 10.718],
      [119.591, 10.672],
      [119.606, 10.666],
      [119.653, 10.676],
      [119.667, 10.652],
      [119.635, 10.652],
      [119.642, 10.625],
      [119.656, 10.612],
      [119.671, 10.552],
    ],
  ],
  [
    [
      [119.869, 11.515],
      [119.876, 11.48],
      [119.869, 11.441],
      [119.854, 11.405],
      [119.833, 11.378],
      [119.822, 11.387],
      [119.833, 11.425],
      [119.797, 11.432],
      [119.782, 11.412],
      [119.771, 11.407],
      [119.764, 11.42],
      [119.735, 11.437],
      [119.732, 11.456],
      [119.717, 11.461],
      [119.728, 11.478],
      [119.743, 11.469],
      [119.753, 11.451],
      [119.771, 11.441],
      [119.782, 11.447],
      [119.786, 11.495],
      [119.811, 11.461],
      [119.822, 11.473],
      [119.833, 11.461],
      [119.843, 11.491],
      [119.84, 11.503],
      [119.825, 11.508],
      [119.847, 11.52],
      [119.858, 11.522],
      [119.869, 11.515],
    ],
  ],
  [
    [
      [125.272, 10.35],
      [125.272, 10.277],
      [125.261, 10.26],
      [125.229, 10.254],
      [125.161, 10.282],
      [125.143, 10.279],
      [125.135, 10.259],
      [125.135, 10.228],
      [125.15, 10.186],
      [125.117, 10.198],
      [125.089, 10.228],
      [125.063, 10.299],
      [125.042, 10.328],
      [125.042, 10.365],
      [125.009, 10.384],
      [124.991, 10.382],
      [124.981, 10.365],
      [124.991, 10.335],
      [124.999, 10.2],
      [125.024, 10.135],
      [125.042, 10.049],
      [125.042, 10.029],
      [125.031, 10.021],
      [125.017, 10.026],
      [124.963, 10.068],
      [124.955, 10.086],
      [124.919, 10.097],
      [124.883, 10.135],
      [124.815, 10.139],
      [124.779, 10.152],
      [124.765, 10.186],
      [124.786, 10.265],
      [124.793, 10.326],
      [124.786, 10.353],
      [124.772, 10.375],
      [124.739, 10.395],
      [124.736, 10.421],
      [124.743, 10.493],
      [124.768, 10.532],
      [124.772, 10.598],
      [124.801, 10.679],
      [124.801, 10.725],
      [124.779, 10.821],
      [124.732, 10.868],
      [124.729, 10.887],
      [124.693, 10.939],
      [124.642, 10.978],
      [124.639, 10.995],
      [124.621, 11.002],
      [124.581, 11.002],
      [124.549, 10.983],
      [124.549, 10.968],
      [124.563, 10.931],
      [124.538, 10.889],
      [124.516, 10.873],
      [124.469, 10.905],
      [124.451, 10.9],
      [124.437, 10.936],
      [124.401, 10.929],
      [124.397, 10.934],
      [124.401, 10.966],
      [124.415, 10.985],
      [124.419, 11.002],
      [124.415, 11.02],
      [124.397, 11.035],
      [124.387, 11.066],
      [124.419, 11.128],
      [124.405, 11.211],
      [124.405, 11.302],
      [124.387, 11.301],
      [124.369, 11.311],
      [124.354, 11.329],
      [124.351, 11.356],
      [124.369, 11.366],
      [124.369, 11.375],
      [124.336, 11.392],
      [124.347, 11.398],
      [124.311, 11.466],
      [124.297, 11.527],
      [124.3, 11.544],
      [124.329, 11.557],
      [124.34, 11.55],
      [124.365, 11.517],
      [124.444, 11.447],
      [124.48, 11.385],
      [124.491, 11.447],
      [124.534, 11.422],
      [124.57, 11.346],
      [124.595, 11.319],
      [124.631, 11.304],
      [124.678, 11.302],
      [124.714, 11.312],
      [124.743, 11.329],
      [124.793, 11.371],
      [124.833, 11.424],
      [124.847, 11.432],
      [124.887, 11.42],
      [124.894, 11.432],
      [124.905, 11.427],
      [124.905, 11.42],
      [124.937, 11.42],
      [124.977, 11.392],
      [124.984, 11.382],
      [124.977, 11.334],
      [124.966, 11.319],
      [124.966, 11.294],
      [124.973, 11.277],
      [124.981, 11.268],
      [125.02, 11.253],
      [125.024, 11.228],
      [125.035, 11.248],
      [125.042, 11.248],
      [125.042, 11.208],
      [125.027, 11.176],
      [125.042, 11.135],
      [125.038, 11.103],
      [125.056, 11.01],
      [125.053, 10.968],
      [125.013, 10.845],
      [125.006, 10.797],
      [125.013, 10.755],
      [125.027, 10.743],
      [125.121, 10.703],
      [125.132, 10.666],
      [125.175, 10.612],
      [125.193, 10.603],
      [125.197, 10.583],
      [125.186, 10.52],
      [125.2, 10.485],
      [125.2, 10.433],
      [125.218, 10.399],
      [125.233, 10.387],
      [125.24, 10.399],
      [125.247, 10.399],
      [125.258, 10.384],
      [125.272, 10.35],
    ],
  ],
  [
    [
      [123.17, 11.481],
      [123.173, 11.468],
      [123.155, 11.424],
      [123.163, 11.395],
      [123.159, 11.38],
      [123.148, 11.353],
      [123.13, 11.349],
      [123.123, 11.338],
      [123.123, 11.302],
      [123.112, 11.267],
      [123.116, 11.231],
      [123.119, 11.221],
      [123.134, 11.211],
      [123.137, 11.196],
      [123.13, 11.182],
      [123.112, 11.169],
      [123.109, 11.152],
      [123.062, 11.169],
      [123.04, 11.164],
      [123.029, 11.11],
      [123.015, 11.091],
      [122.972, 11.069],
      [122.972, 11.049],
      [122.95, 11.035],
      [122.95, 11.056],
      [122.939, 11.064],
      [122.932, 11.059],
      [122.925, 11.029],
      [122.889, 11.035],
      [122.864, 11.015],
      [122.864, 11.029],
      [122.839, 11.019],
      [122.788, 10.976],
      [122.781, 10.958],
      [122.799, 10.875],
      [122.788, 10.845],
      [122.763, 10.811],
      [122.727, 10.789],
      [122.695, 10.802],
      [122.63, 10.774],
      [122.601, 10.742],
      [122.605, 10.728],
      [122.594, 10.721],
      [122.59, 10.699],
      [122.543, 10.689],
      [122.45, 10.686],
      [122.356, 10.671],
      [122.338, 10.659],
      [122.295, 10.659],
      [122.259, 10.639],
      [122.227, 10.642],
      [122.162, 10.593],
      [122.129, 10.59],
      [122.101, 10.569],
      [122.039, 10.466],
      [122.014, 10.446],
      [121.982, 10.431],
      [121.949, 10.433],
      [121.931, 10.466],
      [121.931, 10.509],
      [121.971, 10.583],
      [121.985, 10.625],
      [121.985, 10.647],
      [121.978, 10.71],
      [121.946, 10.753],
      [121.939, 10.794],
      [121.978, 10.905],
      [122.047, 11.017],
      [122.054, 11.064],
      [122.054, 11.233],
      [122.043, 11.301],
      [122.061, 11.339],
      [122.072, 11.478],
      [122.086, 11.495],
      [122.108, 11.658],
      [122.101, 11.694],
      [122.086, 11.724],
      [122.061, 11.734],
      [121.993, 11.741],
      [121.942, 11.76],
      [121.863, 11.763],
      [121.852, 11.77],
      [121.888, 11.819],
      [121.888, 11.871],
      [121.895, 11.893],
      [121.921, 11.898],
      [121.939, 11.922],
      [121.964, 11.934],
      [121.985, 11.913],
      [122.021, 11.903],
      [122.054, 11.866],
      [122.093, 11.834],
      [122.23, 11.8],
      [122.266, 11.785],
      [122.335, 11.736],
      [122.389, 11.728],
      [122.439, 11.657],
      [122.464, 11.645],
      [122.511, 11.598],
      [122.572, 11.576],
      [122.594, 11.554],
      [122.605, 11.517],
      [122.623, 11.508],
      [122.655, 11.527],
      [122.651, 11.55],
      [122.659, 11.569],
      [122.691, 11.542],
      [122.705, 11.544],
      [122.695, 11.561],
      [122.713, 11.571],
      [122.731, 11.593],
      [122.734, 11.601],
      [122.723, 11.611],
      [122.795, 11.613],
      [122.831, 11.604],
      [122.857, 11.591],
      [122.875, 11.549],
      [122.943, 11.522],
      [122.893, 11.488],
      [122.875, 11.466],
      [122.875, 11.447],
      [122.9, 11.437],
      [122.954, 11.471],
      [123.008, 11.488],
      [123.044, 11.517],
      [123.091, 11.53],
      [123.119, 11.549],
      [123.155, 11.598],
      [123.163, 11.598],
      [123.163, 11.539],
      [123.155, 11.522],
      [123.127, 11.515],
      [123.123, 11.498],
      [123.13, 11.493],
      [123.148, 11.495],
      [123.141, 11.48],
      [123.148, 11.476],
      [123.17, 11.481],
    ],
  ],
  [
    [
      [120.002, 11.91],
      [120.052, 11.871],
      [120.085, 11.861],
      [120.049, 11.854],
      [120.052, 11.831],
      [120.038, 11.817],
      [120.038, 11.81],
      [120.052, 11.804],
      [120.052, 11.81],
      [120.063, 11.807],
      [120.081, 11.789],
      [120.052, 11.761],
      [120.067, 11.741],
      [120.049, 11.709],
      [120.013, 11.682],
      [119.984, 11.68],
      [119.966, 11.664],
      [119.955, 11.68],
      [119.955, 11.734],
      [119.977, 11.714],
      [119.984, 11.714],
      [119.977, 11.741],
      [120.002, 11.768],
      [120.005, 11.782],
      [119.998, 11.795],
      [119.991, 11.79],
      [119.977, 11.795],
      [119.973, 11.775],
      [119.959, 11.767],
      [119.944, 11.767],
      [119.93, 11.775],
      [119.912, 11.817],
      [119.901, 11.824],
      [119.923, 11.837],
      [119.876, 11.893],
      [119.854, 11.954],
      [119.89, 11.94],
      [119.897, 11.947],
      [119.89, 11.954],
      [119.894, 11.962],
      [119.905, 11.978],
      [119.919, 11.981],
      [119.93, 11.961],
      [119.962, 11.94],
      [119.959, 11.93],
      [120.031, 11.925],
      [120.027, 11.915],
      [120.002, 11.91],
    ],
  ],
  [
    [
      [120.347, 12.03],
      [120.355, 12.016],
      [120.326, 11.995],
      [120.311, 11.993],
      [120.293, 12.003],
      [120.275, 12.003],
      [120.239, 11.988],
      [120.203, 12.008],
      [120.189, 12.003],
      [120.185, 12.018],
      [120.175, 12.023],
      [120.142, 12.03],
      [120.135, 12.022],
      [120.142, 12.01],
      [120.135, 11.974],
      [120.121, 11.979],
      [120.113, 11.968],
      [120.106, 11.968],
      [120.092, 11.995],
      [120.081, 12.001],
      [120.038, 11.995],
      [120.02, 12.0],
      [119.984, 12.025],
      [119.969, 12.055],
      [119.941, 12.087],
      [119.937, 12.123],
      [119.93, 12.145],
      [119.912, 12.167],
      [119.908, 12.195],
      [119.894, 12.207],
      [119.872, 12.187],
      [119.861, 12.16],
      [119.847, 12.167],
      [119.869, 12.194],
      [119.872, 12.251],
      [119.923, 12.277],
      [119.879, 12.27],
      [119.879, 12.309],
      [119.887, 12.322],
      [119.908, 12.324],
      [119.926, 12.317],
      [119.937, 12.277],
      [120.005, 12.263],
      [120.081, 12.201],
      [120.113, 12.194],
      [120.095, 12.185],
      [120.095, 12.167],
      [120.117, 12.167],
      [120.196, 12.113],
      [120.203, 12.128],
      [120.225, 12.126],
      [120.229, 12.219],
      [120.25, 12.185],
      [120.25, 12.143],
      [120.257, 12.131],
      [120.286, 12.135],
      [120.293, 12.118],
      [120.301, 12.126],
      [120.344, 12.081],
      [120.344, 12.054],
      [120.319, 12.037],
      [120.315, 12.023],
      [120.326, 12.02],
      [120.337, 12.03],
      [120.34, 12.022],
      [120.347, 12.03],
    ],
  ],
  [
    [
      [122.687, 12.403],
      [122.669, 12.317],
      [122.644, 12.292],
      [122.612, 12.277],
      [122.59, 12.3],
      [122.554, 12.317],
      [122.511, 12.378],
      [122.464, 12.388],
      [122.432, 12.41],
      [122.425, 12.427],
      [122.425, 12.462],
      [122.446, 12.484],
      [122.482, 12.493],
      [122.594, 12.493],
      [122.633, 12.484],
      [122.644, 12.479],
      [122.662, 12.439],
      [122.687, 12.403],
    ],
  ],
  [
    [
      [125.711, 11.149],
      [125.78, 11.052],
      [125.762, 11.024],
      [125.719, 11.049],
      [125.708, 11.086],
      [125.708, 11.116],
      [125.65, 11.15],
      [125.6, 11.118],
      [125.589, 11.122],
      [125.582, 11.143],
      [125.564, 11.157],
      [125.539, 11.145],
      [125.528, 11.091],
      [125.481, 11.128],
      [125.47, 11.128],
      [125.452, 11.106],
      [125.423, 11.091],
      [125.423, 11.106],
      [125.416, 11.116],
      [125.405, 11.116],
      [125.398, 11.105],
      [125.373, 11.127],
      [125.326, 11.137],
      [125.315, 11.15],
      [125.276, 11.135],
      [125.247, 11.093],
      [125.233, 11.098],
      [125.218, 11.118],
      [125.2, 11.228],
      [125.171, 11.265],
      [125.132, 11.282],
      [125.042, 11.282],
      [125.002, 11.29],
      [124.991, 11.317],
      [124.999, 11.407],
      [125.006, 11.425],
      [124.981, 11.447],
      [124.937, 11.463],
      [124.916, 11.486],
      [124.912, 11.501],
      [124.898, 11.469],
      [124.887, 11.466],
      [124.855, 11.473],
      [124.829, 11.508],
      [124.844, 11.515],
      [124.869, 11.544],
      [124.901, 11.549],
      [124.905, 11.554],
      [124.891, 11.571],
      [124.948, 11.571],
      [124.977, 11.593],
      [124.999, 11.625],
      [124.991, 11.67],
      [124.995, 11.684],
      [125.035, 11.728],
      [125.056, 11.714],
      [125.045, 11.758],
      [125.027, 11.772],
      [125.002, 11.775],
      [124.927, 11.741],
      [124.891, 11.761],
      [124.833, 11.846],
      [124.793, 11.858],
      [124.793, 11.865],
      [124.808, 11.865],
      [124.793, 11.871],
      [124.808, 11.898],
      [124.829, 11.885],
      [124.822, 11.905],
      [124.811, 11.915],
      [124.793, 11.917],
      [124.779, 11.9],
      [124.761, 11.902],
      [124.75, 11.91],
      [124.768, 11.92],
      [124.757, 11.934],
      [124.739, 11.927],
      [124.736, 11.968],
      [124.678, 12.03],
      [124.599, 12.055],
      [124.57, 12.05],
      [124.495, 12.098],
      [124.426, 12.174],
      [124.43, 12.18],
      [124.408, 12.194],
      [124.39, 12.222],
      [124.343, 12.386],
      [124.275, 12.533],
      [124.275, 12.559],
      [124.282, 12.57],
      [124.304, 12.584],
      [124.361, 12.543],
      [124.408, 12.557],
      [124.455, 12.538],
      [124.52, 12.537],
      [124.538, 12.523],
      [124.552, 12.53],
      [124.678, 12.516],
      [124.869, 12.53],
      [124.887, 12.54],
      [124.894, 12.553],
      [124.88, 12.572],
      [124.876, 12.591],
      [124.894, 12.586],
      [124.927, 12.557],
      [124.973, 12.577],
      [124.981, 12.56],
      [125.009, 12.553],
      [125.049, 12.53],
      [125.063, 12.53],
      [125.092, 12.547],
      [125.099, 12.575],
      [125.11, 12.579],
      [125.139, 12.57],
      [125.168, 12.579],
      [125.272, 12.499],
      [125.272, 12.483],
      [125.315, 12.447],
      [125.326, 12.422],
      [125.348, 12.4],
      [125.33, 12.39],
      [125.312, 12.366],
      [125.308, 12.342],
      [125.33, 12.324],
      [125.319, 12.314],
      [125.315, 12.297],
      [125.355, 12.317],
      [125.355, 12.295],
      [125.348, 12.29],
      [125.362, 12.285],
      [125.391, 12.304],
      [125.384, 12.285],
      [125.395, 12.28],
      [125.431, 12.283],
      [125.452, 12.273],
      [125.485, 12.248],
      [125.499, 12.248],
      [125.528, 12.211],
      [125.539, 12.184],
      [125.539, 12.172],
      [125.521, 12.18],
      [125.481, 12.167],
      [125.506, 12.146],
      [125.467, 12.135],
      [125.456, 12.108],
      [125.467, 12.103],
      [125.499, 12.104],
      [125.495, 12.091],
      [125.524, 12.057],
      [125.524, 12.047],
      [125.481, 12.008],
      [125.445, 11.947],
      [125.445, 11.907],
      [125.459, 11.871],
      [125.456, 11.841],
      [125.495, 11.79],
      [125.485, 11.777],
      [125.456, 11.785],
      [125.449, 11.768],
      [125.449, 11.75],
      [125.481, 11.758],
      [125.492, 11.738],
      [125.499, 11.701],
      [125.499, 11.675],
      [125.477, 11.669],
      [125.467, 11.653],
      [125.477, 11.648],
      [125.467, 11.611],
      [125.47, 11.603],
      [125.492, 11.594],
      [125.503, 11.539],
      [125.531, 11.491],
      [125.531, 11.476],
      [125.521, 11.461],
      [125.549, 11.461],
      [125.56, 11.425],
      [125.593, 11.402],
      [125.607, 11.398],
      [125.639, 11.368],
      [125.639, 11.343],
      [125.629, 11.314],
      [125.567, 11.268],
      [125.557, 11.248],
      [125.557, 11.211],
      [125.571, 11.192],
      [125.6, 11.189],
      [125.632, 11.201],
      [125.614, 11.235],
      [125.629, 11.236],
      [125.708, 11.177],
      [125.711, 11.149],
    ],
  ],
  [
    [
      [124.055, 11.8],
      [124.073, 11.745],
      [124.07, 11.728],
      [124.055, 11.726],
      [124.009, 11.797],
      [123.973, 11.826],
      [123.947, 11.836],
      [123.926, 11.859],
      [123.89, 11.871],
      [123.857, 11.913],
      [123.843, 11.907],
      [123.825, 11.91],
      [123.789, 11.927],
      [123.764, 11.915],
      [123.742, 11.927],
      [123.713, 11.954],
      [123.721, 11.976],
      [123.746, 11.981],
      [123.731, 12.008],
      [123.721, 11.995],
      [123.699, 12.022],
      [123.659, 12.043],
      [123.652, 12.069],
      [123.67, 12.071],
      [123.616, 12.079],
      [123.605, 12.119],
      [123.548, 12.189],
      [123.487, 12.217],
      [123.44, 12.209],
      [123.411, 12.189],
      [123.364, 12.106],
      [123.346, 12.091],
      [123.328, 12.086],
      [123.267, 12.008],
      [123.181, 11.93],
      [123.159, 11.919],
      [123.148, 11.93],
      [123.155, 11.974],
      [123.173, 12.003],
      [123.191, 12.011],
      [123.191, 12.047],
      [123.213, 12.077],
      [123.209, 12.114],
      [123.217, 12.133],
      [123.231, 12.126],
      [123.245, 12.15],
      [123.278, 12.165],
      [123.26, 12.194],
      [123.296, 12.217],
      [123.292, 12.236],
      [123.238, 12.236],
      [123.217, 12.228],
      [123.217, 12.265],
      [123.249, 12.307],
      [123.274, 12.423],
      [123.267, 12.447],
      [123.242, 12.464],
      [123.231, 12.58],
      [123.235, 12.592],
      [123.242, 12.596],
      [123.278, 12.579],
      [123.307, 12.575],
      [123.357, 12.55],
      [123.357, 12.543],
      [123.339, 12.547],
      [123.339, 12.531],
      [123.357, 12.496],
      [123.328, 12.467],
      [123.321, 12.45],
      [123.325, 12.439],
      [123.339, 12.445],
      [123.357, 12.469],
      [123.371, 12.471],
      [123.379, 12.501],
      [123.397, 12.52],
      [123.415, 12.521],
      [123.447, 12.513],
      [123.494, 12.469],
      [123.512, 12.461],
      [123.551, 12.457],
      [123.595, 12.395],
      [123.609, 12.386],
      [123.609, 12.38],
      [123.591, 12.373],
      [123.587, 12.351],
      [123.638, 12.371],
      [123.649, 12.349],
      [123.677, 12.344],
      [123.695, 12.331],
      [123.767, 12.214],
      [123.793, 12.187],
      [123.789, 12.231],
      [123.796, 12.246],
      [123.85, 12.201],
      [123.883, 12.212],
      [123.89, 12.201],
      [123.89, 12.207],
      [123.951, 12.104],
      [123.98, 12.091],
      [123.998, 12.04],
      [124.052, 11.971],
      [124.055, 11.954],
      [124.037, 11.964],
      [124.019, 11.996],
      [123.998, 12.008],
      [124.019, 11.974],
      [124.009, 11.966],
      [124.012, 11.954],
      [124.034, 11.927],
      [124.059, 11.875],
      [124.063, 11.837],
      [124.055, 11.8],
    ],
  ],
  [
    [
      [122.281, 12.606],
      [122.313, 12.537],
      [122.309, 12.501],
      [122.281, 12.474],
      [122.263, 12.493],
      [122.252, 12.53],
      [122.252, 12.553],
      [122.245, 12.565],
      [122.27, 12.613],
      [122.281, 12.619],
      [122.281, 12.606],
    ],
  ],
  [
    [
      [122.115, 12.667],
      [122.147, 12.658],
      [122.155, 12.648],
      [122.155, 12.633],
      [122.129, 12.626],
      [122.137, 12.56],
      [122.108, 12.461],
      [122.101, 12.386],
      [122.083, 12.315],
      [122.036, 12.214],
      [122.061, 12.189],
      [122.061, 12.174],
      [122.047, 12.187],
      [122.021, 12.163],
      [122.018, 12.104],
      [122.011, 12.104],
      [121.985, 12.143],
      [121.993, 12.16],
      [121.964, 12.162],
      [121.96, 12.179],
      [121.964, 12.228],
      [121.975, 12.204],
      [121.985, 12.201],
      [122.0, 12.211],
      [122.007, 12.233],
      [122.003, 12.244],
      [121.971, 12.256],
      [121.921, 12.304],
      [121.924, 12.339],
      [121.946, 12.4],
      [121.978, 12.412],
      [121.993, 12.442],
      [121.996, 12.592],
      [122.018, 12.613],
      [122.104, 12.641],
      [122.115, 12.667],
    ],
  ],
  [
    [
      [123.789, 12.41],
      [123.796, 12.344],
      [123.789, 12.337],
      [123.767, 12.359],
      [123.764, 12.378],
      [123.731, 12.407],
      [123.584, 12.624],
      [123.58, 12.646],
      [123.598, 12.641],
      [123.609, 12.687],
      [123.631, 12.678],
      [123.645, 12.656],
      [123.706, 12.626],
      [123.703, 12.616],
      [123.692, 12.613],
      [123.717, 12.607],
      [123.731, 12.591],
      [123.728, 12.574],
      [123.753, 12.52],
      [123.782, 12.418],
      [123.789, 12.41],
    ],
  ],
  [
    [
      [123.281, 12.864],
      [123.285, 12.815],
      [123.361, 12.736],
      [123.375, 12.694],
      [123.343, 12.719],
      [123.253, 12.832],
      [123.238, 12.842],
      [123.202, 12.849],
      [123.184, 12.859],
      [123.109, 12.923],
      [123.069, 12.965],
      [123.062, 12.989],
      [123.037, 13.004],
      [122.975, 13.019],
      [122.95, 13.043],
      [122.943, 13.111],
      [122.957, 13.121],
      [122.99, 13.129],
      [122.993, 13.153],
      [123.019, 13.144],
      [123.051, 13.119],
      [123.094, 13.043],
      [123.123, 13.019],
      [123.159, 12.937],
      [123.202, 12.906],
      [123.227, 12.898],
      [123.245, 12.906],
      [123.263, 12.898],
      [123.281, 12.864],
    ],
  ],
  [
    [
      [121.525, 12.704],
      [121.535, 12.66],
      [121.546, 12.645],
      [121.546, 12.611],
      [121.532, 12.606],
      [121.481, 12.538],
      [121.456, 12.523],
      [121.438, 12.521],
      [121.435, 12.513],
      [121.442, 12.483],
      [121.435, 12.474],
      [121.431, 12.483],
      [121.424, 12.471],
      [121.431, 12.454],
      [121.413, 12.444],
      [121.413, 12.415],
      [121.424, 12.385],
      [121.442, 12.359],
      [121.384, 12.369],
      [121.381, 12.351],
      [121.388, 12.344],
      [121.388, 12.327],
      [121.381, 12.317],
      [121.395, 12.307],
      [121.395, 12.29],
      [121.366, 12.309],
      [121.355, 12.324],
      [121.341, 12.317],
      [121.273, 12.27],
      [121.244, 12.214],
      [121.229, 12.214],
      [121.208, 12.236],
      [121.193, 12.241],
      [121.132, 12.241],
      [121.114, 12.251],
      [121.1, 12.275],
      [121.093, 12.304],
      [121.1, 12.331],
      [121.114, 12.305],
      [121.129, 12.304],
      [121.143, 12.31],
      [121.121, 12.31],
      [121.114, 12.331],
      [121.096, 12.346],
      [121.089, 12.344],
      [121.089, 12.324],
      [121.071, 12.332],
      [121.031, 12.368],
      [121.021, 12.39],
      [120.981, 12.423],
      [120.938, 12.494],
      [120.916, 12.513],
      [120.931, 12.577],
      [120.923, 12.618],
      [120.855, 12.716],
      [120.797, 12.729],
      [120.783, 12.805],
      [120.765, 12.832],
      [120.779, 12.868],
      [120.776, 12.916],
      [120.758, 13.003],
      [120.697, 13.092],
      [120.664, 13.156],
      [120.643, 13.183],
      [120.596, 13.198],
      [120.578, 13.222],
      [120.56, 13.229],
      [120.524, 13.225],
      [120.517, 13.231],
      [120.527, 13.249],
      [120.499, 13.273],
      [120.466, 13.334],
      [120.459, 13.404],
      [120.452, 13.42],
      [120.441, 13.426],
      [120.416, 13.423],
      [120.369, 13.383],
      [120.355, 13.381],
      [120.329, 13.396],
      [120.308, 13.428],
      [120.311, 13.467],
      [120.322, 13.487],
      [120.337, 13.506],
      [120.358, 13.518],
      [120.401, 13.528],
      [120.473, 13.511],
      [120.567, 13.513],
      [120.614, 13.496],
      [120.675, 13.492],
      [120.689, 13.482],
      [120.707, 13.491],
      [120.736, 13.469],
      [120.754, 13.467],
      [120.887, 13.502],
      [120.916, 13.516],
      [120.927, 13.504],
      [120.945, 13.513],
      [120.949, 13.531],
      [120.963, 13.526],
      [120.977, 13.531],
      [120.985, 13.523],
      [120.981, 13.514],
      [120.956, 13.502],
      [120.985, 13.472],
      [120.995, 13.469],
      [121.028, 13.421],
      [121.042, 13.413],
      [121.107, 13.416],
      [121.125, 13.404],
      [121.121, 13.372],
      [121.129, 13.372],
      [121.139, 13.408],
      [121.172, 13.421],
      [121.19, 13.442],
      [121.197, 13.442],
      [121.219, 13.404],
      [121.334, 13.31],
      [121.377, 13.246],
      [121.431, 13.224],
      [121.442, 13.209],
      [121.442, 13.178],
      [121.431, 13.156],
      [121.435, 13.146],
      [121.449, 13.139],
      [121.481, 13.146],
      [121.528, 13.141],
      [121.546, 13.131],
      [121.553, 13.111],
      [121.55, 13.09],
      [121.503, 13.055],
      [121.481, 13.014],
      [121.492, 12.93],
      [121.481, 12.873],
      [121.485, 12.859],
      [121.478, 12.859],
      [121.485, 12.83],
      [121.485, 12.768],
      [121.525, 12.704],
    ],
  ],
  [
    [
      [122.101, 13.416],
      [122.129, 13.386],
      [122.119, 13.357],
      [122.039, 13.269],
      [122.05, 13.249],
      [122.039, 13.231],
      [122.007, 13.205],
      [121.993, 13.202],
      [121.91, 13.269],
      [121.874, 13.276],
      [121.813, 13.352],
      [121.816, 13.465],
      [121.852, 13.521],
      [121.859, 13.565],
      [121.874, 13.568],
      [121.91, 13.523],
      [121.931, 13.545],
      [121.946, 13.529],
      [121.967, 13.524],
      [121.989, 13.531],
      [121.996, 13.551],
      [122.011, 13.543],
      [122.025, 13.523],
      [122.018, 13.509],
      [122.032, 13.514],
      [122.047, 13.509],
      [122.05, 13.499],
      [122.039, 13.489],
      [122.043, 13.486],
      [122.061, 13.475],
      [122.075, 13.486],
      [122.097, 13.48],
      [122.115, 13.465],
      [122.122, 13.448],
      [122.101, 13.442],
      [122.101, 13.416],
    ],
  ],
  [
    [
      [120.261, 13.712],
      [120.283, 13.702],
      [120.286, 13.692],
      [120.265, 13.673],
      [120.243, 13.703],
      [120.218, 13.712],
      [120.203, 13.735],
      [120.182, 13.747],
      [120.16, 13.749],
      [120.142, 13.768],
      [120.11, 13.778],
      [120.092, 13.795],
      [120.085, 13.818],
      [120.085, 13.86],
      [120.092, 13.865],
      [120.117, 13.86],
      [120.164, 13.835],
      [120.167, 13.825],
      [120.203, 13.825],
      [120.239, 13.805],
      [120.272, 13.752],
      [120.254, 13.724],
      [120.261, 13.712],
    ],
  ],
  [
    [
      [124.419, 13.872],
      [124.419, 13.865],
      [124.39, 13.845],
      [124.405, 13.838],
      [124.419, 13.798],
      [124.39, 13.791],
      [124.397, 13.779],
      [124.39, 13.712],
      [124.408, 13.683],
      [124.408, 13.668],
      [124.387, 13.659],
      [124.354, 13.659],
      [124.333, 13.572],
      [124.336, 13.558],
      [124.318, 13.568],
      [124.293, 13.604],
      [124.25, 13.599],
      [124.221, 13.582],
      [124.199, 13.531],
      [124.189, 13.523],
      [124.171, 13.529],
      [124.084, 13.6],
      [124.048, 13.605],
      [124.048, 13.634],
      [124.027, 13.67],
      [124.088, 13.717],
      [124.12, 13.779],
      [124.131, 13.818],
      [124.12, 13.876],
      [124.135, 13.908],
      [124.135, 13.925],
      [124.117, 13.989],
      [124.135, 14.011],
      [124.124, 14.034],
      [124.124, 14.05],
      [124.138, 14.078],
      [124.149, 14.063],
      [124.163, 14.066],
      [124.192, 14.09],
      [124.217, 14.087],
      [124.253, 14.046],
      [124.275, 13.997],
      [124.279, 13.955],
      [124.297, 13.945],
      [124.307, 13.928],
      [124.3, 13.921],
      [124.307, 13.906],
      [124.315, 13.906],
      [124.329, 13.933],
      [124.358, 13.921],
      [124.419, 13.872],
    ],
  ],
  [
    [
      [122.104, 14.102],
      [122.173, 14.053],
      [122.183, 14.031],
      [122.176, 14.007],
      [122.158, 14.007],
      [122.137, 14.019],
      [122.101, 14.05],
      [122.032, 14.092],
      [121.993, 14.127],
      [121.964, 14.142],
      [121.931, 14.191],
      [121.924, 14.208],
      [121.928, 14.222],
      [121.946, 14.232],
      [121.964, 14.227],
      [121.975, 14.21],
      [122.104, 14.102],
    ],
  ],
  [
    [
      [122.234, 14.798],
      [122.248, 14.787],
      [122.255, 14.767],
      [122.255, 14.745],
      [122.241, 14.737],
      [122.241, 14.742],
      [122.162, 14.798],
      [122.122, 14.808],
      [122.104, 14.843],
      [122.122, 14.838],
      [122.137, 14.852],
      [122.147, 14.833],
      [122.205, 14.838],
      [122.191, 14.814],
      [122.205, 14.796],
      [122.234, 14.798],
    ],
  ],
  [
    [
      [122.007, 15.01],
      [122.047, 15.0],
      [122.057, 14.983],
      [122.054, 14.963],
      [122.032, 14.988],
      [122.021, 14.993],
      [122.007, 14.99],
      [121.993, 14.97],
      [121.996, 14.963],
      [122.007, 14.97],
      [122.014, 14.933],
      [121.967, 14.902],
      [121.978, 14.838],
      [121.996, 14.841],
      [122.007, 14.825],
      [122.025, 14.723],
      [122.003, 14.674],
      [121.985, 14.657],
      [121.939, 14.641],
      [121.917, 14.649],
      [121.91, 14.671],
      [121.917, 14.722],
      [121.935, 14.725],
      [121.935, 14.765],
      [121.921, 14.811],
      [121.899, 14.831],
      [121.885, 14.836],
      [121.877, 14.848],
      [121.877, 14.894],
      [121.849, 14.936],
      [121.82, 14.946],
      [121.827, 15.012],
      [121.834, 15.036],
      [121.845, 15.046],
      [121.874, 15.027],
      [121.895, 15.024],
      [121.91, 15.051],
      [121.928, 15.053],
      [121.971, 15.047],
      [121.985, 15.037],
      [121.993, 15.042],
      [122.003, 15.039],
      [122.011, 15.027],
      [122.007, 15.01],
    ],
  ],
  [
    [
      [121.28, 18.881],
      [121.431, 18.906],
      [121.449, 18.889],
      [121.478, 18.882],
      [121.453, 18.865],
      [121.406, 18.85],
      [121.319, 18.843],
      [121.294, 18.847],
      [121.28, 18.862],
      [121.28, 18.881],
    ],
  ],
  [
    [
      [121.957, 19.009],
      [121.993, 18.962],
      [121.989, 18.95],
      [121.964, 18.938],
      [121.931, 18.896],
      [121.895, 18.867],
      [121.867, 18.821],
      [121.834, 18.835],
      [121.841, 18.848],
      [121.841, 18.869],
      [121.863, 18.884],
      [121.874, 18.901],
      [121.852, 18.923],
      [121.87, 18.951],
      [121.87, 18.972],
      [121.892, 18.997],
      [121.903, 19.005],
      [121.921, 18.999],
      [121.946, 19.012],
      [121.957, 19.009],
    ],
  ],
  [
    [
      [121.211, 19.176],
      [121.229, 19.159],
      [121.251, 19.081],
      [121.258, 19.046],
      [121.244, 19.019],
      [121.208, 19.049],
      [121.19, 19.087],
      [121.211, 19.176],
    ],
  ],
  [
    [
      [121.525, 19.321],
      [121.539, 19.306],
      [121.546, 19.282],
      [121.517, 19.279],
      [121.499, 19.259],
      [121.471, 19.269],
      [121.427, 19.296],
      [121.399, 19.303],
      [121.381, 19.335],
      [121.348, 19.37],
      [121.381, 19.384],
      [121.395, 19.404],
      [121.471, 19.382],
      [121.517, 19.394],
      [121.525, 19.382],
      [121.525, 19.321],
    ],
  ],
  [
    [
      [121.978, 19.578],
      [121.996, 19.564],
      [121.978, 19.499],
      [121.96, 19.492],
      [121.946, 19.497],
      [121.899, 19.537],
      [121.895, 19.558],
      [121.949, 19.561],
      [121.978, 19.578],
    ],
  ],
  [
    [
      [122.011, 20.488],
      [122.029, 20.481],
      [122.032, 20.464],
      [121.967, 20.414],
      [121.964, 20.407],
      [121.975, 20.38],
      [121.971, 20.368],
      [121.939, 20.348],
      [121.921, 20.355],
      [121.921, 20.394],
      [121.967, 20.461],
      [121.996, 20.485],
      [122.011, 20.488],
    ],
  ],
  [
    [
      [121.877, 20.77],
      [121.852, 20.719],
      [121.831, 20.699],
      [121.802, 20.691],
      [121.787, 20.703],
      [121.791, 20.73],
      [121.805, 20.758],
      [121.838, 20.821],
      [121.856, 20.838],
      [121.867, 20.838],
      [121.881, 20.814],
      [121.877, 20.77],
    ],
  ],
  [
    [
      [119.48, 4.875],
      [119.501, 4.799],
      [119.505, 4.764],
      [119.498, 4.734],
      [119.458, 4.656],
      [119.458, 4.843],
      [119.437, 4.902],
      [119.447, 4.906],
      [119.469, 4.894],
      [119.48, 4.875],
    ],
  ],
  [
    [
      [121.316, 6.007],
      [121.402, 6.0],
      [121.42, 5.987],
      [121.427, 5.97],
      [121.42, 5.948],
      [121.391, 5.939],
      [121.388, 5.911],
      [121.341, 5.904],
      [121.294, 5.858],
      [121.28, 5.858],
      [121.262, 5.872],
      [121.251, 5.897],
      [121.251, 5.916],
      [121.229, 5.943],
      [121.19, 5.941],
      [121.082, 5.889],
      [121.067, 5.894],
      [121.049, 5.916],
      [121.01, 5.924],
      [120.934, 5.885],
      [120.916, 5.894],
      [120.916, 5.911],
      [120.891, 5.921],
      [120.877, 5.943],
      [120.873, 5.961],
      [120.887, 5.998],
      [120.905, 6.015],
      [120.97, 6.051],
      [121.003, 6.057],
      [121.024, 6.088],
      [121.042, 6.096],
      [121.114, 6.095],
      [121.161, 6.074],
      [121.179, 6.064],
      [121.201, 6.014],
      [121.219, 5.998],
      [121.273, 6.025],
      [121.316, 6.007],
    ],
  ],
  [
    [
      [121.093, 10.91],
      [121.096, 10.873],
      [121.082, 10.841],
      [121.085, 10.823],
      [121.035, 10.819],
      [121.017, 10.834],
      [121.024, 10.865],
      [121.085, 10.909],
      [121.093, 10.91],
    ],
  ],
  [
    [
      [120.286, 11.93],
      [120.265, 11.917],
      [120.272, 11.898],
      [120.265, 11.861],
      [120.279, 11.824],
      [120.268, 11.816],
      [120.203, 11.947],
      [120.268, 11.968],
      [120.283, 11.957],
      [120.286, 11.93],
    ],
  ],
  [
    [
      [125.42, 5.426],
      [125.42, 5.369],
      [125.398, 5.372],
      [125.362, 5.367],
      [125.333, 5.387],
      [125.359, 5.423],
      [125.377, 5.431],
      [125.42, 5.426],
    ],
  ],
  [
    [
      [123.843, 9.642],
      [123.868, 9.62],
      [123.843, 9.588],
      [123.785, 9.553],
      [123.764, 9.549],
      [123.749, 9.555],
      [123.728, 9.592],
      [123.749, 9.598],
      [123.782, 9.624],
      [123.843, 9.642],
    ],
  ],
  [
    [
      [121.114, 12.197],
      [121.129, 12.175],
      [121.129, 12.16],
      [121.107, 12.162],
      [121.089, 12.174],
      [121.071, 12.211],
      [121.053, 12.221],
      [121.039, 12.251],
      [121.06, 12.278],
      [121.089, 12.266],
      [121.114, 12.197],
    ],
  ],
  [
    [
      [124.196, 13.173],
      [124.099, 13.192],
      [124.07, 13.204],
      [124.066, 13.21],
      [124.124, 13.234],
      [124.138, 13.234],
      [124.199, 13.214],
      [124.21, 13.195],
      [124.21, 13.178],
      [124.196, 13.173],
    ],
  ],
  [
    [
      [124.088, 13.261],
      [124.066, 13.251],
      [124.045, 13.227],
      [124.027, 13.222],
      [123.94, 13.244],
      [123.922, 13.259],
      [123.911, 13.288],
      [123.962, 13.288],
      [123.987, 13.276],
      [124.016, 13.281],
      [124.034, 13.266],
      [124.048, 13.28],
      [124.084, 13.268],
      [124.088, 13.261],
    ],
  ],
  [
    [
      [123.89, 13.274],
      [123.904, 13.246],
      [123.901, 13.239],
      [123.872, 13.229],
      [123.843, 13.283],
      [123.85, 13.318],
      [123.836, 13.345],
      [123.839, 13.349],
      [123.857, 13.354],
      [123.922, 13.33],
      [123.922, 13.32],
      [123.897, 13.293],
      [123.89, 13.274],
    ],
  ],
  [
    [
      [120.005, 16.268],
      [120.013, 16.241],
      [119.995, 16.229],
      [119.926, 16.295],
      [119.926, 16.314],
      [119.944, 16.329],
      [119.962, 16.334],
      [119.973, 16.351],
      [119.984, 16.349],
      [120.005, 16.312],
      [120.005, 16.268],
    ],
  ],
];
PH.length = 0;
const PHB = L.latLngBounds([
  [4.5, 116.8],
  [21.3, 126.8],
]);
const CITIES = [
    ["Manila", 14.5995, 120.9842, 1],
    ["Quezon City", 14.676, 121.0437, 0],
    ["Baguio", 16.402, 120.596, 0],
    ["Cebu City", 10.3157, 123.8854, 1],
    ["Davao City", 7.1907, 125.4553, 1],
    ["Iloilo", 10.72, 122.56, 0],
    ["Cagayan de Oro", 8.4542, 124.6319, 0],
    ["Zamboanga", 6.9214, 122.079, 0],
    ["Puerto Princesa", 9.7392, 118.7353, 0],
    ["Legazpi", 13.1391, 123.7438, 0],
    ["Tacloban", 11.2543, 125.0],
    0,
  ].filter(Boolean),
  GROUPS = [
    ["LUZON", 16.3, 121.3],
    ["VISAYAS", 11.1, 123.4],
    ["MINDANAO", 7.9, 125.0],
  ];
function phMap(id, c, z, dark) {
  const m = L.map(id, {
    zoomAnimation: false,
    zoomSnap: 0.25,
    maxZoom: 16,
    maxBounds: PHB.pad(0.12),
    maxBoundsViscosity: 1,
    attributionControl: false,
  });
  m.getContainer().style.background = dark ? "#0d2b22" : "#DCE8E2";
  if (dark) m.getContainer().classList.add("pf-dark");
  m.fitBounds(PHB, { padding: [6, 6] });
  m.setMinZoom(m.getZoom());
  if (z > 6) m.setView(c, z);
  L.geoJSON(
    { type: "MultiPolygon", coordinates: PHC },
    {
      interactive: false,
      style: dark
        ? { color: "#9fe0b8", weight: 0.9, opacity: 0.5, fillColor: "#1d4d3b", fillOpacity: 1 }
        : { color: "#245C45", weight: 1, fillColor: "#F1EBDD", fillOpacity: 1 },
    },
  ).addTo(m);
  const gl = L.layerGroup().addTo(m),
    ll = L.layerGroup().addTo(m),
    lo = dark
      ? { color: "#9fe0b8", weight: 0.6, opacity: 0.08, dashArray: "2 5", interactive: false }
      : { color: "#245C45", weight: 0.7, opacity: 0.13, dashArray: "2 5", interactive: false };
  const tx = (t, la, ln, cls) =>
    L.marker([la, ln], {
      interactive: false,
      keyboard: false,
      icon: L.divIcon({
        className: "cl " + cls,
        html: "<span>" + t + "</span>",
        iconSize: [0, 0],
      }),
    }).addTo(ll);
  const draw = () => {
    gl.clearLayers();
    ll.clearLayers();
    const zz = m.getZoom(),
      st = zz <= 6 ? 2 : zz <= 8 ? 1 : zz <= 10 ? 0.25 : zz <= 12 ? 0.1 : 0.02,
      b = m.getBounds();
    for (let i = Math.ceil(b.getWest() / st); i * st <= b.getEast(); i++)
      L.polyline([[b.getSouth(), i * st], [b.getNorth(), i * st]], lo).addTo(gl);
    for (let i = Math.ceil(b.getSouth() / st); i * st <= b.getNorth(); i++)
      L.polyline([[i * st, b.getWest()], [i * st, b.getEast()]], lo).addTo(gl);
    if (zz <= 6) GROUPS.forEach((g) => tx(g[0], g[1], g[2], "cg"));
    CITIES.forEach((k) => {
      if (zz >= 7 || (k[3] && zz >= 5)) tx(k[0], k[1], k[2], "cc");
    });
  };
  m.on("moveend", draw);
  draw();
  L.control
    .attribution({ prefix: false })
    .addAttribution("Boundaries: Natural Earth")
    .addTo(m);
  return m;
}

/* Open the correct section when a page loads */
ready.then(() => {
  const [p, extra] = location.hash.slice(1).split(":");
  if ($("stats")) go("stats");
  else if ($("home")) {
    const target = PAGE_FILE[p] === "community.html" ? p : "home";
    if (target === "acct") {
      AV = extra || "login-org";
      go("acct");
    } else go(target, target === "home" ? extra : undefined);
  }
});

/* Report summary popup for case markers */
function caseSummary(title, rows, ll, photo) {
  $("odlg").innerHTML =
    `<h2>${title}</h2>` +
    (photo ? `<img src="${photo}" alt="Reported animal" style="max-width:100%;max-height:200px;border-radius:12px">` : "") +
    `<table>${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}</table>
    <div class="bar end">
      <button class="btn o" onclick="odlg.close()">Close</button>
      <a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${ll[0]},${ll[1]}">Get Directions</a>
    </div>`;
  $("odlg").showModal();
}

/* Real roads and street names when zoomed in */
/* Real roads when zoomed in, darker outside the PH outline */
function addStreets(m, minZ = 9) {
  m.createPane("streets");
  m.getPane("streets").style.zIndex = 420;
  m.createPane("mask");
  m.getPane("mask").style.zIndex = 430;
  m.getPane("mask").style.pointerEvents = "none";

  const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    pane: "streets",
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors',
  });

  // big rectangle with the Philippines cut out as holes
  const world = [[-10, 90], [-10, 160], [35, 160], [35, 90]];
  const islands = PHC.map((p) => p[0].map(([lng, lat]) => [lat, lng]));
  const mask = L.polygon([world, ...islands], {
    renderer: L.svg({ pane: "mask", padding: 1 }),
    interactive: false,
    color: "#9fe0b8",
    weight: 1.5,
    fillColor: "#0d2b22",
    fillOpacity: 0.7,   // higher = darker outside
  });

  m.setMaxZoom(19);
  m.options.wheelPxPerZoomLevel = 120;
  m.options.wheelDebounceTime = 80;

  const toggle = () => {
    const on = m.getZoom() >= minZ;
    if (on) {
      tiles.addTo(m);
      mask.addTo(m);
    } else {
      m.removeLayer(tiles);
      m.removeLayer(mask);
    }
    m.getContainer().classList.toggle("streets", on);
  };
  m.on("zoomend", toggle);
  toggle();
}
/* Send every "About Us" link to the landing page section */
document.addEventListener("click", (e) => {
  const link = e.target.closest("a, button");
  if (!link || link.id === "navAbout" || link.textContent.trim() !== "About Us") return;
  e.preventDefault();
  e.stopImmediatePropagation();
  location.href = "index.html#about";
}, true);
