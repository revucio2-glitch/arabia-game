// ARABIA v1.8.0 – Input Controls, Joystick, PWA & Main Loop
    // =========================================================================
    // VIRTUELLER TOUCH-JOYSTICK (DESIGN 1) & KAMERA / INPUTS
    // =========================================================================
    const joyZone = document.getElementById("joystick-zone");
    const joyKnob = document.getElementById("joystick-knob");
    let joyPointerId = null;

    function resetJoystick() {
      joyPointerId = null;
      state.joyVec = { x: 0, y: 0 };
      joyKnob.style.transform = "translate(0px, 0px)";
    }

    function updateJoystick(clientX, clientY) {
      const r = joyZone.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, maxR = r.width * 0.34;
      let dx = clientX - cx, dy = clientY - cy;
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      state.joyVec = { x: dx / maxR, y: dy / maxR };
    }

    joyZone.addEventListener("pointerdown", (e) => {
      joyPointerId = e.pointerId; joyZone.setPointerCapture(e.pointerId);
      updateJoystick(e.clientX, e.clientY);
    });
    joyZone.addEventListener("pointermove", (e) => { if (e.pointerId === joyPointerId) updateJoystick(e.clientX, e.clientY); });
    joyZone.addEventListener("pointerup", (e) => { if (e.pointerId === joyPointerId) resetJoystick(); });
    joyZone.addEventListener("pointercancel", resetJoystick);

    let dragging = false, lastX = 0, lastY = 0, draggedDist = 0;
    canvas.addEventListener("pointerdown", (e) => {
      if (dialog.open) return;
      dragging = true; lastX = e.clientX; lastY = e.clientY; draggedDist = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      draggedDist += Math.hypot(dx, dy);
      if (state.activeSceneTask) return;
      state.cam.targetPanX = null;
      const span = Math.max(360, window.innerWidth * 0.9);
      state.cam.panX = Math.max(0.0, Math.min(1.0, state.cam.panX - dx / span));
      state.player.x = (state.cam.panX - 0.5) * 10.0;
    });
    canvas.addEventListener("wheel", (e) => {
      if (dialog.open || state.activeSceneTask) return;
      e.preventDefault();
      state.cam.targetZoom = null;
      state.cam.zoom = Math.max(1.04, Math.min(1.42, state.cam.zoom - Math.sign(e.deltaY) * 0.05));
    }, { passive: false });
    canvas.addEventListener("pointercancel", () => { dragging = false; });
    canvas.addEventListener("pointerup", (e) => {
      if (!dragging) return; dragging = false;
      if (draggedDist < 9) {
        if (state.activeSceneTask) { closeSceneTask(); return; }
        const r = canvas.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
        let bestHit = null, bestDist = Infinity;
        for (let i = state.clickableScreenItems.length - 1; i >= 0; i--) {
          const hit = state.clickableScreenItems[i];
          const d = Math.hypot(hit.x - cx, hit.y - cy);
          if (d <= hit.radius && d < bestDist) { bestDist = d; bestHit = hit; }
        }
        if (bestHit) { triggerAction(bestHit.id); return; }
      }
    });

    // Synthetisierte regions-spezifische Offline-Klangkulissen (100 % WebAudio, 0 externe Dateien)
    let ambientTimer = null;

    function triggerNearestOrWaypoint() {
      if (state.focusedObj) { triggerAction(state.focusedObj.id); return; }
      const wp = getWaypointTarget(getRegionObjects());
      if (wp) triggerAction(wp.id);
    }

    window.addEventListener("keydown", (e) => {
      if (typeof isWalk3DActive === "function" && isWalk3DActive()) return;
      if (e.code === "Escape" && state.activeSceneTask) { closeSceneTask(); return; }
      if (dialog.open || state.activeSceneTask) return;
      state.keys.add(e.code);
      if (e.code === "KeyE") { e.preventDefault(); triggerNearestOrWaypoint(); }
    });
    window.addEventListener("keyup", (e) => state.keys.delete(e.code));
    window.addEventListener("blur", () => {
      state.keys.clear();
      dragging = false;
      resetJoystick();
    });

    document.getElementById("btn-world-interact").addEventListener("click", triggerNearestOrWaypoint);
    document.getElementById("btn-action-orb").addEventListener("click", triggerNearestOrWaypoint);
    document.getElementById("btn-open-codex").addEventListener("click", () => openCodexModal("train", "ALL"));
    document.getElementById("btn-open-map").addEventListener("click", () => openWorldMapModal("ALL"));
    document.getElementById("btn-walk-3d").addEventListener("click", () => openWalk3DWorld());
    document.getElementById("btn-open-3d").addEventListener("click", () => open3DAtelierModal());
    document.getElementById("minimap-wrap").addEventListener("click", () => openWorldMapModal("ALL"));
    document.getElementById("btn-region-pill").addEventListener("click", () => openWorldMapModal("ALL"));
    document.getElementById("btn-streak").addEventListener("click", openDailyModal);
    document.getElementById("btn-falcon").addEventListener("click", openSceneFalcon);
    document.getElementById("btn-quick-write").addEventListener("click", () => openWritingModal("ba"));
    document.getElementById("btn-daynight").addEventListener("click", () => {
      state.dayIdx = (state.dayIdx + 1) % DAY_PHASES.length;
      if (typeof syncWalk3DLighting === "function") syncWalk3DLighting();
      showToast(`Tageszeit: ${DAY_PHASES[state.dayIdx].de}`);
      updateUI();
    });
    document.getElementById("btn-autoread")?.addEventListener("click", toggleAutoRead);
    document.getElementById("btn-ambient").addEventListener("click", toggleAmbientAudio);

    if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }

    loadSave();
    resizeCanvas();
    updateUI();
    let lastTs = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!(typeof isWalk3DActive === "function" && isWalk3DActive())) {
        updateSimulation(dt);
        render3D();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
