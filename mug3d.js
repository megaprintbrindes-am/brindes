import * as THREE from "https://unpkg.com/three@0.160.0/build/three.module.js";

const section = document.querySelector(".mug-story");
const canvas = document.querySelector("#mugCanvas");
const fallback = document.querySelector(".mug-fallback");

if (section && canvas) {
  const stages = [
    {
      kicker: "01 / arte",
      title: "Layout posicionado para valorizar sua marca",
      text: "A prévia mostra logo, área útil e respiro visual antes de seguir para produção.",
      label: "ARTE",
      accent: "#49d6c5",
      secondary: "#f5d48b",
      rotation: -0.14,
      marker: new THREE.Vector3(-0.42, 0.42, 0.78),
    },
    {
      kicker: "02 / impressão",
      title: "Impressão em área ampla e de alta leitura",
      text: "A garrafa gira sutilmente para revelar a aplicação, cobertura e impacto visual do brinde.",
      label: "PRINT",
      accent: "#f5d48b",
      secondary: "#ff5f8f",
      rotation: 0.22,
      marker: new THREE.Vector3(0.42, -0.18, 0.78),
    },
    {
      kicker: "03 / acabamento",
      title: "Textura, brilho e acabamento percebidos no detalhe",
      text: "Reflexos suaves destacam o material, a tampa e o acabamento final do produto.",
      label: "FINISH",
      accent: "#ffffff",
      secondary: "#49d6c5",
      rotation: -0.34,
      marker: new THREE.Vector3(-0.38, -1.22, 0.76),
    },
    {
      kicker: "04 / conferência",
      title: "Conferência visual antes da entrega",
      text: "O conjunto fecha com revisão, alinhamento da arte e apresentação pronta para aprovação.",
      label: "OK",
      accent: "#ff5f8f",
      secondary: "#f5d48b",
      rotation: 0.12,
      marker: new THREE.Vector3(0.34, 1.62, 0.62),
    },
  ];

  const detailCard = section.querySelector(".mug-detail-card");
  const detailKicker = section.querySelector("[data-mug-kicker]");
  const detailTitle = section.querySelector("[data-mug-title]");
  const detailText = section.querySelector("[data-mug-text]");
  const renderer = createRenderer(canvas);

  if (!renderer) {
    showFallback();
  } else {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const clock = new THREE.Clock();
    const artCanvas = document.createElement("canvas");
    const artContext = artCanvas.getContext("2d");
    const logoImage = new Image();

    let currentStage = -1;
    let progress = 0;
    let scrollVelocity = 0;
    let lastScrollY = window.scrollY;
    let targetRotationY = stages[0].rotation;
    let targetMarker = stages[0].marker.clone();

    artCanvas.width = 1200;
    artCanvas.height = 860;

    const artTexture = new THREE.CanvasTexture(artCanvas);
    artTexture.colorSpace = THREE.SRGBColorSpace;
    artTexture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    const { bottle, marker, markerGlow } = createBottle(artTexture);
    const sceneRig = new THREE.Group();
    sceneRig.add(bottle);
    sceneRig.add(marker);
    sceneRig.add(markerGlow);
    scene.add(sceneRig);

    scene.add(new THREE.AmbientLight(0xffffff, 1.55));

    const keyLight = new THREE.DirectionalLight(0xffffff, 3.6);
    keyLight.position.set(-3.5, 4.8, 5.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x9ffff4, 2.4);
    rimLight.position.set(4, 2.4, -3);
    scene.add(rimLight);

    const stageLight = new THREE.PointLight(0xf5d48b, 13, 9);
    stageLight.position.set(-2, -0.6, 3.6);
    scene.add(stageLight);

    const floorGlow = createFloorGlow();
    scene.add(floorGlow);

    logoImage.onload = () => drawArtwork(stages[0]);
    logoImage.src = "assets/logo.png";
    drawArtwork(stages[0]);
    updateStage(0, true);
    resize();
    updateFromScroll();
    animate();

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", updateFromScroll, { passive: true });

    function createBottle(texture) {
      const group = new THREE.Group();

      const steel = new THREE.MeshPhysicalMaterial({
        color: 0xf6f8f8,
        roughness: 0.23,
        metalness: 0.18,
        clearcoat: 0.72,
        clearcoatRoughness: 0.18,
      });

      const darkSteel = new THREE.MeshPhysicalMaterial({
        color: 0x101820,
        roughness: 0.26,
        metalness: 0.46,
        clearcoat: 0.35,
      });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.82, 3.12, 144), steel);
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.74, 0.58, 144), steel);
      shoulder.position.y = 1.85;
      group.add(shoulder);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.34, 0.74, 96), steel);
      neck.position.y = 2.42;
      group.add(neck);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.32, 0.38, 96), darkSteel);
      cap.position.y = 3.0;
      group.add(cap);

      const capRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.018, 12, 96), steel);
      capRing.rotation.x = Math.PI / 2;
      capRing.position.y = 2.79;
      group.add(capRing);

      const base = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.026, 14, 144), steel);
      base.rotation.x = Math.PI / 2;
      base.position.y = -1.57;
      group.add(base);

      const labelMaterial = new THREE.MeshPhysicalMaterial({
        map: texture,
        transparent: true,
        roughness: 0.18,
        clearcoat: 0.62,
        clearcoatRoughness: 0.18,
        side: THREE.DoubleSide,
      });

      const label = new THREE.Mesh(
        new THREE.CylinderGeometry(0.835, 0.835, 1.42, 96, 1, true, -0.72, 1.44),
        labelMaterial,
      );
      label.position.y = -0.18;
      group.add(label);

      const leftReflection = createReflection(-0.46, 0.42, 0.842, 0.08, 2.65, 0.2);
      const rightReflection = createReflection(0.48, 0.12, 0.84, 0.055, 2.25, 0.13);
      group.add(leftReflection, rightReflection);

      const markerMaterial = new THREE.MeshBasicMaterial({
        color: 0xf5d48b,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
      });
      const markerMesh = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.118, 48), markerMaterial);
      markerMesh.position.copy(stages[0].marker);

      const markerGlowMesh = new THREE.Mesh(
        new THREE.RingGeometry(0.13, 0.16, 48),
        new THREE.MeshBasicMaterial({
          color: 0x49d6c5,
          transparent: true,
          opacity: 0.3,
          depthWrite: false,
        }),
      );
      markerGlowMesh.position.copy(stages[0].marker);

      group.rotation.set(0.02, stages[0].rotation, 0);
      group.position.set(0, -0.1, 0);

      return { bottle: group, marker: markerMesh, markerGlow: markerGlowMesh };
    }

    function createReflection(x, y, z, width, height, opacity) {
      const reflection = new THREE.Mesh(
        new THREE.PlaneGeometry(width, height),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      );
      reflection.position.set(x, y, z);
      reflection.rotation.y = x < 0 ? -0.2 : 0.2;
      return reflection;
    }

    function createFloorGlow() {
      const glowGroup = new THREE.Group();
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.25, 1.28, 160),
        new THREE.MeshBasicMaterial({
          color: 0x49d6c5,
          transparent: true,
          opacity: 0.16,
          side: THREE.DoubleSide,
        }),
      );
      ring.scale.set(1, 0.42, 1);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = -1.72;
      glowGroup.add(ring);
      return glowGroup;
    }

    function drawArtwork(stage) {
      if (!artContext) return;

      const { width, height } = artCanvas;
      artContext.clearRect(0, 0, width, height);

      const gradient = artContext.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(0.28, "rgba(255,255,255,0.96)");
      gradient.addColorStop(0.72, "rgba(255,255,255,0.96)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      artContext.fillStyle = gradient;
      artContext.fillRect(0, 0, width, height);

      artContext.globalAlpha = 0.9;
      drawBlob(880, 150, 210, stage.secondary);
      drawBlob(290, 710, 260, stage.accent);
      artContext.globalAlpha = 1;

      artContext.fillStyle = "#101820";
      artContext.font = "900 120px Arial, sans-serif";
      artContext.fillText(stage.label, 178, 510);

      artContext.font = "800 42px Arial, sans-serif";
      artContext.fillStyle = "rgba(16, 24, 32, 0.68)";
      artContext.fillText("Megaprint personalizada", 184, 570);

      artContext.fillStyle = stage.accent;
      roundedRect(184, 628, 330, 26, 999);
      artContext.fill();

      artContext.fillStyle = stage.secondary;
      roundedRect(536, 628, 164, 26, 999);
      artContext.fill();

      artContext.save();
      artContext.translate(190, 180);
      if (logoImage.complete && logoImage.naturalWidth) {
        const ratio = logoImage.naturalWidth / logoImage.naturalHeight;
        artContext.drawImage(logoImage, 0, 0, 128 * ratio, 128);
      } else {
        artContext.fillStyle = "#101820";
        artContext.font = "900 72px Arial, sans-serif";
        artContext.fillText("Megaprint", 0, 86);
      }
      artContext.restore();

      artContext.strokeStyle = "rgba(16, 24, 32, 0.12)";
      artContext.lineWidth = 4;
      roundedRect(790, 360, 200, 200, 34);
      artContext.stroke();

      artContext.fillStyle = "rgba(16, 24, 32, 0.84)";
      artContext.font = "900 72px Arial, sans-serif";
      artContext.fillText(stage.kicker.slice(0, 2), 858, 492);

      artTexture.needsUpdate = true;
    }

    function drawBlob(x, y, size, color) {
      const gradient = artContext.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      artContext.fillStyle = gradient;
      artContext.beginPath();
      artContext.arc(x, y, size, 0, Math.PI * 2);
      artContext.fill();
    }

    function roundedRect(x, y, width, height, radius) {
      const r = Math.min(radius, width / 2, height / 2);
      artContext.beginPath();
      artContext.moveTo(x + r, y);
      artContext.arcTo(x + width, y, x + width, y + height, r);
      artContext.arcTo(x + width, y + height, x, y + height, r);
      artContext.arcTo(x, y + height, x, y, r);
      artContext.arcTo(x, y, x + width, y, r);
      artContext.closePath();
    }

    function updateFromScroll() {
      const rect = section.getBoundingClientRect();
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const nextProgress = THREE.MathUtils.clamp(-rect.top / scrollable, 0, 1);
      const nextStage = Math.min(stages.length - 1, Math.max(0, Math.floor(nextProgress * stages.length)));

      scrollVelocity = THREE.MathUtils.clamp((window.scrollY - lastScrollY) / 140, -1, 1);
      lastScrollY = window.scrollY;
      progress = nextProgress;
      section.style.setProperty("--mug-progress", progress.toFixed(4));
      updateStage(nextStage);
    }

    function updateStage(index, immediate = false) {
      if (index === currentStage && !immediate) return;

      currentStage = index;
      const stage = stages[index];
      targetRotationY = stage.rotation;
      targetMarker = stage.marker.clone();
      section.dataset.stage = String(index);
      drawArtwork(stage);

      if (!detailCard || !detailKicker || !detailTitle || !detailText) return;

      const applyText = () => {
        detailKicker.textContent = stage.kicker;
        detailTitle.textContent = stage.title;
        detailText.textContent = stage.text;
        detailCard.classList.remove("is-changing");
      };

      if (immediate) {
        applyText();
        return;
      }

      detailCard.classList.add("is-changing");
      window.setTimeout(applyText, 180);
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.floor(bounds.width));
      const height = Math.max(1, Math.floor(bounds.height));

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.set(0, 0.24, width < 520 ? 7.2 : 6.2);
      camera.updateProjectionMatrix();
    }

    function animate() {
      const elapsed = clock.getElapsedTime();
      const stage = stages[currentStage] || stages[0];
      const localStageProgress = progress * stages.length - currentStage;
      const presentationSweep = THREE.MathUtils.clamp(localStageProgress, 0, 1) * 0.12;
      const float = Math.sin(elapsed * 1.28) * 0.025;

      bottle.rotation.y = THREE.MathUtils.lerp(bottle.rotation.y, targetRotationY + presentationSweep, 0.075);
      bottle.rotation.x = THREE.MathUtils.lerp(bottle.rotation.x, 0.025 + float, 0.065);
      bottle.rotation.z = THREE.MathUtils.lerp(bottle.rotation.z, scrollVelocity * 0.025, 0.06);
      bottle.position.y = THREE.MathUtils.lerp(bottle.position.y, -0.1 + float, 0.06);

      marker.position.lerp(targetMarker, 0.12);
      markerGlow.position.lerp(targetMarker, 0.12);
      marker.rotation.z = elapsed * 1.8;
      markerGlow.rotation.z = -elapsed * 1.15;
      marker.scale.setScalar(1 + Math.sin(elapsed * 4.2) * 0.08);
      markerGlow.scale.setScalar(1.15 + Math.sin(elapsed * 3) * 0.16);
      marker.material.color.set(stage.secondary);
      markerGlow.material.color.set(stage.accent);

      stageLight.color.set(stage.secondary);
      stageLight.intensity = THREE.MathUtils.lerp(stageLight.intensity, 11 + Math.abs(scrollVelocity) * 3, 0.08);
      floorGlow.rotation.z = elapsed * 0.12;
      floorGlow.children[0].material.color.set(stage.accent);

      scrollVelocity *= 0.9;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
  }
}

function createRenderer(targetCanvas) {
  try {
    const renderer = new THREE.WebGLRenderer({
      canvas: targetCanvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    return renderer;
  } catch (error) {
    return null;
  }
}

function showFallback() {
  canvas.style.display = "none";
  if (fallback) {
    fallback.style.display = "grid";
  }
}
