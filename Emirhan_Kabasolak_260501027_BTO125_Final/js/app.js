// ===== TEMA DEĞİŞTİRİCİ =====
const themeToggle = document.getElementById("themeToggle");
const rootEl = document.documentElement;
themeToggle.addEventListener("click", () => {
  const isDark = rootEl.getAttribute("data-theme") === "dark";
  rootEl.setAttribute("data-theme", isDark ? "light" : "dark");
  themeToggle.textContent = isDark ? "☾ Tema" : "☀ Tema";
});

// ===== 3D PARÇA LABORATUVARI (Native Canvas) =====
const pCanvas = document.getElementById("partCanvas");
const pCtx = pCanvas.getContext("2d");
const partInfo = document.getElementById("partInfo");
const wireframeToggle = document.getElementById("wireframeToggle");
const explodeToggle = document.getElementById("explodeToggle");

let currentPart = "turbo";
let rotX = 0.4, rotY = 0.6, dragging = false, lastX = 0, lastY = 0;

const partDescriptions = {
  turbo: "<strong>Turboşarj:</strong> Egzoz gazı enerjisiyle kompresör pervanesini çevirerek motora yüksek basınçlı hava gönderir.",
  intercooler: "<strong>Intercooler:</strong> Sıkışan sıcak havayı soğutarak yoğunluğu artırır ve yanma verimliliğini yükseltir.",
  downpipe: "<strong>Downpipe:</strong> Egzoz gazının turbodan çıkış direncini azaltarak spool süresini kısaltır.",
  ecu: "<strong>ECU Modülü:</strong> Yakıt, ateşleme ve turbo basıncını gerçek zamanlı yöneten motor kontrol ünitesidir."
};

function makeBox(w, h, d, offsetY = 0) {
  const hw = w / 2, hh = h / 2, hd = d / 2;
  const v = [
    [-hw, -hh + offsetY, -hd], [hw, -hh + offsetY, -hd], [hw, hh + offsetY, -hd], [-hw, hh + offsetY, -hd],
    [-hw, -hh + offsetY, hd],  [hw, -hh + offsetY, hd],  [hw, hh + offsetY, hd],  [-hw, hh + offsetY, hd]
  ];
  const e = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  return { v, e };
}

function project(p) {
  let [x, y, z] = p;
  const cy = Math.cos(rotY), sy = Math.sin(rotY);
  const cx = Math.cos(rotX), sx = Math.sin(rotX);
  let x1 = x * cy - z * sy;
  let z1 = z * cy + x * sy;
  let y1 = y * cx - z1 * sx;
  let z2 = z1 * cx + y * sx;
  const scale = 320 / (320 + z2 + 120);
  return [pCanvas.width / 2 + x1 * scale, pCanvas.height / 2 + y1 * scale];
}

function draw3D() {
  pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height);
  const exp = explodeToggle.checked ? 36 : 0;
  const wire = wireframeToggle.checked;

  let parts = [];
  if (currentPart === "turbo") {
    parts = [makeBox(120, 90, 90, -exp), makeBox(70, 110, 70, exp)];
  } else if (currentPart === "intercooler") {
    parts = [makeBox(210, 100, 45, 0), makeBox(40, 120, 50, -exp), makeBox(40, 120, 50, exp)];
  } else if (currentPart === "downpipe") {
    parts = [makeBox(55, 160, 55, -exp * 0.5), makeBox(90, 40, 90, exp * 0.8)];
  } else {
    parts = [makeBox(170, 26, 130, -exp), makeBox(150, 14, 110, 0), makeBox(170, 20, 130, exp)];
  }

  parts.forEach((box, idx) => {
    const pts = box.v.map(project);
    pCtx.strokeStyle = idx % 2 === 0 ? "#3b82f6" : "#60a5fa";
    pCtx.lineWidth = wire ? 1.5 : 2.4;
    box.e.forEach(([a, b]) => {
      pCtx.beginPath();
      pCtx.moveTo(pts[a][0], pts[a][1]);
      pCtx.lineTo(pts[b][0], pts[b][1]);
      pCtx.stroke();
    });
    if (!wire) {
      pCtx.fillStyle = "rgba(59,130,246,0.12)";
      pCtx.beginPath();
      pCtx.moveTo(pts[0][0], pts[0][1]);
      pCtx.lineTo(pts[1][0], pts[1][1]);
      pCtx.lineTo(pts[2][0], pts[2][1]);
      pCtx.lineTo(pts[3][0], pts[3][1]);
      pCtx.closePath();
      pCtx.fill();
    }
  });
}

function animate3D() {
  if (!dragging) rotY += 0.008;
  draw3D();
  requestAnimationFrame(animate3D);
}

pCanvas.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
window.addEventListener("pointerup", () => dragging = false);
window.addEventListener("pointermove", e => {
  if (!dragging) return;
  rotY += (e.clientX - lastX) * 0.01;
  rotX += (e.clientY - lastY) * 0.01;
  lastX = e.clientX; lastY = e.clientY;
});

document.querySelectorAll("#partButtons .chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#partButtons .chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentPart = btn.dataset.part;
    partInfo.innerHTML = partDescriptions[currentPart];
  });
});

animate3D();

// ===== ECU DYNO SİMÜLATÖRÜ =====
const dCanvas = document.getElementById("dynoCanvas");
const dCtx = dCanvas.getContext("2d");
const hpVal = document.getElementById("hpVal");
const nmVal = document.getElementById("nmVal");
const accVal = document.getElementById("accVal");
const stageDesc = document.getElementById("stageDesc");

const stages = [
  { hp: 190, nm: 320, acc: "7.4 sn", desc: "Fabrika çıkışı standart yakıt ve turbo basınç haritası. Maksimum dayanıklılık ve günlük konfor.", curve: [0.2, 0.4, 0.65, 0.82, 0.9, 0.85] },
  { hp: 235, nm: 390, acc: "6.5 sn", desc: "Yalnızca yazılım kalibrasyonu ile daha keskin gaz tepkisi ve optimize tork eğrisi.", curve: [0.25, 0.48, 0.78, 0.95, 1.0, 0.92] },
  { hp: 275, nm: 450, acc: "5.7 sn", desc: "Downpipe ve yüksek akışlı filtre destekli yazılım. Üst devirlerde belirgin güç artışı.", curve: [0.28, 0.55, 0.86, 1.05, 1.12, 1.02] },
  { hp: 340, nm: 520, acc: "4.8 sn", desc: "Hybrid/büyük turbo ve intercooler yükseltmesi ile pist odaklı maksimum performans.", curve: [0.3, 0.58, 0.95, 1.2, 1.32, 1.22] }
];

function drawDyno(stageIndex) {
  const s = stages[stageIndex];
  hpVal.textContent = `${s.hp} HP`;
  nmVal.textContent = `${s.nm} Nm`;
  accVal.textContent = s.acc;
  stageDesc.textContent = s.desc;

  dCtx.clearRect(0, 0, dCanvas.width, dCanvas.height);
  dCtx.fillStyle = "#07090d";
  dCtx.fillRect(0, 0, dCanvas.width, dCanvas.height);

  // Grid
  dCtx.strokeStyle = "rgba(255,255,255,0.08)";
  for (let i = 1; i <= 4; i++) {
    const y = (dCanvas.height / 5) * i;
    dCtx.beginPath(); dCtx.moveTo(0, y); dCtx.lineTo(dCanvas.width, y); dCtx.stroke();
  }

  // Curve
  dCtx.strokeStyle = "#3b82f6";
  dCtx.lineWidth = 3;
  dCtx.beginPath();
  s.curve.forEach((v, i) => {
    const x = 40 + (i * (dCanvas.width - 80)) / (s.curve.length - 1);
    const y = dCanvas.height - 30 - v * 155;
    if (i === 0) dCtx.moveTo(x, y); else dCtx.lineTo(x, y);
  });
  dCtx.stroke();
}

document.querySelectorAll("#stageButtons .chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#stageButtons .chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    drawDyno(Number(btn.dataset.stage));
  });
});
drawDyno(0);

// ===== PROJE FİLTRELEME =====
document.querySelectorAll("#projectFilters .chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#projectFilters .chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const filter = btn.dataset.filter;
    document.querySelectorAll(".project-card").forEach(card => {
      card.style.display = (filter === "all" || card.dataset.cat === filter) ? "block" : "none";
    });
  });
});

// ===== MİNİ-TERMİNAL =====
const termInput = document.getElementById("termInput");
const termOutput = document.getElementById("termOutput");

const commands = {
  help: "Komutlar: help, whoami, skills, projects, contact, clear",
  whoami: "Emirhan Kabasolak — OSTİM Teknik Üniversitesi | Bilgisayar Programcılığı",
  skills: "C Sistem Programlama, HTML5, CSS3, Vanilla JS, Canvas API, Git/GitHub",
  projects: "sistem_izle.c | proje2_izleme.c | guvenlik_denetim.c | EK Tuning | Atelier Noir",
  contact: "E-posta: 260501027@ostimteknik.edu.tr | GitHub: github.com/Emirhankabasolak"
};

termInput.addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  const cmd = termInput.value.trim().toLowerCase();
  if (!cmd) return;

  if (cmd === "clear") {
    termOutput.innerHTML = "";
  } else {
    const out = document.createElement("div");
    out.innerHTML = `<span style="color:#3b82f6">$ ${cmd}</span><br>${commands[cmd] || "Bilinmeyen komut. 'help' yazabilirsiniz."}`;
    termOutput.appendChild(out);
    termOutput.scrollTop = termOutput.scrollHeight;
  }
  termInput.value = "";
});
