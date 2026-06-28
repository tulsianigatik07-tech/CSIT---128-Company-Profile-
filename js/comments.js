/**
 * comments.js — NVIDIA Customer Feedback System
 * Full CRUD comment system using localStorage.
 * Data is stored as a JSON array of comment objects.
 * Backend integration point clearly marked.
 *
 * Comment schema:
 * {
 *   id:        string (UUID-like),
 *   name:      string,
 *   role:      string,
 *   product:   string,
 *   rating:    number (1–5),
 *   comment:   string,
 *   timestamp: ISO date string,
 *   approved:  boolean
 * }
 */

const STORAGE_KEY = 'nvidia_comments_v1';

/* ─── Seed data: pre-loaded comments ─── */
const SEED_COMMENTS = [
  {
    id: 'seed-001',
    name: 'Dr. Sarah Mitchell',
    role: 'AI Research Scientist, MIT',
    product: 'H100 Tensor Core GPU',
    rating: 5,
    comment: 'The H100 completely transformed our LLM training pipeline. We went from 6 weeks per training run to under 4 days. The NVLink interconnect between 8 GPUs is seamless — no bottlenecks, no surprises. NVIDIA\'s CUDA ecosystem matures with every release.',
    timestamp: '2025-11-15T09:30:00Z',
    approved: true
  },
  {
    id: 'seed-002',
    name: 'Marcus Reinholt',
    role: 'Senior 3D Artist, Industrial Light & Magic',
    product: 'RTX 4090 & Omniverse',
    rating: 5,
    comment: 'RTX path tracing in Omniverse is jaw-dropping. Real-time GI that we used to bake overnight now renders interactively. The DLSS 3 Frame Generation is a game changer for viewport performance on complex USD scenes.',
    timestamp: '2025-12-02T14:15:00Z',
    approved: true
  },
  {
    id: 'seed-003',
    name: 'Kenji Yamamoto',
    role: 'Lead Engineer, Toyota Mobility Foundation',
    product: 'DRIVE Thor Platform',
    rating: 4,
    comment: 'DRIVE Thor gives us the compute headroom we need for multi-sensor fusion at ASIL-D safety levels. Integration with DriveWorks was smoother than previous platforms. Documentation could be more comprehensive for edge cases, hence 4 stars.',
    timestamp: '2025-12-20T11:00:00Z',
    approved: true
  },
  {
    id: 'seed-004',
    name: 'Priya Sharma',
    role: 'ML Infrastructure Lead, Anthropic',
    product: 'DGX H200',
    rating: 5,
    comment: 'Switched our entire training cluster to DGX H200. The HBM3e memory bandwidth eliminates the memory wall that was holding back our 70B+ parameter models. The NIM microservices make inference deployment actually pleasant. Exceptional hardware.',
    timestamp: '2026-01-08T08:45:00Z',
    approved: true
  },
  {
    id: 'seed-005',
    name: 'Alex Chen',
    role: 'Competitive Gamer & Streamer',
    product: 'GeForce RTX 5090',
    rating: 5,
    comment: 'I stream at 4K60 while gaming at 4K144 — and my CPU barely flinches. DLSS 4 Multi Frame Generation is witchcraft. Valorant at 500+ FPS with NVIDA Reflex Ultra is genuinely unfair. Best GPU money can buy, period.',
    timestamp: '2026-02-14T20:30:00Z',
    approved: true
  }
];

/* ─── Storage helpers ─── */

async function getAllComments() {
  try {
    const res = await fetch('/api/comments');
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.log('[Comments] API is offline, using localStorage fallback.');
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    // First load: seed with demo comments
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_COMMENTS));
    return SEED_COMMENTS;
  }
  return JSON.parse(raw);
}

async function saveComment(comment) {
  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(comment)
    });
    if (res.ok) {
      return;
    }
  } catch (e) {
    console.log('[Comments] API save failed, saving to localStorage fallback.');
  }

  const all = await getAllComments();
  all.unshift(comment); // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

function generateId() {
  return 'usr-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ─── Star rating render ─── */

function renderStars(rating) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="star ${i < rating ? 'filled' : ''}" aria-hidden="true">★</span>`
  ).join('');
}

/* ─── Format date ─── */

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/* ─── Render comments list ─── */

async function renderComments(filter = 'all') {
  const container = document.getElementById('comments-list');
  if (!container) return;

  let comments = [];
  try {
    comments = (await getAllComments()).filter(c => c.approved);
  } catch (e) {
    console.error('[Comments] Error fetching comments:', e);
  }

  if (filter !== 'all') {
    comments = comments.filter(c =>
      c.product.toLowerCase().includes(filter.toLowerCase())
    );
  }

  if (comments.length === 0) {
    container.innerHTML = `
      <div class="no-comments">
        <p>No comments yet for this category. Be the first!</p>
      </div>`;
    return;
  }

  container.innerHTML = comments.map((c, idx) => `
    <article class="comment-card card reveal reveal-delay-${idx % 3}" 
             id="comment-${c.id}"
             aria-label="Review by ${c.name}">
      <div class="card-corner card-corner-tl"></div>
      <div class="card-corner card-corner-br"></div>

      <div class="comment-header">
        <div class="comment-avatar" aria-hidden="true">${c.name.split(' ').map(n => n[0]).join('').slice(0,2)}</div>
        <div class="comment-meta">
          <h3 class="comment-name">${c.name}</h3>
          <p class="comment-role">${c.role}</p>
          <div class="comment-product-badge">${c.product}</div>
        </div>
        <div class="comment-rating" aria-label="Rating: ${c.rating} out of 5 stars">
          ${renderStars(c.rating)}
        </div>
      </div>

      <blockquote class="comment-text">"${c.comment}"</blockquote>

      <div class="comment-footer">
        <time class="comment-date" datetime="${c.timestamp}">
          ${formatDate(c.timestamp)}
        </time>
      </div>
    </article>
  `).join('');

  // Trigger reveals on new cards
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.08 });
    io.observe(el);
  });

  // Update count
  const countEl = document.getElementById('comment-count');
  if (countEl) countEl.textContent = comments.length;
}

/* ─── Interactive star rating input ─── */

function initStarRating() {
  const container = document.getElementById('star-rating-input');
  if (!container) return;

  let selectedRating = 0;
  const input = document.getElementById('rating-value');

  container.querySelectorAll('.star-btn').forEach(btn => {
    btn.addEventListener('mouseenter', () => {
      const val = parseInt(btn.dataset.value);
      highlightStars(val);
    });

    btn.addEventListener('mouseleave', () => {
      highlightStars(selectedRating);
    });

    btn.addEventListener('click', () => {
      selectedRating = parseInt(btn.dataset.value);
      if (input) input.value = selectedRating;
      highlightStars(selectedRating);
    });
  });

  function highlightStars(count) {
    container.querySelectorAll('.star-btn').forEach((b, i) => {
      b.classList.toggle('active', i < count);
    });
  }
}

/* ─── Filter buttons ─── */

function initFilters() {
  document.querySelectorAll('.filter-chip').forEach(btn => {
    btn.addEventListener('click', async () => {
      document.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      await renderComments(btn.dataset.filter);
    });
  });
}

/* ─── Form submission ─── */

function initCommentForm() {
  const form = document.getElementById('comment-form');
  if (!form) return;

  const fields = {
    name:    { el: document.getElementById('c-name'),    min: 2,  msg: 'Please enter your full name (min. 2 characters).' },
    role:    { el: document.getElementById('c-role'),    min: 3,  msg: 'Please enter your role or title.' },
    product: { el: document.getElementById('c-product'), min: 1,  msg: 'Please select a product.' },
    comment: { el: document.getElementById('c-comment'), min: 20, msg: 'Comment must be at least 20 characters.' },
  };

  function showError(key, msg) {
    const errEl = document.getElementById(`err-${key}`);
    const input = fields[key].el;
    if (errEl) { errEl.textContent = msg; errEl.classList.toggle('visible', !!msg); }
    if (input) input.classList.toggle('error', !!msg);
  }

  function validate() {
    let ok = true;
    Object.entries(fields).forEach(([key, { el, min, msg }]) => {
      const val = el ? el.value.trim() : '';
      const err = val.length < min ? msg : null;
      showError(key, err);
      if (err) ok = false;
    });

    const rating = parseInt(document.getElementById('rating-value')?.value || '0');
    if (rating < 1) {
      const errEl = document.getElementById('err-rating');
      if (errEl) { errEl.textContent = 'Please select a star rating.'; errEl.classList.add('visible'); }
      ok = false;
    } else {
      const errEl = document.getElementById('err-rating');
      if (errEl) errEl.classList.remove('visible');
    }

    return ok;
  }

  // Live validation
  Object.entries(fields).forEach(([key, { el }]) => {
    if (el) el.addEventListener('input', () => showError(key, null));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const btn = document.getElementById('submit-comment');
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader-ring" style="width:16px;height:16px;border-width:2px;"></span> SUBMITTING...';

    // Simulate network delay
    await new Promise(r => setTimeout(r, 1000));

    const newComment = {
      id:        generateId(),
      name:      fields.name.el.value.trim(),
      role:      fields.role.el.value.trim(),
      product:   fields.product.el.value,
      rating:    parseInt(document.getElementById('rating-value').value),
      comment:   fields.comment.el.value.trim(),
      timestamp: new Date().toISOString(),
      approved:  true
    };

    await saveComment(newComment);
    await renderComments();

    // Reset form
    form.reset();
    document.getElementById('rating-value').value = '0';
    document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));

    // Show success
    const successEl = document.getElementById('comment-success');
    if (successEl) {
      successEl.classList.add('visible');
      setTimeout(() => successEl.classList.remove('visible'), 5000);
    }

    // Scroll to comments
    document.getElementById('comments-list')?.scrollIntoView({ behavior: 'smooth' });

    btn.disabled = false;
    btn.innerHTML = original;
  });
}

/* ─── Init ─── */

document.addEventListener('DOMContentLoaded', () => {
  renderComments();
  initStarRating();
  initFilters();
  initCommentForm();
});
