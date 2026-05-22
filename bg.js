// ==========================================
// Three.js Interactive Chatbot Render Script
// ==========================================

// 1. Get container dimensions
const container = document.getElementById('chatbot-3d-canvas-container');
const getWidth = () => container ? container.clientWidth : 500;
const getHeight = () => container ? container.clientHeight : 480;

// 2. Scene Setup
const scene = new THREE.Scene();

// Parent group for chatbot to manage perfect centering and scaling animations
const chatbotGroup = new THREE.Group();
scene.add(chatbotGroup);

// 3. Camera Setup
const camera = new THREE.PerspectiveCamera(
    45, // Slightly narrower field of view for premium macro focus
    getWidth() / getHeight(),
    0.1,
    1000
);
camera.position.set(0, 0.2, 5.5); // Focus camera at natural chest-level vertical offset

// 4. Renderer Setup
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true // Transparent background to let CSS glass gradients show through
});
renderer.setSize(getWidth(), getHeight());
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Append renderer canvas to container
if (container) {
    container.appendChild(renderer.domElement);
} else {
    // Fallback to body
    const canvas = renderer.domElement;
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-1';
    canvas.style.pointerEvents = 'none';
    document.body.appendChild(canvas);
}

// 4.5 Initialize OrbitControls for user interaction
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Smooth drag inertia
controls.dampingFactor = 0.05;
controls.enableZoom = true;    // Allow user to zoom in/out
controls.enablePan = false;    // Disable panning to keep the robot perfectly centered
controls.minDistance = 3.5;    // Limit zooming in too close
controls.maxDistance = 8.0;    // Limit zooming out too far
controls.minPolarAngle = Math.PI / 4;   // Don't let user look straight down from top
controls.maxPolarAngle = Math.PI / 1.8; // Don't let user view from underneath
controls.autoRotate = true;     // Spin the model automatically when not dragged
controls.autoRotateSpeed = 3.0; // Smooth auto rotation speed

// 5. Model Loading Setup
const loader = new THREE.GLTFLoader();

// Dynamic scale adjusting function based on current container size
const updateModelScale = () => {
    if (chatbotGroup.children.length === 0) return;
    const width = getWidth();
    if (width < 400) {
        chatbotGroup.scale.set(0.65, 0.65, 0.65); // Scale down on small mobile screens
    } else if (width < 600) {
        chatbotGroup.scale.set(0.85, 0.85, 0.85); // Scale down slightly on tablet screens
    } else {
        chatbotGroup.scale.set(1.0, 1.0, 1.0);    // Default premium size on desktop
    }
};

// Global resize and dimensions trigger
const triggerResize = () => {
    const width = getWidth();
    const height = getHeight();

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    updateModelScale();
};

// Load the 3D chatbot model
loader.load(
    'assets/models/chatbot.glb',
    (gltf) => {
        const chatbot = gltf.scene;

        // Force matrix update to ensure accurate bounding box calculation
        chatbot.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(chatbot);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Offset the chatbot mesh so its centroid is at (0,0,0)
        chatbot.position.set(-center.x, -center.y, -center.z);

        // Create a wrapper to apply scaling independently of the centroid offset
        const wrapper = new THREE.Group();
        wrapper.add(chatbot);

        // Normalize model size: scale the wrapper so the maximum dimension is 2.5 units
        const maxDim = Math.max(size.x, size.y, size.z);
        const targetScale = 2.5 / maxDim;
        wrapper.scale.set(targetScale, targetScale, targetScale);

        // Traverse to enable shadow receipt and cast on child meshes
        wrapper.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
                
                // Enhance materials slightly for closer viewing
                if (child.material) {
                    child.material.roughness = Math.min(child.material.roughness, 0.4);
                    child.material.metalness = Math.max(child.material.metalness, 0.6);
                }
            }
        });

        // Add centered and scaled wrapper to parent group
        chatbotGroup.add(wrapper);
        
        // Trigger initial responsive scale adjustment and dimensions update
        triggerResize();
    },
    (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + '% loaded');
    },
    (error) => {
        console.error('An error occurred while loading the chatbot model:', error);
    }
);

// 6. Lighting Setup
// Soft ambient illumination for global visibility
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);

// Primary point light placed near object to enhance metallic reflections and green specular highlights
const primaryLight = new THREE.PointLight(0x7dbb7d, 2.5, 30);
primaryLight.position.set(3, 4, 3);
scene.add(primaryLight);

// Secondary colored fill light for deep neon jungle mood
const accentLight = new THREE.PointLight(0x2ecc71, 2, 30);
accentLight.position.set(-3, -3, 2);
scene.add(accentLight);

// Additional top rim light to highlight shoulders and top contours of the chatbot
const rimLight = new THREE.PointLight(0xffffff, 1.5, 30);
rimLight.position.set(0, 5, -2);
scene.add(rimLight);

// 7. Interactive Control Panel Logic
const setupControlPanel = () => {
    const btnRotate = document.getElementById('btn-rotate');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');
    const btnReset = document.getElementById('btn-reset');
    const swatches = document.querySelectorAll('.color-swatch');

    if (btnRotate) {
        btnRotate.addEventListener('click', () => {
            controls.autoRotate = !controls.autoRotate;
            if (controls.autoRotate) {
                btnRotate.classList.add('active');
                btnRotate.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/></svg>';
            } else {
                btnRotate.classList.remove('active');
                btnRotate.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>';
            }
        });
    }

    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', () => {
            const targetDistance = camera.position.distanceTo(controls.target);
            const newDistance = Math.max(controls.minDistance, targetDistance - 0.5);
            const direction = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
            camera.position.copy(controls.target).addScaledVector(direction, newDistance);
            controls.update();
        });
    }

    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', () => {
            const targetDistance = camera.position.distanceTo(controls.target);
            const newDistance = Math.min(controls.maxDistance, targetDistance + 0.5);
            const direction = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
            camera.position.copy(controls.target).addScaledVector(direction, newDistance);
            controls.update();
        });
    }

    if (btnReset) {
        btnReset.addEventListener('click', () => {
            camera.position.set(0, 0.2, 5.5);
            controls.target.set(0, 0, 0);
            controls.autoRotate = true;
            if (btnRotate) {
                btnRotate.classList.add('active');
                btnRotate.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/></svg>';
            }
            controls.update();
        });
    }

    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            
            const colorName = swatch.getAttribute('data-color');
            const chatbotSection = document.getElementById('chatbot');
            
            if (chatbotSection) {
                if (colorName === 'green') {
                    chatbotSection.style.setProperty('--highlight-color', '#7dbb7d');
                    chatbotSection.style.setProperty('--highlight-glow', 'rgba(125, 187, 125, 0.25)');
                    chatbotSection.style.setProperty('--accent-color', '#2f7a4a');
                    primaryLight.color.setHex(0x7dbb7d);
                    accentLight.color.setHex(0x2ecc71);
                } else if (colorName === 'cyan') {
                    chatbotSection.style.setProperty('--highlight-color', '#00e5ff');
                    chatbotSection.style.setProperty('--highlight-glow', 'rgba(0, 229, 255, 0.25)');
                    chatbotSection.style.setProperty('--accent-color', '#00838f');
                    primaryLight.color.setHex(0x00e5ff);
                    accentLight.color.setHex(0x006064);
                } else if (colorName === 'purple') {
                    chatbotSection.style.setProperty('--highlight-color', '#d500f9');
                    chatbotSection.style.setProperty('--highlight-glow', 'rgba(213, 0, 249, 0.25)');
                    chatbotSection.style.setProperty('--accent-color', '#4a148c');
                    primaryLight.color.setHex(0xd500f9);
                    accentLight.color.setHex(0x311b92);
                } else if (colorName === 'sunset') {
                    chatbotSection.style.setProperty('--highlight-color', '#ff6d00');
                    chatbotSection.style.setProperty('--highlight-glow', 'rgba(255, 109, 0, 0.25)');
                    chatbotSection.style.setProperty('--accent-color', '#e65100');
                    primaryLight.color.setHex(0xff6d00);
                    accentLight.color.setHex(0xff3d00);
                }
            }
        });
    });
};

// Start setup and bind event listeners
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        setupControlPanel();
        triggerResize();
    });
} else {
    setupControlPanel();
    triggerResize();
}

// 8. Animation Loop
const animate = () => {
    requestAnimationFrame(animate);

    // Update orbit controls for smooth drag damping and auto-rotation
    controls.update();

    if (chatbotGroup.children.length > 0) {
        // Ambient floating bobbing motion centered around origin
        const time = Date.now() * 0.001;
        chatbotGroup.position.y = -0.15 + Math.sin(time * 1.5) * 0.12;
    }

    renderer.render(scene, camera);
};
animate();

// 9. Resize Handling
window.addEventListener('resize', triggerResize);
