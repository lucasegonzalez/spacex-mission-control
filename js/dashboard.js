/* ═══════════════════════════════════════════════
   dashboard.js — Telemetry UI, Timeline, Controls
   ═══════════════════════════════════════════════ */

import { telemetryData as _telemetryData } from './data.js';

// ── State ──
const state = {
  data: _telemetryData,
  currentIndex: 0,
  isPlaying: false,
  speed: 1,
  totalDuration: 0,
  events: [],
  onFrameUpdate: null, // callback to scene
  onEvent: null,       // callback for event notifications
  onComplete: null,    // callback when playback ends
};

// ── DOM refs ──
const els = {};

function initDOM() {
  els.altitude = document.getElementById('g-altitude');
  els.velocity = document.getElementById('g-velocity');
  els.mach = document.getElementById('g-mach');
  els.accel = document.getElementById('g-accel');
  els.stage = document.getElementById('g-stage');
  els.missionTime = document.getElementById('mission-time');
  els.missionName = document.getElementById('mission-name');
  els.timelineProgress = document.getElementById('timeline-progress');
  els.timelineTime = document.getElementById('timeline-time');
  els.timelineEvents = document.getElementById('timeline-events');
  els.eventNotification = document.getElementById('event-notification');
  els.btnPlay = document.getElementById('btn-play');
  els.btnReset = document.getElementById('btn-reset');
  els.speedBtns = document.querySelectorAll('.speed-btn');
  els.timelineTrack = document.getElementById('timeline-track');

  if (!els.altitude) console.warn('DOM elements not found — dashboard may be partial');
}

// ── Format helpers ──
function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `T+ ${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(ms).padStart(2, '0')}`;
}

function formatNumber(n, decimals = 1) {
  if (n >= 10000) return Math.round(n).toLocaleString();
  return n.toFixed(decimals);
}

// ── Extract events ──
function extractEvents(data) {
  const events = [];
  for (const frame of data) {
    if (frame.event) {
      events.push({ time: frame.time, name: frame.event });
    }
  }
  return events;
}

// ── Build timeline markers ──
function buildTimeline(events, totalDuration) {
  els.timelineEvents.innerHTML = '';
  for (const evt of events) {
    const pct = (evt.time / totalDuration) * 100;
    const dot = document.createElement('div');
    dot.className = 'timeline-dot';
    dot.style.left = `${pct}%`;
    dot.dataset.event = evt.name;
    els.timelineEvents.appendChild(dot);
  }
}

// ── Update all gauges ──
function updateGauges(frame) {
  if (!frame) return;

  // Animate number changes
  animateNumber(els.altitude.querySelector('.num'), frame.altitude_km, 1);
  els.altitude.querySelector('.unit').textContent = 'km';

  animateNumber(els.velocity.querySelector('.num'), frame.velocity_ms, 0);
  els.velocity.querySelector('.unit').textContent = 'm/s';

  animateNumber(els.mach.querySelector('.num'), frame.velocity_mach, 2);

  animateNumber(els.accel.querySelector('.num'), frame.acceleration_g, 2);
  els.accel.querySelector('.unit').textContent = 'G';

  els.stage.querySelector('.stage-num').textContent = frame.stage;
  els.missionTime.textContent = formatTime(frame.time);

  // Timeline
  const pct = (frame.time / state.totalDuration) * 100;
  els.timelineProgress.style.width = `${pct}%`;
  els.timelineTime.textContent = `${formatTime(frame.time)} / ${formatTime(state.totalDuration)}`;
}

// Smooth number animation
let animFrame = null;
function animateNumber(el, target, decimals) {
  const current = parseFloat(el.textContent.replace(/,/g, '')) || 0;
  const diff = target - current;
  if (Math.abs(diff) < 0.01) {
    el.textContent = target.toFixed(decimals);
    return;
  }
  const step = diff * 0.15;
  el.textContent = (current + step).toFixed(decimals);
}

// ── Event notification ──
let eventTimeout = null;
function showEvent(name) {
  const el = els.eventNotification;
  el.textContent = name;
  el.classList.remove('hidden');
  clearTimeout(eventTimeout);
  eventTimeout = setTimeout(() => el.classList.add('hidden'), 2500);
}

// ── Playback engine ──
let lastTimestamp = 0;
let accumulator = 0;

function playbackLoop(timestamp) {
  if (!state.isPlaying) return;

  if (lastTimestamp === 0) lastTimestamp = timestamp;
  const delta = (timestamp - lastTimestamp) / 1000; // seconds
  lastTimestamp = timestamp;

  accumulator += delta * state.speed;

  // Frame stepping
  while (accumulator >= 0.05 && state.isPlaying) {
    const frame = state.data[state.currentIndex];
    if (!frame) {
      pause();
      if (state.onComplete) state.onComplete();
      return;
    }

    // Check for events
    const prevFrame = state.data[state.currentIndex - 1];
    if (frame.event && (!prevFrame || prevFrame.event !== frame.event)) {
      showEvent(frame.event);
      if (state.onEvent) state.onEvent(frame);
    }

    updateGauges(frame);
    if (state.onFrameUpdate) state.onFrameUpdate(frame);
    state.currentIndex++;
    accumulator -= 0.05;
  }

  requestAnimationFrame(playbackLoop);
}

function play() {
  if (state.currentIndex >= state.data.length) {
    state.currentIndex = 0;
  }
  state.isPlaying = true;
  lastTimestamp = 0;
  accumulator = 0;
  els.btnPlay.textContent = '⏸';
  els.btnPlay.classList.add('active');
  requestAnimationFrame(playbackLoop);
}

function pause() {
  state.isPlaying = false;
  els.btnPlay.textContent = '▶';
  els.btnPlay.classList.remove('active');
}

function togglePlay() {
  if (state.isPlaying) pause();
  else play();
}

function reset() {
  pause();
  state.currentIndex = 0;
  lastTimestamp = 0;
  accumulator = 0;
  const firstFrame = state.data[0];
  if (firstFrame) {
    updateGauges(firstFrame);
    if (state.onFrameUpdate) state.onFrameUpdate(firstFrame);
  }
  els.timelineProgress.style.width = '0%';
  els.eventNotification.classList.add('hidden');
}

function setSpeed(speed) {
  state.speed = speed;
  els.speedBtns.forEach(btn => {
    btn.classList.toggle('active', parseFloat(btn.dataset.speed) === speed);
  });
}

function seekTo(time) {
  pause();
  let idx = 0;
  for (let i = 0; i < state.data.length; i++) {
    if (state.data[i].time >= time) {
      idx = i;
      break;
    }
  }
  state.currentIndex = idx;
  const frame = state.data[idx];
  if (frame) {
    updateGauges(frame);
    if (state.onFrameUpdate) state.onFrameUpdate(frame);
  }
}

// ── Bind controls ──
function bindControls() {
  els.btnPlay.addEventListener('click', togglePlay);
  els.btnReset.addEventListener('click', reset);

  els.speedBtns.forEach(btn => {
    btn.addEventListener('click', () => setSpeed(parseFloat(btn.dataset.speed)));
  });

  // Click timeline to seek
  els.timelineTrack.addEventListener('click', (e) => {
    const rect = els.timelineTrack.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    const time = pct * state.totalDuration;
    seekTo(time);
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Space') {
      e.preventDefault();
      togglePlay();
    }
    if (e.key === 'r' || e.key === 'R') reset();
    if (e.key === '1') setSpeed(1);
    if (e.key === '2') setSpeed(2);
    if (e.key === '3') setSpeed(5);
    if (e.key === '4') setSpeed(10);
  });
}

// ── Init ──
export function initDashboard(opts = {}) {
  initDOM();

  state.data = opts.data || _telemetryData;
  state.totalDuration = state.data[state.data.length - 1]?.time || 540;
  state.events = extractEvents(state.data);
  state.onFrameUpdate = opts.onFrameUpdate || null;
  state.onEvent = opts.onEvent || null;
  state.onComplete = opts.onComplete || null;

  buildTimeline(state.events, state.totalDuration);
  bindControls();

  // Set initial frame
  const firstFrame = state.data[0];
  if (firstFrame) {
    updateGauges(firstFrame);
    if (state.onFrameUpdate) state.onFrameUpdate(firstFrame);
  }

  // Custom mission name
  if (opts.missionName) {
    els.missionName.textContent = opts.missionName;
  }

  return {
    play,
    pause,
    reset,
    togglePlay,
    setSpeed,
    seekTo,
    getState: () => ({ ...state }),
  };
}
