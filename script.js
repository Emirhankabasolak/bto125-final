
    /* ========================================================================
       1. STATE & THEME MANAGEMENT (IN-MEMORY)
       ======================================================================== */
    const state = {
      theme: 'dark',
      activePart: 'turbo',
      activeStage: 'stock',
      wireframe: false,
      explodeTarget: 0,
      explodeCurrent: 0,
      autoRotate: true,
      cmdHistory: [],
      cmdIndex: -1
    };

    const htmlEl = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const iconMoon = document.getElementById('themeIconMoon');
    const iconSun = document.getElementById('themeIconSun');

    function applyTheme(nextTheme) {
      state.theme = nextTheme;
      htmlEl.setAttribute('data-theme', nextTheme);
      iconMoon.style.display = nextTheme === 'dark' ? 'block' : 'none';
      iconSun.style.display = nextTheme === 'light' ? 'block' : 'none';
      if (typeof drawDyno === 'function') drawDyno();
    }

    themeToggle.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // Mobile Menu
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    mobileMenuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });

    // Toast Notification
    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2600);
    }

    /* ========================================================================
       2. SCROLL REVEAL & PROGRESS BARS
       ======================================================================== */
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          entry.target.querySelectorAll('.progress-fill').forEach(bar => {
            bar.style.width = bar.dataset.level + '%';
          });
        }
      });
    }, { threshold: 0.14 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    /* ========================================================================
       3. HERO BACKGROUND CANVAS (GEOMETRIC PARTICLES & GRID)
       ======================================================================== */
    (function initHeroCanvas() {
      const canvas = document.getElementById('heroCanvas');
      const ctx = canvas.getContext('2d');
      let width = 0, height = 0;
      const particles = [];

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.parentElement.clientWidth;
        height = canvas.parentElement.clientHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resize();
      window.addEventListener('resize', resize);

      for (let i = 0; i < 42; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: Math.random() * 1.8 + 1
        });
      }

      function animateHero() {
        ctx.clearRect(0, 0, width, height);
        const isDark = state.theme === 'dark';
        const dotColor = isDark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(2, 132, 199, 0.35)';
        const lineColor = isDark ? 'rgba(14, 165, 233, ' : 'rgba(2, 132, 199, ';

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;

          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 130) {
              const alpha = (1 - dist / 130) * (isDark ? 0.16 : 0.12);
              ctx.strokeStyle = lineColor + alpha + ')';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }
        requestAnimationFrame(animateHero);
      }
      animateHero();
    })();

    /* ========================================================================
       4. SKILLS DATA & RENDER
       ======================================================================== */
    const skillsData = [
      { name: 'C Programlama', level: 88, tags: ['sistem izleme', 'dosya bütünlüğü', 'erişim denetimi', 'MinGW gcc'] },
      { name: 'HTML5', level: 92, tags: ['semantik yapı', 'formlar', 'erişilebilirlik'] },
      { name: 'CSS3', level: 90, tags: ['Flexbox', 'Grid', 'Responsive', 'CSS Variables', 'Atelier Noir'] },
      { name: 'Vanilla JavaScript', level: 86, tags: ['DOM', 'Canvas 3D', 'terminal', 'veri görselleştirme'] },
      { name: 'Git & GitHub', level: 82, tags: ['sürüm kontrolü', 'GitHub Pages', 'branch yönetimi'] },
      { name: 'Donanım & Optimizasyon', level: 85, tags: ['PC kurulum', 'performans ayarı', 'diagnostik'] }
    ];

    const skillsGrid = document.getElementById('skillsGrid');
    skillsGrid.innerHTML = skillsData.map(s => `
      <div class="skill-card">
        <div class="skill-head">
          <span class="skill-name">${s.name}</span>
          <span class="skill-pct">%${s.level}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" data-level="${s.level}"></div>
        </div>
        <div class="tag-row">
          ${s.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    `).join('');

    /* ========================================================================
       5. NATIVE HTML5 CANVAS 3D ENGINE ("3D STAGE PARÇA İNCELEYİCİ")
       ======================================================================== */
    const partSpecs = {
      turbo: {
        category: 'Aşırı Besleme Sistemi',
        title: 'Turboşarj (CHRA & Salyangoz)',
        desc: 'Egzoz gazı enerjisini kullanarak emme havasını sıkıştıran çift salyangozlu aşırı besleme ünitesi. Merkezi yatak gövdesi (CHRA) ve dönen kompresör pervanesiyle yüksek hacimsel verim sağlar.',
        metrics: [
          { label: 'Malzeme', val: 'Inconel & Alüminyum' },
          { label: 'Maks. Devir', val: '185.000 RPM' },
          { label: 'Hedef Basınç', val: '0.9 – 2.1 Bar' },
          { label: 'Soğutma', val: 'Yağ & Su Destekli' }
        ],
        note: 'Performans Katkısı: Stage 3 uygulamalarında hybrid veya büyük türbin gövdesi ile üst devir hava akışı dramatik biçimde artar.'
      },
      intercooler: {
        category: 'Emme Havası Soğutma',
        title: 'Front-Mount Intercooler',
        desc: 'Turboşarj tarafından sıkıştırılan sıcak havayı radyatör petekleri aracılığıyla soğutarak yoğunluğunu artırır. Döküm yan kazanlar ve açılı borular basınç kaybını minimize eder.',
        metrics: [
          { label: 'Malzeme', val: '6061 Alüminyum' },
          { label: 'Çekirdek Tipi', val: 'Bar & Plate' },
          { label: 'IAT Düşüşü', val: '-18°C / -28°C' },
          { label: 'Kapasite', val: '550+ HP Akış' }
        ],
        note: 'Performans Katkısı: Daha serin ve yoğun hava, vuruntu (knock) riskini düşürerek daha agresif avans haritalarına izin verir.'
      },
      downpipe: {
        category: 'Egzoz Akış Mimarisi',
        title: 'Yüksek Akışlı Downpipe',
        desc: 'Türbin çıkışından başlayan ve egzoz geri basıncını düşüren çok segmentli boru hattı. Turbo flanşı, spor katalitik/rezonatör gövdesi, O2 sensör yuvası ve V-band bağlantısı içerir.',
        metrics: [
          { label: 'Malzeme', val: '304 Paslanmaz Çelik' },
          { label: 'Boru Çapı', val: '76mm (3.0 inç)' },
          { label: 'Bağlantı', val: 'V-Band & 4-Bolt' },
          { label: 'Sensör', val: 'O2 Genişbant Bung' }
        ],
        note: 'Performans Katkısı: Türbin sonrası basıncı azaltarak spool süresini kısaltır ve EGT (egzoz gazı sıcaklığı) kontrolünü iyileştirir.'
      },
      ecu: {
        category: 'Motor Kontrol Ünitesi',
        title: 'ECU (Motor Beyni & PCB)',
        desc: 'Sensör verilerini milisaniyeler içinde işleyip yakıt enjeksiyonu, ateşleme avansı ve turbo basıncını yöneten gömülü bilgisayar. Patlatılmış görünümde iç PCB katmanı ve işlemci çipleri görülür.',
        metrics: [
          { label: 'Gövde', val: 'Kanatçıklı Alüminyum' },
          { label: 'Mimari', val: '32-Bit Çok Çekirdek' },
          { label: 'Bağlantı', val: 'Çift Çok Pinli Soket' },
          { label: 'Koruma', val: 'IP67 Sızdırmaz' }
        ],
        note: 'Performans Katkısı: Stage 1–3 kalibrasyonlarının tamamı bu ünitedeki tork, yakıt ve boost haritalarının yeniden optimize edilmesiyle gerçekleşir.'
      }
    };

    function updateSpecPanel(partKey) {
      const s = partSpecs[partKey];
      document.getElementById('specCategory').textContent = s.category;
      document.getElementById('specTitle').textContent = s.title;
      document.getElementById('specDesc').textContent = s.desc;
      document.getElementById('specMetrics').innerHTML = s.metrics.map(m =>
        `<div class="spec-item"><span>${m.label}</span><strong>${m.val}</strong></div>`
      ).join('');
      document.getElementById('specContribution').textContent = s.note;
    }

    // 3D Math Helpers
    function createBoxFaces(cx, cy, cz, w, h, d, color, offsetVec, spinGroup = false) {
      const hw = w / 2, hh = h / 2, hd = d / 2;
      const v = [
        [cx - hw, cy - hh, cz - hd], [cx + hw, cy - hh, cz - hd],
        [cx + hw, cy + hh, cz - hd], [cx - hw, cy + hh, cz - hd],
        [cx - hw, cy - hh, cz + hd], [cx + hw, cy - hh, cz + hd],
        [cx + hw, cy + hh, cz + hd], [cx - hw, cy + hh, cz + hd]
      ];
      const idx = [
        [0, 1, 2, 3], [5, 4, 7, 6], [4, 0, 3, 7],
        [1, 5, 6, 2], [4, 5, 1, 0], [3, 2, 6, 7]
      ];
      return idx.map(f => ({
        pts: f.map(i => v[i]),
        color,
        offset: offsetVec,
        spinGroup
      }));
    }

    function createCylinderFaces(cx, cy, cz, r, len, segs, axis, color, offsetVec, spinGroup = false) {
      const faces = [];
      const hl = len / 2;
      function pt(a, zOff) {
        const c = Math.cos(a) * r, s = Math.sin(a) * r;
        if (axis === 'x') return [cx + zOff, cy + c, cz + s];
        if (axis === 'y') return [cx + c, cy + zOff, cz + s];
        return [cx + c, cy + s, cz + zOff];
      }
      for (let i = 0; i < segs; i++) {
        const a1 = (i / segs) * Math.PI * 2;
        const a2 = ((i + 1) / segs) * Math.PI * 2;
        faces.push({
          pts: [pt(a1, -hl), pt(a2, -hl), pt(a2, hl), pt(a1, hl)],
          color, offset: offsetVec, spinGroup
        });
        faces.push({
          pts: [axis === 'x' ? [cx + hl, cy, cz] : axis === 'y' ? [cx, cy + hl, cz] : [cx, cy, cz + hl], pt(a1, hl), pt(a2, hl)],
          color, offset: offsetVec, spinGroup
        });
        faces.push({
          pts: [axis === 'x' ? [cx - hl, cy, cz] : axis === 'y' ? [cx, cy - hl, cz] : [cx, cy, cz - hl], pt(a2, -hl), pt(a1, -hl)],
          color, offset: offsetVec, spinGroup
        });
      }
      return faces;
    }

    function createTorusFaces(cx, cy, cz, R, r, segU, segV, color, offsetVec) {
      const faces = [];
      for (let i = 0; i < segU; i++) {
        const u1 = (i / segU) * Math.PI * 2;
        const u2 = ((i + 1) / segU) * Math.PI * 2;
        for (let j = 0; j < segV; j++) {
          const v1 = (j / segV) * Math.PI * 2;
          const v2 = ((j + 1) / segV) * Math.PI * 2;
          const p = (u, v) => [
            cx + (R + r * Math.cos(v)) * Math.cos(u),
            cy + (R + r * Math.cos(v)) * Math.sin(u),
            cz + r * Math.sin(v)
          ];
          faces.push({
            pts: [p(u1, v1), p(u2, v1), p(u2, v2), p(u1, v2)],
            color, offset: offsetVec, spinGroup: false
          });
        }
      }
      return faces;
    }

    function buildModel(partKey) {
      let faces = [];
      if (partKey === 'turbo') {
        // Compressor Housing (Blue-Silver Torus)
        faces = faces.concat(createTorusFaces(0, 0, -48, 52, 20, 16, 10, [186, 210, 232], [0, 0, -55]));
        // Turbine Housing (Dark Cast Bronze/Slate Torus)
        faces = faces.concat(createTorusFaces(0, 0, 50, 48, 18, 16, 10, [100, 116, 139], [0, 0, 55]));
        // Central CHRA / Shaft
        faces = faces.concat(createCylinderFaces(0, 0, 0, 24, 68, 12, 'z', [56, 189, 248], [0, 0, 0]));
        // Spinning Impeller Blades
        for (let i = 0; i < 8; i++) {
          const ang = (i / 8) * Math.PI * 2;
          faces = faces.concat(createBoxFaces(Math.cos(ang) * 20, Math.sin(ang) * 20, -48, 22, 4, 16, [14, 165, 233], [0, 0, -82], true));
        }
        // Inlet / Outlet Flanges
        faces = faces.concat(createBoxFaces(0, -68, -48, 42, 16, 42, [148, 163, 184], [0, -42, -55]));
        faces = faces.concat(createBoxFaces(58, 0, 50, 18, 44, 44, [71, 85, 105], [45, 0, 55]));
      } else if (partKey === 'intercooler') {
        // Core Block
        faces = faces.concat(createBoxFaces(0, 0, 0, 150, 74, 34, [148, 163, 184], [0, 0, 0]));
        // Fin ribs
        for (let y = -28; y <= 28; y += 14) {
          faces = faces.concat(createBoxFaces(0, y, 0, 148, 4, 38, [56, 189, 248], [0, 0, 12]));
        }
        // Left & Right Cast End Tanks
        faces = faces.concat(createBoxFaces(-92, 0, 0, 34, 76, 36, [203, 213, 225], [-46, 0, 0]));
        faces = faces.concat(createBoxFaces(92, 0, 0, 34, 76, 36, [203, 213, 225], [46, 0, 0]));
        // Angled Inlet / Outlet Pipes
        faces = faces.concat(createCylinderFaces(-124, 12, 0, 14, 36, 10, 'x', [14, 165, 233], [-76, 0, 0]));
        faces = faces.concat(createCylinderFaces(124, -12, 0, 14, 36, 10, 'x', [14, 165, 233], [76, 0, 0]));
        // Mounting Brackets
        faces = faces.concat(createBoxFaces(-55, -46, 0, 18, 18, 12, [71, 85, 105], [0, -34, 0]));
        faces = faces.concat(createBoxFaces(55, -46, 0, 18, 18, 12, [71, 85, 105], [0, -34, 0]));
      } else if (partKey === 'downpipe') {
        // Turbo Flange
        faces = faces.concat(createBoxFaces(-70, 56, 0, 14, 48, 48, [148, 163, 184], [-40, 28, 0]));
        // Curved Multi-Segment Tube
        faces = faces.concat(createCylinderFaces(-46, 48, 0, 16, 38, 12, 'x', [203, 213, 225], [-20, 20, 0]));
        faces = faces.concat(createCylinderFaces(-20, 26, 0, 16, 42, 12, 'y', [186, 200, 218], [0, 8, 0]));
        // Catalytic / Resonator Section
        faces = faces.concat(createCylinderFaces(14, -10, 0, 27, 68, 14, 'x', [56, 189, 248], [16, -12, 0]));
        // O2 Sensor Bung
        faces = faces.concat(createCylinderFaces(-4, 16, 18, 5, 22, 8, 'z', [245, 158, 11], [0, 20, 32]));
        // Tail Pipe & Rear V-Band Flange
        faces = faces.concat(createCylinderFaces(66, -10, 0, 15, 48, 12, 'x', [148, 163, 184], [48, -12, 0]));
        faces = faces.concat(createCylinderFaces(92, -10, 0, 23, 8, 14, 'x', [14, 165, 233], [78, -12, 0]));
      } else if (partKey === 'ecu') {
        // Top Finned Aluminum Lid
        faces = faces.concat(createBoxFaces(0, -24, 0, 128, 12, 92, [148, 163, 184], [0, -52, 0]));
        for (let x = -48; x <= 48; x += 24) {
          faces = faces.concat(createBoxFaces(x, -34, 0, 8, 10, 84, [203, 213, 225], [0, -58, 0]));
        }
        // PCB Board Layer Inside
        faces = faces.concat(createBoxFaces(0, 0, 0, 116, 6, 80, [16, 185, 129], [0, 0, 0]));
        // Microchip Processors & Capacitors
        faces = faces.concat(createBoxFaces(-18, -7, -6, 30, 8, 30, [30, 41, 59], [0, -16, 0]));
        faces = faces.concat(createBoxFaces(28, -6, 12, 18, 7, 18, [56, 189, 248], [0, -18, 0]));
        faces = faces.concat(createCylinderFaces(26, -9, -18, 7, 14, 8, 'y', [14, 165, 233], [0, -20, 0]));
        // Bottom Aluminum Enclosure
        faces = faces.concat(createBoxFaces(0, 22, 0, 128, 16, 92, [71, 85, 105], [0, 50, 0]));
        // Dual Multi-Pin Connector Headers
        faces = faces.concat(createBoxFaces(-30, 6, 52, 42, 22, 20, [30, 41, 59], [-12, 0, 40]));
        faces = faces.concat(createBoxFaces(30, 6, 52, 42, 22, 20, [30, 41, 59], [12, 0, 40]));
      }
      return faces;
    }

    const labCanvas = document.getElementById('lab3dCanvas');
    const labCtx = labCanvas.getContext('2d');
    const labWrap = document.getElementById('labCanvasWrap');
    let rotX = -0.45, rotY = 0.65, zoom = 1.05;
    let isDragging = false, lastX = 0, lastY = 0, velX = 0, velY = 0;
    let currentFaces = buildModel('turbo');
    let impellerAngle = 0;

    function resizeLab() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = labWrap.clientWidth;
      const h = labWrap.clientHeight;
      labCanvas.width = w * dpr;
      labCanvas.height = h * dpr;
      labCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeLab();
    window.addEventListener('resize', resizeLab);

    // Drag & Touch
    function onPointerDown(x, y) { isDragging = true; lastX = x; lastY = y; }
    function onPointerMove(x, y) {
      if (!isDragging) return;
      const dx = x - lastX, dy = y - lastY;
      velY = dx * 0.008;
      velX = dy * 0.008;
      rotY += velY;
      rotX += velX;
      lastX = x; lastY = y;
    }
    function onPointerUp() { isDragging = false; }

    labWrap.addEventListener('mousedown', e => onPointerDown(e.clientX, e.clientY));
    window.addEventListener('mousemove', e => onPointerMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onPointerUp);
    labWrap.addEventListener('touchstart', e => {
      if (e.touches[0]) onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    labWrap.addEventListener('touchmove', e => {
      if (e.touches[0]) onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    labWrap.addEventListener('touchend', onPointerUp);
    labWrap.addEventListener('wheel', e => {
      e.preventDefault();
      zoom = Math.max(0.65, Math.min(1.8, zoom - e.deltaY * 0.001));
    }, { passive: false });

    function rotatePt(p, ax, ay) {
      // Y-axis
      let x = p[0] * Math.cos(ay) + p[2] * Math.sin(ay);
      let z = -p[0] * Math.sin(ay) + p[2] * Math.cos(ay);
      let y = p[1];
      // X-axis
      let y2 = y * Math.cos(ax) - z * Math.sin(ax);
      let z2 = y * Math.sin(ax) + z * Math.cos(ax);
      return [x, y2, z2];
    }

    function render3D() {
      const w = labWrap.clientWidth;
      const h = labWrap.clientHeight;
      labCtx.clearRect(0, 0, w, h);

      if (!isDragging) {
        if (state.autoRotate) rotY += 0.006;
        rotX += velX; rotY += velY;
        velX *= 0.92; velY *= 0.92;
      }

      // Smooth Explode Damping
      state.explodeCurrent += (state.explodeTarget - state.explodeCurrent) * 0.1;
      impellerAngle += 0.05;

      const lightDir = [0.45, -0.65, -0.7];
      const lLen = Math.hypot(...lightDir);
      const lx = lightDir[0] / lLen, ly = lightDir[1] / lLen, lz = lightDir[2] / lLen;
      const fov = 460 * zoom;
      const camZ = 340;
      const exp = state.explodeCurrent / 100;

      const projected = currentFaces.map(f => {
        const transformed = f.pts.map(pt => {
          let px = pt[0], py = pt[1], pz = pt[2];
          if (f.spinGroup) {
            const c = Math.cos(impellerAngle), s = Math.sin(impellerAngle);
            const rx = px * c - py * s;
            const ry = px * s + py * c;
            px = rx; py = ry;
          }
          px += f.offset[0] * exp;
          py += f.offset[1] * exp;
          pz += f.offset[2] * exp;
          return rotatePt([px, py, pz], rotX, rotY);
        });

        const avgZ = transformed.reduce((sum, p) => sum + p[2], 0) / transformed.length;
        // Normal for shading
        const a = transformed[0], b = transformed[1], c = transformed[2];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen; ny /= nLen; nz /= nLen;
        const diff = Math.max(0.22, Math.abs(nx * lx + ny * ly + nz * lz));

        const pts2d = transformed.map(p => {
          const scale = fov / (fov + p[2] + camZ);
          return [w / 2 + p[0] * scale, h / 2 + p[1] * scale];
        });

        return { pts2d, avgZ, color: f.color, diff };
      });

      projected.sort((a, b) => b.avgZ - a.avgZ);

      const isWire = state.wireframe;
      for (const face of projected) {
        labCtx.beginPath();
        labCtx.moveTo(face.pts2d[0][0], face.pts2d[0][1]);
        for (let i = 1; i < face.pts2d.length; i++) {
          labCtx.lineTo(face.pts2d[i][0], face.pts2d[i][1]);
        }
        labCtx.closePath();

        const [r, g, b] = face.color;
        if (isWire) {
          labCtx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
          labCtx.lineWidth = 1;
          labCtx.stroke();
        } else {
          const shade = face.diff;
          labCtx.fillStyle = `rgb(${Math.round(r * shade)}, ${Math.round(g * shade)}, ${Math.round(b * shade)})`;
          labCtx.fill();
          labCtx.strokeStyle = 'rgba(255,255,255,0.08)';
          labCtx.lineWidth = 0.6;
          labCtx.stroke();
        }
      }

      document.getElementById('labHudStats').textContent = `Face: ${currentFaces.length} | Zoom: ${zoom.toFixed(2)}x`;
      requestAnimationFrame(render3D);
    }

    updateSpecPanel('turbo');
    render3D();

    // Lab Controls
    document.querySelectorAll('#labTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#labTabs .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activePart = btn.dataset.part;
        currentFaces = buildModel(state.activePart);
        updateSpecPanel(state.activePart);
      });
    });

    document.getElementById('toggleWireframe').addEventListener('change', e => state.wireframe = e.target.checked);
    document.getElementById('toggleAutoRotate').addEventListener('change', e => state.autoRotate = e.target.checked);
    const explodeCheck = document.getElementById('toggleExplode');
    const explodeSlider = document.getElementById('explodeSlider');

    explodeCheck.addEventListener('change', e => {
      state.explodeTarget = e.target.checked ? 100 : 0;
      explodeSlider.value = state.explodeTarget;
    });
    explodeSlider.addEventListener('input', e => {
      state.explodeTarget = Number(e.target.value);
      explodeCheck.checked = state.explodeTarget > 0;
    });
    document.getElementById('btnReset3D').addEventListener('click', () => {
      rotX = -0.45; rotY = 0.65; zoom = 1.05;
      state.explodeTarget = 0; explodeSlider.value = 0; explodeCheck.checked = false;
      state.wireframe = false; document.getElementById('toggleWireframe').checked = false;
    });

    /* ========================================================================
       6. ECU PERFORMANS SİMÜLATÖRÜ (INTERACTIVE DYNO CANVAS)
       ======================================================================== */
    const rpms = [1500, 2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 6500, 7000];
    const ecuStages = {
      stock: {
        badge: 'STOCK',
        hp: [48, 72, 102, 130, 152, 170, 185, 194, 200, 196, 186, 172],
        nm: [228, 258, 308, 320, 315, 302, 286, 268, 252, 232, 204, 176],
        maxHp: '200 HP', hpRpm: '@ 5500 RPM',
        maxNm: '320 Nm', nmRpm: '@ 3000 RPM',
        gain: '+0%', boost: '0.9 Bar',
        hardware: 'Tamamen fabrika çıkışı donanım (Orijinal egzoz, intercooler ve IHI turbo).',
        tradeoffs: 'Standart 95 oktan yakıt ile uyumlu, maksimum günlük sürüş konforu ve minimum termal yük.'
      },
      stage1: {
        badge: 'STAGE 1',
        hp: [56, 86, 124, 158, 188, 212, 232, 246, 254, 248, 234, 214],
        nm: [262, 310, 378, 395, 386, 368, 346, 326, 306, 278, 244, 212],
        maxHp: '254 HP', hpRpm: '@ 5500 RPM',
        maxNm: '395 Nm', nmRpm: '@ 3000 RPM',
        gain: '+27%', boost: '1.3 Bar',
        hardware: 'Ekstra donanım gerekmez. Saf ECU yazılım kalibrasyonu (ateşleme, yakıt ve boost haritası).',
        tradeoffs: '98 oktan yakıt önerilir; yüksek ortam sıcaklığında emme havası (IAT) biraz yükselebilir. Günlük sürüşe tam uyumlu.'
      },
      stage2: {
        badge: 'STAGE 2',
        hp: [60, 94, 138, 178, 212, 242, 266, 282, 290, 285, 270, 248],
        nm: [280, 336, 412, 435, 428, 410, 390, 368, 344, 316, 282, 246],
        maxHp: '290 HP', hpRpm: '@ 5500 RPM',
        maxNm: '435 Nm', nmRpm: '@ 3000 RPM',
        gain: '+45%', boost: '1.6 Bar',
        hardware: 'Yüksek akışlı 76mm Downpipe, Front-Mount Intercooler, soğuk hava girişi (Cold Air Intake).',
        tradeoffs: '98 oktan zorunludur. Daha sportif egzoz sesi ve 7.500 km civarında sıklaştırılmış yağ bakım periyodu önerilir.'
      },
      stage3: {
        badge: 'STAGE 3',
        hp: [62, 98, 148, 198, 244, 286, 322, 352, 372, 378, 368, 348],
        nm: [290, 350, 425, 468, 492, 505, 496, 478, 456, 426, 390, 352],
        maxHp: '378 HP', hpRpm: '@ 6000 RPM',
        maxNm: '505 Nm', nmRpm: '@ 4000 RPM',
        gain: '+89%', boost: '2.0 Bar',
        hardware: 'Hybrid / Büyük Turboşarj, Downpipe, Büyük Intercooler, Yüksek Basınç Yakıt Pompası (HPFP), Güçlendirilmiş Debriyaj.',
        tradeoffs: 'Yüksek termal yük ve artan yakıt tüketimi. Üst devir odaklı karakter; profesyonel soğutma ve bakım disiplini gerektirir.'
      }
    };

    const dynoCanvas = document.getElementById('dynoCanvas');
    const dynoCtx = dynoCanvas.getContext('2d');
    let hoverIdx = -1;

    function resizeDyno() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const wrap = dynoCanvas.parentElement;
      dynoCanvas.width = wrap.clientWidth * dpr;
      dynoCanvas.height = wrap.clientHeight * dpr;
      dynoCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawDyno();
    }

    function drawDyno() {
      const w = dynoCanvas.parentElement.clientWidth;
      const h = dynoCanvas.parentElement.clientHeight;
      if (!w || !h) return;
      dynoCtx.clearRect(0, 0, w, h);

      const isDark = state.theme === 'dark';
      const pad = { top: 28, right: 24, bottom: 40, left: 48 };
      const cw = w - pad.left - pad.right;
      const ch = h - pad.top - pad.bottom;
      const maxVal = 550;

      const xPos = i => pad.left + (i / (rpms.length - 1)) * cw;
      const yPos = v => pad.top + ch - (v / maxVal) * ch;

      // Grid
      dynoCtx.strokeStyle = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(15,23,42,0.08)';
      dynoCtx.lineWidth = 1;
      dynoCtx.font = '11px ui-monospace, monospace';
      dynoCtx.fillStyle = isDark ? '#94a3b8' : '#475569';

      for (let v = 0; v <= maxVal; v += 100) {
        const y = yPos(v);
        dynoCtx.beginPath();
        dynoCtx.moveTo(pad.left, y);
        dynoCtx.lineTo(w - pad.right, y);
        dynoCtx.stroke();
        dynoCtx.fillText(v, 10, y + 4);
      }

      rpms.forEach((rpm, i) => {
        if (i % 2 === 0 || w > 520) {
          const x = xPos(i);
          dynoCtx.fillText(rpm, x - 14, h - 14);
        }
      });

      function plotCurve(data, color, dashed = false) {
        dynoCtx.save();
        dynoCtx.strokeStyle = color;
        dynoCtx.lineWidth = dashed ? 1.8 : 3;
        if (dashed) dynoCtx.setLineDash([6, 5]);
        dynoCtx.beginPath();
        data.forEach((val, i) => {
          const x = xPos(i), y = yPos(val);
          if (i === 0) dynoCtx.moveTo(x, y);
          else dynoCtx.lineTo(x, y);
        });
        dynoCtx.stroke();
        dynoCtx.restore();
      }

      const stage = ecuStages[state.activeStage];
      if (state.activeStage !== 'stock') {
        plotCurve(ecuStages.stock.hp, '#64748b', true);
        plotCurve(ecuStages.stock.nm, '#475569', true);
      }
      plotCurve(stage.nm, '#a78bfa', false);
      plotCurve(stage.hp, '#38bdf8', false);

      // Hover Crosshair Tooltip
      if (hoverIdx >= 0 && hoverIdx < rpms.length) {
        const hx = xPos(hoverIdx);
        const hyHp = yPos(stage.hp[hoverIdx]);
        const hyNm = yPos(stage.nm[hoverIdx]);

        dynoCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
        dynoCtx.lineWidth = 1;
        dynoCtx.beginPath();
        dynoCtx.moveTo(hx, pad.top);
        dynoCtx.lineTo(hx, h - pad.bottom);
        dynoCtx.stroke();

        // Dots
        dynoCtx.fillStyle = '#38bdf8';
        dynoCtx.beginPath(); dynoCtx.arc(hx, hyHp, 5, 0, Math.PI * 2); dynoCtx.fill();
        dynoCtx.fillStyle = '#a78bfa';
        dynoCtx.beginPath(); dynoCtx.arc(hx, hyNm, 5, 0, Math.PI * 2); dynoCtx.fill();

        const boxW = 132, boxH = 62;
        const bx = hx + boxW + 14 > w ? hx - boxW - 10 : hx + 10;
        const by = pad.top + 8;
        dynoCtx.fillStyle = isDark ? 'rgba(10,12,16,0.92)' : 'rgba(255,255,255,0.95)';
        dynoCtx.strokeStyle = isDark ? 'rgba(56,189,248,0.4)' : 'rgba(2,132,199,0.4)';
        dynoCtx.fillRect(bx, by, boxW, boxH);
        dynoCtx.strokeRect(bx, by, boxW, boxH);

        dynoCtx.fillStyle = isDark ? '#f1f5f9' : '#0f172a';
        dynoCtx.fillText(`${rpms[hoverIdx]} RPM`, bx + 10, by + 18);
        dynoCtx.fillStyle = '#38bdf8';
        dynoCtx.fillText(`Güç:  ${stage.hp[hoverIdx]} HP`, bx + 10, by + 35);
        dynoCtx.fillStyle = '#a78bfa';
        dynoCtx.fillText(`Tork: ${stage.nm[hoverIdx]} Nm`, bx + 10, by + 52);
      }
    }

    function selectEcuStage(key) {
      state.activeStage = key;
      const s = ecuStages[key];
      document.getElementById('dynoBadge').textContent = s.badge;
      document.getElementById('telHp').textContent = s.maxHp;
      document.getElementById('telHpRpm').textContent = s.hpRpm;
      document.getElementById('telNm').textContent = s.maxNm;
      document.getElementById('telNmRpm').textContent = s.nmRpm;
      document.getElementById('telGain').textContent = s.gain;
      document.getElementById('telBoost').textContent = s.boost;
      document.getElementById('ecuHardware').textContent = s.hardware;
      document.getElementById('ecuTradeoffs').textContent = s.tradeoffs;
      drawDyno();
    }

    document.querySelectorAll('#ecuTabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#ecuTabs .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectEcuStage(btn.dataset.stage);
      });
    });

    dynoCanvas.addEventListener('mousemove', e => {
      const rect = dynoCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const cw = rect.width - 72;
      const ratio = (x - 48) / cw;
      hoverIdx = Math.max(0, Math.min(rpms.length - 1, Math.round(ratio * (rpms.length - 1))));
      drawDyno();
    });
    dynoCanvas.addEventListener('mouseleave', () => { hoverIdx = -1; drawDyno(); });

    window.addEventListener('resize', resizeDyno);
    selectEcuStage('stock');
    resizeDyno();

    /* ========================================================================
       7. PROJELER (GALLERY + FILTER + MODAL)
       ======================================================================== */
    const projectsData = [
      {
        title: 'sistem_izle.c', mono: true, category: 'C Sistem',
        desc: 'Sistem sağlığı ve kaynak kullanımı izleme aracı (CPU/bellek ve durum raporlama).',
        role: 'Geliştirici (Bireysel)', stack: 'C / MinGW gcc',
        features: ['Anlık CPU ve bellek kullanım eşik kontrolü', 'Hata ve uyarı durumlarının log dosyasına yazılması', 'Düşük bellek ayak izli konsol raporlama arayüzü']
      },
      {
        title: 'proje2_izleme.c', mono: true, category: 'C Sistem',
        desc: 'Dosya sistemi bütünlüğü izleme ve otomatik yedekleme aracı.',
        role: 'Geliştirici (Bireysel)', stack: 'C / Dosya I/O',
        features: ['Kritik dosya değişikliklerinin periyodik kontrolü', 'Otomatik yedekleme kopyası oluşturma mekanizması', 'Sürüm ve bütünlük doğrulama çıktıları']
      },
      {
        title: 'guvenlik_denetim.c', mono: true, category: 'C Sistem',
        desc: 'Erişim kontrolleri yönetimi ve güvenlik denetim raporlama aracı.',
        role: 'Geliştirici (Bireysel)', stack: 'C / Sistem Güvenliği',
        features: ['Kullanıcı yetki ve erişim matrisi doğrulaması', 'Şüpheli deneme kayıtlarının özetlenmesi', 'Yapılandırılmış güvenlik denetim raporu üretimi']
      },
      {
        title: 'kantin.c', mono: true, category: 'C Sistem',
        desc: 'Kantin yönetim ve işlem takip uygulaması.',
        role: 'Geliştirici (Bireysel)', stack: 'C / Yapılandırılmış Programlama',
        features: ['Ürün stok ve fiyat listesi yönetimi', 'Hızlı sipariş ve bakiye hesaplama akışı', 'Gün sonu satış özeti raporlama']
      },
      {
        title: 'odev2.c', mono: true, category: 'C Sistem',
        desc: 'Modüler çoklu birim dönüştürücü.',
        role: 'Geliştirici (Bireysel)', stack: 'C / Fonksiyonel Mimari',
        features: ['Uzunluk, ağırlık ve sıcaklık birim dönüşümleri', 'Hatalı kullanıcı girdilerine karşı doğrulama', 'Genişletilebilir fonksiyon tabanlı menü']
      },
      {
        title: 'OSTİM Dijital Oyun Zirvesi 2026', mono: false, category: 'Web',
        desc: 'BTO 125 vize projesi; bordo temalı, semantik HTML5/CSS3 responsive etkinlik kayıt sayfası ve POST form yapısı.',
        role: 'Tasarım & Ön Yüz Geliştirme', stack: 'HTML5 / CSS3',
        features: ['Tamamen responsive etkinlik programı ve konuşmacı kartları', 'Semantik HTML5 form etiketleri ve POST doğrulaması', 'Bordo ağırlıklı kurumsal etkinlik görsel kimliği']
      },
      {
        title: 'EK Tuning', mono: false, category: 'Otomotiv',
        desc: 'dr.ecu vaka analizine dayalı otomotiv tuning ve ECU performans simülasyon girişimcilik projesi.',
        role: 'Kurucu Konsept & Simülasyon', stack: 'HTML5 Canvas / Vanilla JS',
        features: ['Stage 0–3 dinamik dyno performans karşılaştırma motoru', '3D parça inceleme ve teknik ödünleşim analiz paneli', 'İş modeli ve müşteri odaklı vaka analizi kurgusu']
      }
    ];

    const projectsGrid = document.getElementById('projectsGrid');
    function renderProjects(filter = 'all') {
      const list = filter === 'all' ? projectsData : projectsData.filter(p => p.category === filter);
      projectsGrid.innerHTML = list.map((p, idx) => `
        <article class="project-card" data-idx="${projectsData.indexOf(p)}">
          <div>
            <div class="project-cat">${p.category}</div>
            <h3 class="project-title ${p.mono ? 'mono' : ''}">${p.title}</h3>
            <p class="project-desc">${p.desc}</p>
          </div>
          <div class="project-footer">
            <span class="tag">${p.stack}</span>
            <span>İncele &rarr;</span>
          </div>
        </article>
      `).join('');

      projectsGrid.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', () => openProjectModal(projectsData[Number(card.dataset.idx)]));
      });
    }

    document.querySelectorAll('#projectFilters .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#projectFilters .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderProjects(btn.dataset.filter);
      });
    });

    const modal = document.getElementById('projectModal');
    function openProjectModal(p) {
      document.getElementById('modalCategory').textContent = p.category;
      document.getElementById('modalTitle').textContent = p.title;
      document.getElementById('modalDesc').textContent = p.desc;
      document.getElementById('modalRole').textContent = p.role;
      document.getElementById('modalStack').textContent = p.stack;
      document.getElementById('modalFeatures').innerHTML = p.features.map(f => `<li>${f}</li>`).join('');
      modal.classList.add('open');
    }
    function closeModal() { modal.classList.remove('open'); }
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    renderProjects('all');

    /* ========================================================================
       8. İNTERAKTİF MİNİ-TERMİNAL
       ======================================================================== */
    const termOutput = document.getElementById('terminalOutput');
    const termInput = document.getElementById('termInput');

    function printTerm(text, isPrompt = false) {
      const div = document.createElement('div');
      div.className = 'term-line ' + (isPrompt ? 'term-prompt' : 'term-output');
      div.textContent = text;
      termOutput.appendChild(div);
      termOutput.scrollTop = termOutput.scrollHeight;
    }

    printTerm('Atelier Noir Terminal v1.0 — Emirhan Kabasolak (260501027)');
    printTerm('Kullanılabilir komutları görmek için `help` yazın.');

    const commands = {
      help: () => 'Komutlar:\n  help      - Komut listesini gösterir\n  whoami    - Emirhan Kabasolak hakkında özet\n  projects  - Geliştirilen projeleri listeler\n  skills    - Teknik beceri yığınını gösterir\n  contact   - E-posta, GitHub ve üniversite bilgisi\n  theme     - Karanlık / Aydınlık tema değiştirir\n  lab       - 3D Laboratuvar bölümüne kaydırır\n  ecu       - ECU Simülatörü bölümüne kaydırır\n  clear     - Terminal ekranını temizler',
      whoami: () => 'Emirhan Kabasolak — OSTİM Teknik Üniversitesi, Bilgisayar Programcılığı (2026-2027).\nOdak: C Sistem Programlama, Sıfır Bağımlılıklı Web Mimarisi & Otomotiv Performans Mühendisliği.',
      projects: () => 'Projeler:\n  1. sistem_izle.c (C Sistem)\n  2. proje2_izleme.c (C Sistem)\n  3. guvenlik_denetim.c (C Sistem)\n  4. kantin.c (C Sistem)\n  5. odev2.c (C Sistem)\n  6. OSTİM Dijital Oyun Zirvesi 2026 (Web)\n  7. EK Tuning (Otomotiv)',
      skills: () => 'Yetenekler:\n  • C Programlama (88%)  • HTML5 (92%)  • CSS3 (90%)\n  • Vanilla JS (86%)     • Git & GitHub (82%)  • Donanım & Optimizasyon (85%)',
      contact: () => 'E-posta : 260501027@ostimteknik.edu.tr\nGitHub  : github.com/Emirhankabasolak\nKurum   : OSTİM Teknik Üniversitesi, Bilişim Teknolojileri MYO, Ankara',
      theme: () => {
        const next = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        return `Tema değiştirildi -> ${next === 'dark' ? 'Atelier Noir (Karanlık)' : 'Mimari Aydınlık'}`;
      },
      lab: () => {
        document.getElementById('laboratuvar').scrollIntoView({ behavior: 'smooth' });
        return '3D Laboratuvar bölümüne yönlendiriliyorsunuz...';
      },
      ecu: () => {
        document.getElementById('ecu-sim').scrollIntoView({ behavior: 'smooth' });
        return 'ECU Performans Simülatörüne yönlendiriliyorsunuz...';
      },
      clear: () => {
        termOutput.innerHTML = '';
        return null;
      }
    };

    function runCommand(raw) {
      const cmd = raw.trim().toLowerCase();
      if (!cmd) return;
      state.cmdHistory.unshift(cmd);
      state.cmdIndex = -1;
      printTerm(`emirhan@atelier-noir:~$ ${raw}`, true);
      if (commands[cmd]) {
        const out = commands[cmd]();
        if (out !== null) printTerm(out);
      } else {
        printTerm(`Komut bulunamadı: "${cmd}". Mevcut komutlar için 'help' yazın.`);
      }
    }

    document.getElementById('terminalForm').addEventListener('submit', e => {
      e.preventDefault();
      runCommand(termInput.value);
      termInput.value = '';
    });

    termInput.addEventListener('keydown', e => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (state.cmdIndex < state.cmdHistory.length - 1) {
          state.cmdIndex++;
          termInput.value = state.cmdHistory[state.cmdIndex];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (state.cmdIndex > 0) {
          state.cmdIndex--;
          termInput.value = state.cmdHistory[state.cmdIndex];
        } else {
          state.cmdIndex = -1;
          termInput.value = '';
        }
      }
    });

    document.querySelectorAll('#quickCmds .chip-btn').forEach(btn => {
      btn.addEventListener('click', () => runCommand(btn.dataset.cmd));
    });

    /* ========================================================================
       9. İLETİŞİM: E-POSTA KOPYALAMA & DEMO FORM
       ======================================================================== */
    document.getElementById('copyEmailBtn').addEventListener('click', () => {
      const text = document.getElementById('emailText').textContent;
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast('E-posta panoya kopyalandı!');
      } catch (err) {
        showToast('Kopyalama desteklenmedi.');
      }
      document.body.removeChild(ta);
    });

    document.getElementById('contactForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = document.getElementById('cName').value.trim();
      const email = document.getElementById('cEmail').value.trim();
      const msg = document.getElementById('cMsg').value.trim();
      const fb = document.getElementById('formFeedback');

      if (!name || !email.includes('@') || msg.length < 5) {
        fb.className = 'form-feedback error';
        fb.textContent = 'Lütfen geçerli bir ad, e-posta adresi ve en az 5 karakterlik bir mesaj girin.';
        return;
      }

      fb.className = 'form-feedback success';
      fb.textContent = `Teşekkürler ${name}! Mesajınız istemci tarafında simüle edildi (Bu statik bir önizleme / GitHub Pages demosudur).`;
      e.target.reset();
    });
  