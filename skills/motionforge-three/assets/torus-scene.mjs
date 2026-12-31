export function mountTorus(container, THREE) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); }
  catch { return () => {}; }
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 30);
  camera.position.z = 4.5;
  const geometry = new THREE.TorusKnotGeometry(.7, .22, 96, 12);
  const material = new THREE.MeshNormalMaterial();
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);
  container.appendChild(renderer.domElement);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, running = false;
  function draw() { renderer.render(scene, camera); }
  function tick(time) { mesh.rotation.y = time / 3500; mesh.rotation.x = .35; draw(); }
  function sync() {
    const next = visible && !document.hidden && !media.matches;
    if (running === next) return;
    running = next;
    renderer.setAnimationLoop(next ? tick : null);
  }
  function resize() {
    const width = Math.max(1, container.clientWidth), height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    draw();
  }
  const ro = new ResizeObserver(resize);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  ro.observe(container); io.observe(container); resize();
  document.addEventListener('visibilitychange', sync);
  media.addEventListener('change', sync);
  return () => {
    renderer.setAnimationLoop(null); ro.disconnect(); io.disconnect();
    document.removeEventListener('visibilitychange', sync);
    media.removeEventListener('change', sync);
    geometry.dispose(); material.dispose(); renderer.dispose();
    renderer.domElement.remove();
  };
}
