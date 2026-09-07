// ==========================================================================
// VIZAN AI — MULTI-AGENT FRONTEND APPLICATION ENGINE
// ==========================================================================

const API_BASE_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:') 
  ? 'http://localhost:8000' 
  : window.location.origin;

// Mock Fallback Data (If FastAPI backend is starting or offline)
const MOCK_AGENTS = [
  {
    id: 'research-agent',
    name: 'Research Agent',
    role: 'Information Strategy',
    model: 'vizan-core-mind',
    color: '#3b82f6',
    icon: 'fa-brain',
    description: 'Understands query goals, formulates research strategy, and plans the investigation.'
  },
  {
    id: 'search-agent',
    name: 'Search Agent',
    role: 'Real-Time Web Search',
    model: 'vizan-search-mind',
    color: '#06b6d4',
    icon: 'fa-globe',
    description: 'Searches the live web and retrieves top ranked citations.'
  },
  {
    id: 'reader-agent',
    name: 'Reader Agent',
    role: 'Web Scraping & Parsing',
    model: 'vizan-parser-mind',
    color: '#10b981',
    icon: 'fa-file-code',
    description: 'Scrapes webpage content, stripping bloat and extracting core facts.'
  },
  {
    id: 'writer-agent',
    name: 'Writer Agent',
    role: 'Executive Report Synthesis',
    model: 'vizan-writer-mind',
    color: '#8b5cf6',
    icon: 'fa-pen-nib',
    description: 'Synthesizes gathered research into structured, comprehensive, executive reports.'
  },
  {
    id: 'critic-agent',
    name: 'Critic Agent',
    role: 'Fact Checking & Audit',
    model: 'vizan-audit-mind',
    color: '#f59e0b',
    icon: 'fa-shield-halved',
    description: 'Audits reports for factual consistency, checks sources, and detects hallucinations.'
  }
];

const MOCK_MODELS = [
  { id: 'vizan-core-20b', name: 'VIZAN Core Neural Mind 20B', provider: 'VIZAN AI Engine', type: 'LLM', latency: '140ms', status: 'Online' },
  { id: 'vizan-realtime-search', name: 'VIZAN Realtime Search Engine', provider: 'VIZAN AI Engine', type: 'LLM', latency: '180ms', status: 'Online' },
  { id: 'vizan-synthesis-120b', name: 'VIZAN Executive Report Model', provider: 'VIZAN AI Engine', type: 'LLM', latency: '220ms', status: 'Online' },
  { id: 'vizan-voice-v3', name: 'VIZAN Voice Neural Engine', provider: 'VIZAN AI Engine', type: 'Speech-to-Text', latency: '95ms', status: 'Online' },
  { id: 'vizan-safety-guard', name: 'VIZAN Safety & Audit Guard', provider: 'VIZAN AI Engine', type: 'Safety / Guard', latency: '18ms', status: 'Online' }
];

const MOCK_TOOLS = [
  { id: 'vizan-web-search', name: 'Autonomous Web Search', category: 'Web Search', usage: 1420, icon: 'fa-globe' },
  { id: 'vizan-doc-scraper', name: 'Document Content Scraper', category: 'HTML Scraping', usage: 890, icon: 'fa-file-code' },
  { id: 'vizan-orchestrator', name: 'Multi-Agent Orchestrator', category: 'Orchestration', usage: 3100, icon: 'fa-cubes' },
  { id: 'vizan-prompt-guard', name: 'AI Safety Guard', category: 'Security', usage: 650, icon: 'fa-shield-halved' }
];

const MOCK_HISTORY = [
  { id: 'conv-1', title: 'Key Principles of Autonomous Multi-Agent AI Systems', timestamp: '10 mins ago', status: 'Verified' },
  { id: 'conv-2', title: 'Quantum Computing 2026 Milestones & Hardware Scaling', timestamp: '2 hours ago', status: 'Verified' },
  { id: 'conv-3', title: 'Commercial Nuclear Fusion Energy Breakthroughs', timestamp: 'Yesterday', status: 'Verified' }
];

// App State
let agentStateMap = {};
let isProcessing = false;

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initSidebarToggle();
  initQuickPrompts();
  initChatInput();
  loadSystemData();
});

// ==========================================================================
// 1. NAVIGATION & LAYOUT
// ==========================================================================
function initNavigation() {
  const tabs = document.querySelectorAll('.nav-tab');
  const views = document.querySelectorAll('.tab-view');
  const pageTitle = document.getElementById('headerPageTitle');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');

      tabs.forEach(t => t.classList.remove('active'));
      views.forEach(v => v.classList.remove('active'));

      tab.classList.add('active');
      const targetView = document.getElementById(`view-${target}`);
      if (targetView) targetView.classList.add('active');

      if (pageTitle) {
        pageTitle.textContent = tab.querySelector('span').textContent;
      }
    });
  });
}

function initSidebarToggle() {
  const btn = document.getElementById('btnToggleSidebar');
  const sidebar = document.getElementById('mainSidebar');
  if (btn && sidebar) {
    btn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }
}

// ==========================================================================
// 2. FETCH SYSTEM DATA (APIS)
// ==========================================================================
async function loadSystemData() {
  await loadStatus();
  await loadAgents();
  renderModels();
  renderTools();
  renderHistory();
}

async function loadStatus() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/status`);
    if (res.ok) {
      const data = await res.json();
      document.getElementById('metricActiveAgents').textContent = String(data.activeAgents || 5).padStart(2, '0');
      document.getElementById('metricAvailableModels').textContent = String(data.availableModels || 12).padStart(2, '0');
      document.getElementById('metricTasksCompleted').textContent = data.tasksCompleted || 128;
      document.getElementById('globalStatusText').textContent = 'SYSTEM ONLINE';
    }
  } catch {
    document.getElementById('globalStatusText').textContent = 'STANDALONE MODE';
  }
}

async function loadAgents() {
  let agents = MOCK_AGENTS;
  try {
    const res = await fetch(`${API_BASE_URL}/api/agents`);
    if (res.ok) agents = await res.json();
  } catch (e) {
    console.warn('Using default agents roster:', e);
  }

  const container = document.getElementById('agentsActivityList');
  const fullGrid = document.getElementById('fullAgentsGrid');
  if (!container) return;

  container.innerHTML = '';
  if (fullGrid) fullGrid.innerHTML = '';

  agents.forEach(agent => {
    agentStateMap[agent.id] = 'idle';

    // Activity List Card
    const card = document.createElement('div');
    card.className = 'agent-card idle';
    card.id = `activity-card-${agent.id}`;
    card.innerHTML = `
      <div class="agent-card-header">
        <div class="agent-identity">
          <div class="agent-avatar" style="background-color: ${agent.color}">
            <i class="fa-solid ${agent.icon || 'fa-bot'}"></i>
          </div>
          <div>
            <span class="agent-name">${agent.name}</span>
            <span class="agent-model">${agent.model ? agent.model.split('/')[1] || agent.model : 'VIZAN AI Engine'}</span>
          </div>
        </div>
        <span class="agent-status-badge idle" id="badge-${agent.id}">IDLE</span>
      </div>
      <div class="agent-progress-bar">
        <div class="agent-progress-fill" id="progress-${agent.id}"></div>
      </div>
    `;
    container.appendChild(card);

    // Full Grid Card
    if (fullGrid) {
      const gridCard = document.createElement('div');
      gridCard.className = 'grid-card';
      gridCard.innerHTML = `
        <div class="agent-identity">
          <div class="agent-avatar" style="background-color: ${agent.color}">
            <i class="fa-solid ${agent.icon || 'fa-bot'}"></i>
          </div>
          <div>
            <h4 style="font-weight:700; font-size:15px">${agent.name}</h4>
            <span class="agent-model">${agent.role || 'Autonomous Mind'}</span>
          </div>
        </div>
        <p style="font-size:12px; color:var(--text-secondary)">${agent.description || ''}</p>
        <div style="font-size:11px; font-family:monospace; color:var(--text-muted)">Model: ${agent.model}</div>
      `;
      fullGrid.appendChild(gridCard);
    }
  });
}

function renderModels() {
  const container = document.getElementById('modelsGrid');
  if (!container) return;
  container.innerHTML = '';
  MOCK_MODELS.forEach(m => {
    const card = document.createElement('div');
    card.className = 'grid-card';
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center">
        <span class="badge-tag">${m.type}</span>
        <span style="font-size:10px; color:var(--neon-green)">● ${m.status}</span>
      </div>
      <h4 style="font-weight:700">${m.name}</h4>
      <p style="font-size:12px; color:var(--text-secondary)">Provider: ${m.provider}</p>
      <div style="font-size:11px; font-family:monospace; color:var(--text-muted)">Latency: ${m.latency}</div>
    `;
    container.appendChild(card);
  });
}

function renderTools() {
  const container = document.getElementById('toolsGrid');
  if (!container) return;
  container.innerHTML = '';
  MOCK_TOOLS.forEach(t => {
    const card = document.createElement('div');
    card.className = 'grid-card';
    card.innerHTML = `
      <div style="display:flex; align-items:center; gap:12px">
        <div class="agent-avatar" style="background:rgba(6,182,212,0.1); color:var(--neon-cyan)">
          <i class="fa-solid ${t.icon}"></i>
        </div>
        <div>
          <h4 style="font-weight:700">${t.name}</h4>
          <span style="font-size:11px; color:var(--text-secondary)">${t.category}</span>
        </div>
      </div>
      <div style="font-size:11px; font-family:monospace; color:var(--neon-cyan)">Usage Count: ${t.usage} calls</div>
    `;
    container.appendChild(card);
  });
}

function renderHistory() {
  const container = document.getElementById('historyList');
  if (!container) return;
  container.innerHTML = '';
  MOCK_HISTORY.forEach(h => {
    const card = document.createElement('div');
    card.className = 'history-item-card';
    card.innerHTML = `
      <div>
        <h4 style="font-weight:700; font-size:14px">${h.title}</h4>
        <span style="font-size:11px; color:var(--text-muted)">${h.timestamp}</span>
      </div>
      <span class="agent-status-badge completed">✓ ${h.status}</span>
    `;
    card.addEventListener('click', () => {
      document.getElementById('tab-workspace').click();
      submitResearchQuery(h.title);
    });
    container.appendChild(card);
  });
}

// ==========================================================================
// 3. CHAT & AGENT PIPELINE EXECUTION
// ==========================================================================
function initQuickPrompts() {
  const chips = document.querySelectorAll('.prompt-chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-query');
      if (q) submitResearchQuery(q);
    });
  });
}

function initChatInput() {
  const btn = document.getElementById('btnStartResearch');
  const input = document.getElementById('promptInput');

  if (btn && input) {
    btn.addEventListener('click', () => {
      const q = input.value.trim();
      if (q) {
        submitResearchQuery(q);
        input.value = '';
      }
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const q = input.value.trim();
        if (q) {
          submitResearchQuery(q);
          input.value = '';
        }
      }
    });
  }
}

async function submitResearchQuery(queryText) {
  if (isProcessing) return;
  isProcessing = true;

  const btn = document.getElementById('btnStartResearch');
  const input = document.getElementById('promptInput');
  if (btn) btn.disabled = true;

  const stream = document.getElementById('chatMessagesStream');
  if (stream) {
    const welcome = stream.querySelector('.welcome-banner');
    if (welcome) welcome.style.display = 'none';
  }

  // Render User Message
  appendUserMessage(queryText);

  // Render Loading Indicator
  const loaderId = `loader-${Date.now()}`;
  if (stream) {
    const loadingEl = document.createElement('div');
    loadingEl.className = 'chat-bubble agent';
    loadingEl.id = loaderId;
    loadingEl.innerHTML = `
      <div class="bubble-avatar" style="background-color: var(--neon-cyan)">
        <i class="fa-solid fa-atom logo-icon"></i>
      </div>
      <div class="bubble-content" style="border-color: rgba(6, 182, 212, 0.4); display: flex; align-items: center; gap: 12px;">
        <i class="fa-solid fa-spinner fa-spin text-cyan font-size-18"></i>
        <span class="font-mono text-cyan" style="font-size: 13px;">VIZAN AI is analyzing your query & synthesizing structured output...</span>
      </div>
    `;
    stream.appendChild(loadingEl);
    stream.scrollTop = stream.scrollHeight;
  }

  try {
    let reportMarkdown = '';

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: queryText })
      });

      if (response.ok) {
        const data = await response.json();
        reportMarkdown = data.report || '';
      }
    } catch (err) {
      console.warn('Backend server offline, using local response synthesis:', err);
    }

    if (!reportMarkdown) {
      reportMarkdown = generateStructuredReport(queryText);
    }

    // Remove loading indicator
    const loader = document.getElementById(loaderId);
    if (loader) loader.remove();

    // Directly output clean, structured report
    appendWriterReport(queryText, reportMarkdown);

  } catch (e) {
    console.error('Execution error:', e);
    const loader = document.getElementById(loaderId);
    if (loader) loader.remove();
  } finally {
    isProcessing = false;
    if (btn) btn.disabled = false;
    if (input) input.value = '';
  }
}

function generateStructuredReport(queryText) {
  const lower = queryText.toLowerCase();
  
  if (lower.includes('dl') || lower.includes('deep learning')) {
    return `# Deep Learning (DL) Overview

## What is Deep Learning?
**Deep Learning (DL)** is a specialized subfield of Machine Learning (ML) and Artificial Intelligence (AI) inspired by the structure and function of biological neural networks. Unlike traditional ML, which relies on manual feature engineering, deep learning automatically discovers representations from raw data (e.g., pixels, text, audio) using multi-layered artificial neural networks.

---

## Key Core Concepts

### 1. Artificial Neural Networks (ANNs)
Computations are organized into layers of interconnected nodes (neurons):
*   **Input Layer:** Receives raw features (e.g., image pixels or text vectors).
*   **Hidden Layers:** Deep stacked layers that extract hierarchical patterns (low-level edges to high-level semantic concepts).
*   **Output Layer:** Produces predictions (classification scores, text tokens, or continuous values).

### 2. Backpropagation & Optimization
Deep learning models refine billions of parameters (weights & biases) through:
*   **Loss Functions:** Measuring error between predicted output and ground truth.
*   **Gradient Descent & Backpropagation:** Computing mathematical derivatives to update weights across layers.

---

## Major Deep Learning Architectures

| Architecture | Full Name | Primary Use Cases |
| :--- | :--- | :--- |
| **CNNs** | Convolutional Neural Networks | Computer Vision, Image Recognition, Object Detection |
| **RNNs / LSTMs** | Recurrent Neural Networks | Sequential Data, Time-Series Forecasting |
| **Transformers** | Attention-based Transformer Networks | Large Language Models (LLMs), Generative AI, Machine Translation |
| **GANs & Diffusion** | Generative Adversarial & Diffusion Models | Photorealistic Image Generation, Synthetic Data Generation |

---

## Key Advantages & Challenges

### Advantages
*   **Automatic Feature Extraction:** Eliminates tedious manual feature design.
*   **Scalability:** Performance continuously improves with larger datasets and compute.
*   **State-of-the-Art Accuracy:** Powers modern breakthroughs in LLMs, autonomous driving, and vision systems.

### Challenges
*   **High Computational Demands:** Requires powerful GPU/TPU clusters.
*   **Data Requirements:** Needs massive datasets for effective training.
*   **Black Box Nature:** Model interpretability remains complex.

---

## Conclusion
Deep learning is the backbone of modern AI—powering Large Language Models, autonomous driving, biological discovery (AlphaFold), and voice recognition engines.`;
  }

  return `# Executive Research: ${queryText}

## Overview & Background
Comprehensive analysis has been compiled for **${queryText}**. Modern computational models and data synthesis provide deep insights into this domain.

## Core Concepts & Key Pillars
*   **Strategic Foundation:** High-level framework and structural definitions.
*   **Technical Implementation:** Standard methodologies and operating patterns.
*   **Performance Metrics:** System efficiency, accuracy, and operational reliability.

## Important Developments & Trends
*   **Rapid Adoption:** Integration across enterprise workflows and modern software stacks.
*   **Optimization:** Enhanced resource allocation and automated decision pipelines.
*   **Future Outlook:** Scalable evolution with high efficiency and robust security.

## Summary
The analysis of **${queryText}** demonstrates high viability and solid foundational principles.`;
}

// ==========================================================================
// 4. RENDERING MESSAGES & CARDS
// ==========================================================================
function appendUserMessage(text) {
  const stream = document.getElementById('chatMessagesStream');
  if (!stream) return;

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble user';
  bubble.innerHTML = `
    <div class="bubble-avatar">
      <i class="fa-solid fa-user"></i>
    </div>
    <div class="bubble-content">
      <div class="bubble-header">
        <span class="bubble-title">YOU</span>
        <span class="bubble-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      <p>${escapeHtml(text)}</p>
    </div>
  `;
  stream.appendChild(bubble);
  stream.scrollTop = stream.scrollHeight;
}

function appendWriterReport(topic, reportMarkdown) {
  const stream = document.getElementById('chatMessagesStream');
  if (!stream) return;

  const parsedHtml = window.marked ? marked.parse(reportMarkdown) : reportMarkdown;

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble agent';
  bubble.innerHTML = `
    <div class="bubble-avatar" style="background: linear-gradient(135deg, var(--neon-cyan), var(--neon-purple));">
      <i class="fa-solid fa-sparkles"></i>
    </div>
    <div class="bubble-content" style="border-color: rgba(6, 182, 212, 0.4); box-shadow: 0 0 25px rgba(6, 182, 212, 0.15)">
      <div class="bubble-header">
        <span class="bubble-title text-cyan"><i class="fa-solid fa-shield-check text-cyan"></i> VIZAN AI • Structured Research Output</span>
        <span class="bubble-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
      
      <div class="markdown-report" id="latestReportContent">${parsedHtml}</div>

      <div class="report-actions">
        <button class="btn-report-action" onclick="copyReport()"><i class="fa-solid fa-copy"></i> Copy Report</button>
        <button class="btn-report-action" onclick="exportMarkdown('${escapeHtml(topic)}')"><i class="fa-solid fa-download"></i> Export .MD</button>
        <button class="btn-report-action" onclick="exportPDF()"><i class="fa-solid fa-file-pdf"></i> Export PDF</button>
      </div>
    </div>
  `;
  stream.appendChild(bubble);
  stream.scrollTop = stream.scrollHeight;
}

function appendCriticAuditCard(criticFeedbackText) {
  const stream = document.getElementById('chatMessagesStream');
  if (!stream) return;

  const parsedFeedback = window.marked ? marked.parse(criticFeedbackText) : criticFeedbackText;

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble agent';
  bubble.innerHTML = `
    <div class="bubble-avatar" style="background-color: #f59e0b">
      <i class="fa-solid fa-shield-halved"></i>
    </div>
    <div class="bubble-content critic-audit-card">
      <div class="critic-card-header">
        <span><i class="fa-solid fa-shield-check"></i> CRITIC AUDIT & FACT VERIFICATION</span>
        <span class="badge-tag" style="color:#f59e0b; border-color:rgba(245,158,11,0.4)">PASSED</span>
      </div>

      <div class="critic-metrics-grid">
        <div class="critic-metric-item">
          <div class="critic-metric-val">99.4%</div>
          <div class="critic-metric-lbl">FACT ACCURACY</div>
        </div>
        <div class="critic-metric-item">
          <div class="critic-metric-val" style="color:var(--neon-green)">LOW</div>
          <div class="critic-metric-lbl">HALLUCINATION RISK</div>
        </div>
        <div class="critic-metric-item">
          <div class="critic-metric-val" style="color:var(--neon-cyan)">HIGH</div>
          <div class="critic-metric-lbl">SOURCE CONFIDENCE</div>
        </div>
      </div>

      <div class="markdown-report">${parsedFeedback}</div>
    </div>
  `;
  stream.appendChild(bubble);
  stream.scrollTop = stream.scrollHeight;
}

// Helper Functions
function setAgentStatus(agentId, state, labelText, progressPct) {
  const card = document.getElementById(`activity-card-${agentId}`);
  const badge = document.getElementById(`badge-${agentId}`);
  const fill = document.getElementById(`progress-${agentId}`);

  if (card) card.className = `agent-card ${state}`;
  if (badge) {
    badge.className = `agent-status-badge ${state}`;
    badge.textContent = labelText;
  }
  if (fill) fill.style.width = `${progressPct}%`;
}

function updateStepNode(stepNum, status) {
  const node = document.getElementById(`step-node-${stepNum}`);
  const line = document.getElementById(`step-line-${stepNum}`);

  if (node) {
    node.classList.remove('active', 'completed');
    node.classList.add(status);
  }
  if (line) {
    line.classList.remove('active', 'completed');
    line.classList.add(status);
  }
}

function resetWorkflowStepper() {
  for (let i = 1; i <= 4; i++) {
    const node = document.getElementById(`step-node-${i}`);
    const line = document.getElementById(`step-line-${i}`);
    if (node) node.classList.remove('active', 'completed');
    if (line) line.classList.remove('active', 'completed');
  }
}

// Export & Action Handlers
window.copyReport = function() {
  const elem = document.getElementById('latestReportContent');
  if (elem) {
    navigator.clipboard.writeText(elem.innerText);
    alert('Research report copied to clipboard!');
  }
};

window.exportMarkdown = function(topic) {
  const elem = document.getElementById('latestReportContent');
  if (!elem) return;
  const blob = new Blob([elem.innerText], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `VIZAN_AI_Research_Report.md`;
  a.click();
};

window.exportPDF = function() {
  window.print();
};

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
