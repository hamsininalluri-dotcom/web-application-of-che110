// --- Data Management ---
let archives = JSON.parse(localStorage.getItem('landwatch_archives')) || [
  {
    id: 1,
    location: "Oakwood Forest",
    category: "nature",
    impact: "high",
    description: "Significant land clearing observed for new residential infrastructure. Over 40% of the canopy cover was removed within a single season.",
    beforeUrl: "https://images.unsplash.com/photo-1542314831-c6a4203251af?auto=format&fit=crop&w=1200&q=80",
    afterUrl: "https://images.unsplash.com/photo-1496307042754-b4aa456c4a2d?auto=format&fit=crop&w=1200&q=80",
    date: new Date().toLocaleDateString()
  }
];

// --- DOM Elements ---
const form = document.getElementById('submissionForm');
const gallery = document.getElementById('gallery');
const searchInput = document.getElementById('searchInput');
const filterPills = document.querySelectorAll('.pill');
const toast = document.getElementById('toast');

// --- Image Previews ---
function setupCanvas(canvasId, inputId, previewId) {
  const canvas = document.getElementById(canvasId);
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);

  canvas.addEventListener('click', () => input.click());

  input.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      preview.src = url;
      preview.style.display = 'block';
      canvas.querySelector('.upload-inner').style.opacity = '0';
    }
  });
}

setupCanvas('beforeCanvas', 'beforeImage', 'beforePreview');
setupCanvas('afterCanvas', 'afterImage', 'afterPreview');

// --- Gallery Rendering ---
function renderGallery(filter = 'all', search = '') {
  gallery.innerHTML = '';

  const filtered = archives.filter(item => {
    const matchesFilter = filter === 'all' || item.category === filter;
    const matchesSearch = item.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = 'archive-card';
    card.innerHTML = `
            <div class="archive-media">
                <div class="slider-container" data-id="${item.id}">
                    <img src="${item.beforeUrl}" class="archive-img before-img" alt="Before">
                    <img src="${item.afterUrl}" class="archive-img after-img" alt="After">
                    <div class="slider-divider"></div>
                    <div class="slider-btn">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline><polyline points="9 18 3 12 9 6"></polyline></svg>
                    </div>
                </div>
            </div>
            <div class="archive-info">
                <span class="archive-tag">${item.category}</span>
                <h3 class="archive-title">${item.location}</h3>
                <p class="archive-desc">${item.description}</p>
                <div class="impact-badge impact-${item.impact}">
                    <div class="impact-dot"></div>
                    <span>${item.impact.toUpperCase()} IMPACT</span>
                </div>
                <div style="margin-top: 1rem; font-size: 0.8rem; color: var(--text-muted);">
                    ${item.date} • <button onclick="deleteArchive(${item.id})" style="background:none; border:none; color:#dc2626; cursor:pointer; font-weight:500; font-family:inherit;">Delete</button>
                </div>
            </div>
        `;
    gallery.appendChild(card);
    initSlider(card.querySelector('.slider-container'));
  });

  document.getElementById('submissionCount').innerText = `${filtered.length} Archive${filtered.length !== 1 ? 's' : ''}`;
}

// --- Slider Logic ---
function initSlider(container) {
  let active = false;
  const afterImg = container.querySelector('.after-img');
  const divider = container.querySelector('.slider-divider');
  const btn = container.querySelector('.slider-btn');

  const update = (x) => {
    const rect = container.getBoundingClientRect();
    let pos = ((x - rect.left) / rect.width) * 100;
    pos = Math.max(0, Math.min(100, pos));

    afterImg.style.clipPath = `inset(0 0 0 ${pos}%)`;
    divider.style.left = `${pos}%`;
    btn.style.left = `${pos}%`;
  };

  container.addEventListener('mousedown', () => active = true);
  window.addEventListener('mouseup', () => active = false);
  container.addEventListener('mousemove', (e) => active && update(e.clientX));

  container.addEventListener('touchstart', () => active = true, { passive: true });
  window.addEventListener('touchend', () => active = false);
  container.addEventListener('touchmove', (e) => active && update(e.touches[0].clientX), { passive: true });
}

// --- Form Logic ---
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const beforeFile = document.getElementById('beforeImage').files[0];
  const afterFile = document.getElementById('afterImage').files[0];

  if (!beforeFile || !afterFile) {
    showToast("Upload both images.");
    return;
  }

  const newArchive = {
    id: Date.now(),
    location: document.getElementById('location').value,
    category: document.getElementById('category').value,
    impact: document.querySelector('input[name="impact"]:checked').value,
    description: document.getElementById('description').value,
    beforeUrl: URL.createObjectURL(beforeFile),
    afterUrl: URL.createObjectURL(afterFile),
    date: new Date().toLocaleDateString()
  };

  archives.unshift(newArchive);
  saveArchives();
  renderGallery();
  form.reset();
  resetPreviews();
  showToast("Archive published.");
});

function deleteArchive(id) {
  if (confirm("Remove this archive?")) {
    archives = archives.filter(item => item.id !== id);
    saveArchives();
    renderGallery();
    showToast("Archive removed.");
  }
}

function saveArchives() {
  // Limited persistence for demo
  localStorage.setItem('landwatch_archives', JSON.stringify(archives.slice(0, 1)));
}

function resetPreviews() {
  document.getElementById('beforePreview').style.display = 'none';
  document.getElementById('afterPreview').style.display = 'none';
  document.querySelectorAll('.upload-inner').forEach(el => el.style.opacity = '1');
}

function showToast(msg) {
  toast.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// --- Search & Filter ---
searchInput.addEventListener('input', (e) => {
  const activeFilter = document.querySelector('.pill.active').dataset.filter;
  renderGallery(activeFilter, e.target.value);
});

filterPills.forEach(pill => {
  pill.addEventListener('click', () => {
    filterPills.forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    renderGallery(pill.dataset.filter, searchInput.value);
  });
});

renderGallery();
