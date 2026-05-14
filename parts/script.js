// 1. Cursor Engine
const cursorDot = document.getElementById('cursor-dot');
const cursorTrail = document.getElementById('cursor-trail');
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let trailX = mouseX;
let trailY = mouseY;

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
  if (e.target.tagName === 'A' || e.target.classList.contains('tilt-card') || e.target.closest('.formula-card')) {
    document.body.classList.add('cursor-hover');
  } else {
    document.body.classList.remove('cursor-hover');
  }
});

function updateCursor() {
  trailX += (mouseX - trailX) * 0.15;
  trailY += (mouseY - trailY) * 0.15;
  cursorTrail.style.left = trailX + 'px';
  cursorTrail.style.top = trailY + 'px';
  requestAnimationFrame(updateCursor);
}
updateCursor();

// 2. 3D Tilt Effect
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const rotX = -dy * 8;
    const rotY = dx * 8;
    anime({ targets: card, rotateX: rotX, rotateY: rotY, duration: 150, easing: 'easeOutQuad' });
  });
  card.addEventListener('mouseleave', () => {
    anime({ targets: card, rotateX: 0, rotateY: 0, duration: 400, easing: 'easeOutExpo' });
  });
});

// 3. Three.js Hero Scene
const canvas = document.getElementById('three-canvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 8;

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
canvas.appendChild(renderer.domElement);

const nodes = [];
const geometry = new THREE.SphereGeometry(1, 16, 16);
const colors = [0xffffff, 0xe8572a, 0x2563eb];
const materialWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
const materialAda = new THREE.MeshBasicMaterial({ color: 0xe8572a });
const materialGbm = new THREE.MeshBasicMaterial({ color: 0x2563eb });

const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 });

for (let i = 0; i < 80; i++) {
  const c = colors[Math.floor(Math.random() * colors.length)];
  const mat = c === 0xffffff ? materialWhite : (c === 0xe8572a ? materialAda : materialGbm);
  const mesh = new THREE.Mesh(geometry, mat);
  const radius = 0.04 + Math.random() * 0.08;
  mesh.scale.set(radius, radius, radius);
  
  const r = Math.random() * 5;
  const theta = Math.random() * 2 * Math.PI;
  const phi = Math.acos((Math.random() * 2) - 1);
  
  mesh.position.set(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
  
  const v = 0.002 + Math.random() * 0.004;
  mesh.userData = {
    velocity: new THREE.Vector3(
      (Math.random() - 0.5) * v,
      (Math.random() - 0.5) * v,
      (Math.random() - 0.5) * v
    )
  };
  
  scene.add(mesh);
  nodes.push(mesh);
}

const lines = new THREE.LineSegments(new THREE.BufferGeometry(), lineMat);
scene.add(lines);

let time = 0;
let heroProgress = 0;

function updateThree() {
  time++;
  camera.position.x = Math.sin(time * 0.0003) * 2;
  camera.lookAt(0,0,0);
  
  const positions = [];
  
  nodes.forEach((node, i) => {
    node.position.add(node.userData.velocity);
    if (heroProgress > 0.5) {
      node.userData.velocity.y += 0.001;
    }
    
    if (node.position.length() > 5) {
      node.userData.velocity.reflect(node.position.clone().normalize());
    }
    
    for (let j = i + 1; j < nodes.length; j++) {
      if (node.position.distanceTo(nodes[j].position) < 1.5) {
        positions.push(
          node.position.x, node.position.y, node.position.z,
          nodes[j].position.x, nodes[j].position.y, nodes[j].position.z
        );
      }
    }
  });
  
  lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  
  if (heroProgress < 1) {
    renderer.render(scene, camera);
  }
}

// 4. Scroll Engine & Visual Builders
const scenes = [
  { id: 'hero',     scrollStart: 0,     scrollEnd: 800 },
  { id: 'concept',  scrollStart: 800,   scrollEnd: 2400 },
  { id: 'adaboost', scrollStart: 2400,  scrollEnd: 5000 },
  { id: 'gbm',      scrollStart: 5000,  scrollEnd: 7600 },
  { id: 'compare',  scrollStart: 7600,  scrollEnd: 9200 },
  { id: 'family',   scrollStart: 9200,  scrollEnd: 10800 },
  { id: 'takeaway', scrollStart: 10800, scrollEnd: 12000 },
];

let currentScene = '';

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  document.getElementById('progress-bar').style.width = (scrollY / maxScroll * 100) + '%';
  
  if (scrollY > 100) document.getElementById('nav-bar').classList.add('visible');
  else document.getElementById('nav-bar').classList.remove('visible');

  scenes.forEach(s => {
    if (scrollY >= s.scrollStart && scrollY < s.scrollEnd) {
      if (currentScene !== s.id) {
        currentScene = s.id;
        document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
        const link = document.querySelector(`.nav-links a[data-id="${s.id}"]`);
        if (link) link.classList.add('active');
        
        const overlay = document.getElementById('wipe-overlay');
        let color = '#fff';
        if (s.id === 'adaboost') color = 'var(--bg-warm)';
        else if (s.id === 'gbm') color = 'var(--bg-cool)';
        else if (s.id === 'takeaway') color = 'var(--bg-dark)';
        overlay.style.backgroundColor = color;
        
        anime({ targets: overlay, translateX: ['-100%', '0%'], duration: 200, easing: 'easeOutQuad', 
          complete: () => anime({ targets: overlay, translateX: ['0%', '100%'], duration: 200, easing: 'easeInQuad' }) 
        });
      }
      
      const p = Math.max(0, Math.min(1, (scrollY - s.scrollStart) / (s.scrollEnd - s.scrollStart)));
      updateScene(s.id, p);
    }
  });
});

const state = {};

function updateScene(id, p) {
  // Hero
  if (id === 'hero') {
    heroProgress = p;
    const opacity = p > 0.7 ? 1 - (p - 0.7)/0.3 : 1;
    document.querySelector('.hero-content').style.opacity = opacity;
    document.querySelector('.hero-content').style.transform = `translateY(${p * -100}px)`;
    document.getElementById('three-canvas').style.opacity = opacity;
    
    if (p < 0.3 && !state.heroIntro) {
      state.heroIntro = true;
      anime({ targets: '.hero-eyebrow, .hero-h1, .hero-sub, .hero-badges, .scroll-prompt', 
        translateY: [-30, 0], opacity: [0, 1], delay: anime.stagger(120), duration: 800, easing: 'easeOutExpo' });
    }
  }
  
  // Concept
  if (id === 'concept') {
    if (p < 0.25) {
      document.getElementById('concept-a').style.opacity = 1;
      document.getElementById('concept-a').style.transform = 'translate(-50%,-50%) scale(1)';
      document.getElementById('concept-b').style.opacity = 0;
      document.getElementById('concept-c').style.transform = 'translateY(100%)';
      document.getElementById('concept-c').style.opacity = 0;
      if (!state.conceptA) { state.conceptA = true; drawD3Stump(); }
    } else if (p >= 0.25 && p < 0.5) {
      const bp = (p - 0.25) / 0.25;
      document.getElementById('concept-a').style.opacity = 1 - bp;
      document.getElementById('concept-a').style.transform = `translate(-${50 + bp*20}%,-50%) scale(${1 - bp*0.2})`;
      document.getElementById('concept-b').style.opacity = bp;
      document.getElementById('concept-b').style.transform = `translate(${50 - bp*50}%,-50%)`;
      document.getElementById('concept-c').style.transform = 'translateY(100%)';
      document.getElementById('concept-c').style.opacity = 0;
      if (!state.conceptB && bp > 0.5) { state.conceptB = true; buildStumpChain(); }
    } else if (p >= 0.5 && p < 0.75) {
      document.getElementById('concept-b').style.opacity = 1 - ((p-0.5)/0.25);
      const cp = (p - 0.5) / 0.25;
      document.getElementById('concept-c').style.opacity = cp;
      document.getElementById('concept-c').style.transform = `translateY(${(1-cp)*100}%)`;
      if (!state.conceptC && cp > 0.5) {
        state.conceptC = true;
        const q = '"How do you force the next model to focus on what the current one gets wrong?"';
        document.getElementById('concept-c-quote').innerHTML = '';
        anime({
          targets: q.split('').map(char => {
            const s = document.createElement('span'); s.textContent = char; s.style.opacity = 0;
            document.getElementById('concept-c-quote').appendChild(s); return s;
          }),
          opacity: 1, duration: 50, delay: anime.stagger(20)
        });
        anime({ targets: ['#concept-card-left', '#concept-card-right'], translateX: [-50, 0], opacity: [0, 1], delay: anime.stagger(200), duration: 800 });
      }
    } else {
      document.getElementById('concept-c').style.transform = `translateY(0%)`;
      document.getElementById('concept-c').style.opacity = 1;
      document.getElementById('concept-c-line').style.opacity = 1;
      if (!state.conceptD && p > 0.8) {
        state.conceptD = true;
        anime({ targets: '#concept-bridge-line', strokeDashoffset: [200, 0], duration: 800, easing: 'easeInOutQuad' });
        anime({ targets: '#concept-bridge-text', opacity: [0, 1], duration: 800, delay: 400 });
      }
    }
  }

  // AdaBoost
  if (id === 'adaboost') {
    if (p < 0.14) {
      if (!state.adaA) {
        state.adaA = true;
        anime({ targets: '#ada-underline', strokeDashoffset: [1000, 0], duration: 800, easing: 'easeOutExpo' });
        anime({ targets: '#ada-subtitle', opacity: 1, duration: 800, delay: 400 });
        anime({ targets: '#ada-intro', opacity: 1, translateY: [20,0], duration: 800, delay: 600 });
      }
    } else if (p >= 0.14 && p < 0.28) {
      if (!state.adaB) {
        state.adaB = true;
        anime({ targets: '#ada-b', opacity: 1, duration: 800 });
        initAdaGrid();
      }
    } else if (p >= 0.28 && p < 0.42) {
      if (!state.adaC) { state.adaC = true; runAdaRound(1); }
    } else if (p >= 0.42 && p < 0.56) {
      if (!state.adaD) { state.adaD = true; runAdaRound(2); }
    } else if (p >= 0.56 && p < 0.70) {
      if (!state.adaE) { state.adaE = true; runAdaRound(3); setTimeout(() => runAdaRound(4), 400); setTimeout(() => runAdaRound(5), 800); }
    } else if (p >= 0.70 && p < 0.85) {
      // The final vote
    } else if (p >= 0.85) {
      if (!state.adaG) {
        state.adaG = true;
        document.getElementById('ada-warning').style.display = 'block';
        anime({ targets: '#ada-warning', translateY: [20,0], opacity: [0,1], duration: 800 });
        if(adaDots[0]) {
          anime({ targets: adaDots[0].el, scale: 4, backgroundColor: '#ef4444', duration: 1000, easing: 'spring(1, 80, 10, 0)' });
        }
      }
    }
  }

  // GBM
  if (id === 'gbm') {
    if (p < 0.17) {
      if (!state.gbmA) {
        state.gbmA = true;
        anime({ targets: '#gbm-underline', strokeDashoffset: [1000, 0], duration: 800, easing: 'easeOutExpo' });
        anime({ targets: '#gbm-subtitle', opacity: 1, duration: 800, delay: 400 });
        anime({ targets: '#gbm-intro', opacity: 1, translateY: [20,0], duration: 800, delay: 600 });
      }
    } else if (p >= 0.17 && p < 0.33) {
      if (!state.gbmB) {
        state.gbmB = true;
        anime({ targets: '#gbm-b', opacity: 1, duration: 800 });
        initGBMScatter();
        initGBMResBars();
      }
    } else if (p >= 0.33 && p < 0.5) {
      if (!state.gbmC) { state.gbmC = true; runGBMRound(1); }
    } else if (p >= 0.5 && p < 0.67) {
      if (!state.gbmD) { 
        state.gbmD = true; 
        runGBMRound(2); 
        setTimeout(() => runGBMRound(3), 600); 
        setTimeout(() => runGBMRound(4), 1200); 
      }
    } else if (p >= 0.67 && p < 0.83) {
      if (!state.gbmE) {
        state.gbmE = true;
        document.getElementById('gbm-carousel-container').style.display = 'block';
        anime({ targets: '#gbm-b', opacity: 0, duration: 400 });
        anime({ targets: '#gbm-carousel-container', opacity: 1, duration: 800, delay: 400 });
      }
    } else if (p >= 0.83) {
      if (!state.gbmF) {
        state.gbmF = true;
        document.getElementById('gbm-unification').style.display = 'flex';
        anime({ targets: '#gbm-unification', opacity: 1, duration: 800 });
        anime({ targets: ['#uni-left', '#uni-right'], translateY: [30, 0], opacity: [0,1], delay: anime.stagger(200), duration: 800 });
        anime({ targets: '#gbm-bridge', scale: [0.8, 1], opacity: [0, 1], delay: 800, duration: 800, easing: 'easeOutBack' });
        anime({ targets: '#uni-bottom', opacity: [0,1], delay: 1200, duration: 800 });
      }
    }
  }

  // Compare
  if (id === 'compare') {
    if (!state.compareLoaded) {
      state.compareLoaded = true;
      buildCompareRows();
    }
    const rowProgress = p * 1.5; // speed up row reveal
    const rows = document.querySelectorAll('.compare-row');
    rows.forEach((row, i) => {
      const threshold = i * 0.1;
      if (rowProgress > threshold && row.style.opacity === "0") {
        row.style.opacity = 1;
        anime({
          targets: row,
          translateY: [20, 0],
          opacity: [0, 1],
          duration: 600,
          easing: 'easeOutQuad'
        });
        anime({
          targets: row.querySelector('.compare-row-label'),
          translateY: [10, 0],
          opacity: [0, 1],
          duration: 400,
          delay: 200
        });
      }
    });

    if (p > 0.8 && !state.compareConcl) {
      state.compareConcl = true;
      const text = "In practice? Use XGBoost. It's GBM, engineered to perfection.";
      const el = document.getElementById('compare-conclusion');
      el.innerHTML = '';
      anime({
        targets: text.split('').map(char => {
          const s = document.createElement('span'); s.textContent = char; s.style.opacity = 0;
          el.appendChild(s); return s;
        }),
        opacity: 1, duration: 20, delay: anime.stagger(30)
      });
      anime({ targets: el, opacity: 1, duration: 100 });
    }
  }

  // Family Tree
  if (id === 'family') {
    if (!state.familyTree) {
      state.familyTree = true;
      drawFamilyTree();
    }
    // Update branch drawing based on p...
    const threshold = p;
    // We would link D3 node opacity to 'p' here. For brevity, let's just trigger it once.
  }

  // Takeaways
  if (id === 'takeaway') {
    if (!state.takeawaysBuilt) {
      state.takeawaysBuilt = true;
      buildTakeaways();
    }
    const items = document.querySelectorAll('.takeaway-item');
    items.forEach((item, i) => {
      const threshold = i * 0.15;
      if (p > threshold && item.style.opacity === "0") {
        item.style.opacity = 1;
        anime({ targets: item.querySelector('.takeaway-num'), translateX: [-80, 0], opacity: [0, 0.5], duration: 800 });
        anime({ targets: item.querySelector('.takeaway-title'), translateY: [30, 0], opacity: [0, 1], delay: 150, duration: 800 });
        anime({ targets: item.querySelector('.takeaway-desc'), opacity: [0, 1], delay: 300, duration: 800 });
        anime({ targets: item.querySelector('.takeaway-line'), width: ['0%', '100%'], delay: 400, duration: 800 });
      }
    });

    if (p > 0.8 && !state.takeawayFinal) {
      state.takeawayFinal = true;
      document.getElementById('takeaways-container').style.display = 'none';
      document.getElementById('takeaway-final').style.display = 'block';
      anime({ targets: '#takeaway-final', opacity: [0, 1], scale: [0.9, 1], duration: 1000, easing: 'easeOutExpo' });
    }
  }
}

// ==== VISUAL BUILDERS ====

// AdaBoost
let adaDots = [];
let adaWeights = [];
function initAdaGrid() {
  const grid = document.getElementById('ada-dot-grid');
  grid.innerHTML = '';
  adaDots = [];
  adaWeights = new Array(20).fill(0.05);
  for(let i=0; i<20; i++) {
    const isClassA = i < 10;
    const dot = document.createElement('div');
    dot.style.position = 'absolute';
    dot.style.width = '16px'; dot.style.height = '16px';
    dot.style.background = isClassA ? 'var(--ada)' : 'var(--gbm)';
    dot.style.borderRadius = isClassA ? '50%' : '2px';
    dot.style.left = (20 + Math.random()*340) + 'px';
    dot.style.top = (20 + Math.random()*240) + 'px';
    dot.style.transform = 'translate(-50%, -50%) scale(0)';
    grid.appendChild(dot);
    adaDots.push({ el: dot, class: isClassA ? 'A' : 'B' });
  }
  anime({ targets: grid.children, scale: 1, delay: anime.stagger(50), duration: 800, easing: 'easeOutBack' });
  renderAdaBars();
}

function renderAdaBars() {
  const chart = document.getElementById('ada-weight-bar-chart');
  chart.innerHTML = '';
  adaWeights.forEach(w => {
    const bar = document.createElement('div');
    bar.style.flex = 1;
    bar.style.background = 'var(--muted)';
    bar.style.height = (w * 1000) + '%';
    bar.style.transition = 'height 0.4s ease, background 0.4s ease';
    chart.appendChild(bar);
  });
}

function runAdaRound(r) {
  // Update UI stats
  const alphas = [2.20, 1.75, 1.40, 1.15, 0.88];
  document.getElementById('ada-trust-val').textContent = alphas[r-1];
  
  // Show a boundary line
  const grid = document.getElementById('ada-dot-grid');
  const line = document.createElement('div');
  line.style.position = 'absolute'; line.style.background = '#000';
  if(r%2===0) { line.style.left = '0'; line.style.top = '50%'; line.style.width = '100%'; line.style.height = '2px'; }
  else { line.style.left = '50%'; line.style.top = '0'; line.style.width = '2px'; line.style.height = '100%'; }
  grid.appendChild(line);
  
  // Update weights
  adaDots.forEach((dot, i) => {
    const wrong = Math.random() < 0.2; // random 20% wrong
    if (wrong) {
      adaWeights[i] *= 2.5;
      anime({ targets: dot.el, scale: 1.5, duration: 400 });
      document.getElementById('ada-weight-bar-chart').children[i].style.background = 'var(--ada)';
    } else {
      adaWeights[i] *= 0.6;
      anime({ targets: dot.el, scale: 0.7, duration: 400 });
      document.getElementById('ada-weight-bar-chart').children[i].style.background = '#e5e5e5';
    }
  });
  // normalise
  const sum = adaWeights.reduce((a,b)=>a+b,0);
  adaWeights = adaWeights.map(w => w/sum);
  
  renderAdaBars();
  
  const history = document.getElementById('ada-history');
  const hLine = document.createElement('div');
  hLine.textContent = `Round ${r}: α = ${alphas[r-1]}`;
  hLine.style.opacity = 0; hLine.style.transform = 'translateX(20px)';
  history.appendChild(hLine);
  anime({ targets: hLine, opacity: 1, translateX: 0, duration: 400 });
}

// GBM
const gbmTrue = [180, 310, 240, 450, 270, 390];
let gbmPred = 303;

function initGBMScatter() {
  const container = document.getElementById('gbm-scatter');
  gbmTrue.forEach((val, i) => {
    const x = 10 + (i * 18) + '%';
    const y = 100 - (val / 500 * 100) + '%';
    
    // Dot
    const dot = document.createElement('div');
    dot.style.position = 'absolute'; dot.style.left = x; dot.style.top = y;
    dot.style.width = '12px'; dot.style.height = '12px'; dot.style.borderRadius = '50%';
    dot.style.background = '#0a0a0a'; dot.style.transform = 'translate(-50%, -50%) scale(0)';
    container.appendChild(dot);
    anime({ targets: dot, scale: 1, delay: i*100, duration: 400 });
    
    // Mean line
    const meanLine = document.createElement('div');
    meanLine.style.position = 'absolute'; meanLine.style.left = '0'; meanLine.style.top = (100 - (303/500*100)) + '%';
    meanLine.style.width = '100%'; meanLine.style.height = '2px'; meanLine.style.background = 'var(--border)';
    container.appendChild(meanLine);
  });
  
  // D3 Tree outline
  const svg = d3.select('#gbm-d3-tree').append('svg').attr('width', '100%').attr('height', '100%');
  svg.append('path').attr('d', 'M100,20 L50,80 M100,20 L150,80 M50,80 L20,130 M50,80 L80,130 M150,80 L120,130 M150,80 L180,130')
    .attr('stroke', 'var(--muted)').attr('stroke-width', 2).attr('fill', 'none');
  svg.selectAll('circle').data([{x:100,y:20},{x:50,y:80},{x:150,y:80},{x:20,y:130},{x:80,y:130},{x:120,y:130},{x:180,y:130}])
    .enter().append('circle').attr('cx', d=>d.x).attr('cy', d=>d.y).attr('r', 10).attr('fill', '#fff').attr('stroke', 'var(--ink)').attr('stroke-width', 2);
}

function initGBMResBars() {
  const container = document.getElementById('gbm-res-bars');
  gbmTrue.forEach(val => {
    const res = val - gbmPred;
    const pct = Math.abs(res) / 200 * 100;
    const bar = document.createElement('div');
    bar.style.height = '12px'; bar.style.width = pct + '%';
    bar.style.background = res > 0 ? 'var(--gbm)' : 'var(--ada)';
    bar.style.borderRadius = '2px'; bar.style.transition = 'width 0.4s ease';
    container.appendChild(bar);
  });
}

function runGBMRound(r) {
  document.getElementById('gbm-tree-count').textContent = r;
  const errors = [180, 120, 72, 41, 22];
  document.getElementById('gbm-error-val').textContent = errors[r] || 22;
  
  // Add tree icon
  const row = document.getElementById('gbm-tree-row');
  const tree = document.createElement('div');
  tree.innerHTML = '🌲'; tree.style.opacity = 0; tree.style.transform = 'translateY(10px)';
  row.appendChild(tree);
  anime({ targets: tree, opacity: 1, translateY: 0, duration: 400 });
  
  // Shrink bars
  const bars = document.getElementById('gbm-res-bars').children;
  Array.from(bars).forEach(bar => {
    const w = parseFloat(bar.style.width);
    bar.style.width = (w * 0.7) + '%';
  });
  
  if(r===4) {
    anime({ targets: '#gbm-orchestra-caption', opacity: 1, translateY: [10,0], duration: 800, delay: 400 });
  }
}

// Compare
const compareData = [
  { label: 'Core mechanism', ada: 'Reweight examples so the next model focuses on hard ones', gbm: 'Fit the next model to the residuals (errors) of the current one' },
  { label: 'Loss function', ada: 'Fixed — exponential loss only', gbm: 'Flexible — squared, absolute, log-loss, Huber, custom' },
  { label: 'Noise handling', ada: '<span style="background:var(--red-soft); padding:4px 8px; border-radius:4px; color:#991b1b; font-weight:bold;">Sensitive</span> — outliers get extreme weights', gbm: '<span style="background:var(--green); padding:4px 8px; border-radius:4px; color:#fff; font-weight:bold;">Robust</span> — use Huber loss to cap outlier influence' },
  { label: 'Task types', ada: 'Classification only (in original form)', gbm: 'Classification, regression, ranking, survival, any differentiable task' },
  { label: 'Feature importance', ada: 'Moderate', gbm: 'Good — built-in from tree splits' },
  { label: 'Speed', ada: 'Fast — typically uses very shallow stumps', gbm: 'Slower — deeper trees, but XGBoost/LightGBM are highly optimised' },
  { label: 'Relationship', ada: 'AdaBoost is a special case of Gradient Boosting with exponential loss', gbm: 'Gradient Boosting is the general framework' }
];

function buildCompareRows() {
  const left = document.getElementById('compare-left-rows');
  const right = document.getElementById('compare-right-rows');
  
  compareData.forEach((row) => {
    // Label
    const label = document.createElement('div');
    label.className = 'compare-row-label'; label.textContent = row.label;
    
    // Wrapper
    const wrapperL = document.createElement('div'); wrapperL.className = 'compare-row';
    const cellL = document.createElement('div'); cellL.className = 'compare-cell left'; cellL.innerHTML = row.ada;
    wrapperL.appendChild(cellL); wrapperL.appendChild(label.cloneNode(true));
    left.appendChild(wrapperL);
    
    const wrapperR = document.createElement('div'); wrapperR.className = 'compare-row';
    const cellR = document.createElement('div'); cellR.className = 'compare-cell right'; cellR.innerHTML = row.gbm;
    wrapperR.appendChild(cellR); wrapperR.appendChild(label.cloneNode(true));
    right.appendChild(wrapperR);
  });
}

// Family Tree D3
function drawFamilyTree() {
  const svg = d3.select('#family-tree-svg').append('svg').attr('width', '100%').attr('height', '100%');
  const width = document.getElementById('family-tree-svg').clientWidth;
  
  const treeData = {
    name: "Supervised ML",
    children: [
      { name: "Linear Models" },
      { name: "Tree-Based Models", children: [
          { name: "Decision Tree" },
          { name: "Ensemble Methods", children: [
              { name: "Parallel (Bagging)", children: [{name:"Random Forest", type:"bag"}] },
              { name: "Sequential (Boosting)", children: [
                  {name:"AdaBoost", type:"ada"}, 
                  {name:"Gradient Boosting", type:"gbm"},
                  {name:"XGBoost / LightGBM", type:"gold"}
              ]}
          ]}
      ]}
    ]
  };

  const root = d3.hierarchy(treeData);
  const treeLayout = d3.tree().size([width - 100, 400]);
  treeLayout(root);
  
  const g = svg.append('g').attr('transform', 'translate(50, 40)');
  
  g.selectAll('.link').data(root.links()).enter().append('path').attr('class', 'link')
    .attr('d', d3.linkVertical().x(d => d.x).y(d => d.y))
    .attr('fill', 'none').attr('stroke', 'var(--border)').attr('stroke-width', 2)
    .attr('stroke-dasharray', 1000).attr('stroke-dashoffset', 1000)
    .transition().duration(1000).delay((d,i) => i*100).attr('stroke-dashoffset', 0);
    
  const nodes = g.selectAll('.node').data(root.descendants()).enter().append('g')
    .attr('class', 'node').attr('transform', d => `translate(${d.x},${d.y})`)
    .style('opacity', 0);
    
  nodes.transition().duration(500).delay((d,i) => 500 + i*100).style('opacity', 1);
    
  nodes.append('circle').attr('r', d => d.data.type ? 20 : 16)
    .attr('fill', '#fff').attr('stroke', d => {
      if(d.data.type==='bag') return 'var(--green)';
      if(d.data.type==='ada') return 'var(--ada)';
      if(d.data.type==='gbm') return 'var(--gbm)';
      if(d.data.type==='gold') return 'var(--gold)';
      return 'var(--ink)';
    })
    .attr('stroke-width', d => d.data.type ? 4 : 2);
    
  nodes.append('text').attr('dy', 35).attr('text-anchor', 'middle')
    .attr('font-family', 'DM Sans').attr('font-size', '14px').attr('fill', 'var(--ink)')
    .text(d => d.data.name);
}

// Takeaways
const takeawayData = [
  { num: '01', title: 'Boosting turns weak learners into strong ones', desc: 'You don\'t need one perfect model. You need a smart sequence of okay ones.' },
  { num: '02', title: 'AdaBoost reweights. GBM fits residuals.', desc: 'Same destination. Completely different journey.' },
  { num: '03', title: 'AdaBoost is a special case of GBM', desc: 'Specifically: GBM with exponential loss. They are the same framework.' },
  { num: '04', title: 'Small learning rate + many trees always wins', desc: 'ν=0.1 with 1000 trees beats ν=1.0 with 100. Slow corrections generalise better.' },
  { num: '05', title: 'XGBoost is GBM in production form', desc: 'Regularisation, column sampling, parallelism. The most competition-winning algorithm in history.' }
];

function buildTakeaways() {
  const container = document.getElementById('takeaways-container');
  takeawayData.forEach(t => {
    const item = document.createElement('div');
    item.className = 'takeaway-item';
    item.style.opacity = 0;
    item.innerHTML = `
      <div class="takeaway-num">${t.num}</div>
      <div class="takeaway-title">${t.title}</div>
      <div class="takeaway-desc">${t.desc}</div>
      <div class="takeaway-line"></div>
    `;
    container.appendChild(item);
  });
}

function renderLoop() {
  updateThree();
  requestAnimationFrame(renderLoop);
}
renderLoop();
