/* ═══════════════════════════════════════════════
   app.js — SpaceX Mission Control
   Orchestrates 3D scene + dashboard UI
   ═══════════════════════════════════════════════ */

import { createScene } from './scene.js';
import { initDashboard } from './dashboard.js';

// ── Init ──
const container = document.getElementById('viewport');

if (!container) {
  document.body.innerHTML = '<div style="color:#fff;padding:40px;font-family:monospace;">Error: viewport not found</div>';
} else {
  // Create 3D scene
  const scene = createScene(container);

  // Init dashboard with callbacks
  const dashboard = initDashboard({
    missionName: 'Falcon 9 • Starlink Mission',
    onFrameUpdate: (frame) => scene.update(frame),
    onEvent: (frame) => {
      // Visual accent when events happen
    },
    onComplete: () => {
      // Could show a "MISSION COMPLETE" overlay
    },
  });

  // Auto-play after a short delay (simulate mission start)
  setTimeout(() => dashboard.play(), 1000);

  // Handle window resize for the scene
  function onResize() {
    scene.resize();
  }
  window.addEventListener('resize', onResize);

  // Handle visibility change (pause when tab hidden)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dashboard.getState().isPlaying) {
      // Optionally pause when tab is hidden to save resources
    }
  });

  console.log('🚀 SpaceX Mission Control initialized');
  console.log('   Controls: Space=play/pause, R=reset, 1-4=speed');
}
