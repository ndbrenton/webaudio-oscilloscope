(function () {
  const audioEl = document.getElementById("audio");
  const trackSelect = document.getElementById("trackSelect");
  const playBtn = document.getElementById("playBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const unlockBtn = document.getElementById("resumeAudioCtxBtn");
  const canvas = document.getElementById("oscilloscope");
  const ctx = canvas.getContext("2d");

  let audioCtx = null;
  let analyser = null;
  let source = null;
  let dataArray = null;
  let animationId = null;

  function resizeCanvas() {
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(Math.floor(rect.width * ratio), 300);
    const height = Math.max(Math.floor((rect.width * 0.35) * ratio), 180);

    canvas.width = width;
    canvas.height = height;
  }

  function ensureAudioGraph() {
    if (audioCtx) return;

    const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextCtor();

    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 2048;

    source = audioCtx.createMediaElementSource(audioEl);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    const bufferLength = analyser.fftSize;
    dataArray = new Uint8Array(bufferLength);
  }

  async function unlockAudio() {
    ensureAudioGraph();
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }
  }

  function drawOscilloscope() {
    if (!analyser || !dataArray) return;

    analyser.getByteTimeDomainData(dataArray);

    ctx.fillStyle = "#0b0d12";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.lineWidth = 2;
    ctx.strokeStyle = "#00ffcc";
    ctx.beginPath();

    const sliceWidth = canvas.width / dataArray.length;
    let x = 0;

    for (let i = 0; i < dataArray.length; i += 1) {
      const v = dataArray[i] / 128.0;
      const y = (v * canvas.height) / 2;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      x += sliceWidth;
    }

    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();

    animationId = window.requestAnimationFrame(drawOscilloscope);
  }

  function startDrawing() {
    if (animationId) return;
    drawOscilloscope();
  }

  function stopDrawing() {
    if (!animationId) return;
    window.cancelAnimationFrame(animationId);
    animationId = null;
  }

  trackSelect.addEventListener("change", async () => {
    const selected = trackSelect.value;
    if (!selected) return;

    audioEl.src = selected;
    audioEl.load();

    try {
      await unlockAudio();
    } catch (err) {
      console.error("AudioContext unlock failed:", err);
    }
  });

  playBtn.addEventListener("click", async () => {
    try {
      await unlockAudio();

      if (!audioEl.src && trackSelect.value) {
        audioEl.src = trackSelect.value;
        audioEl.load();
      }

      await audioEl.play();
      startDrawing();
    } catch (err) {
      console.error("Playback failed:", err);
    }
  });

  pauseBtn.addEventListener("click", () => {
    audioEl.pause();
  });

  unlockBtn.addEventListener("click", async () => {
    try {
      await unlockAudio();
    } catch (err) {
      console.error("Unlock failed:", err);
    }
  });

  audioEl.addEventListener("play", startDrawing);
  audioEl.addEventListener("pause", stopDrawing);
  audioEl.addEventListener("ended", stopDrawing);

  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();
})();
