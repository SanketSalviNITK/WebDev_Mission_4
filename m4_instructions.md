# Antigravity Prompt: Load External `.glb` Model into Existing Three.js Background Scene

You are an expert Three.js developer. Update the existing `bg.js` file to replace or extend the current geometry-based scene by loading an external `.glb` model using `GLTFLoader`.

## Objective

Modify the existing Three.js background system so it loads and renders an external 3D model inside the scene.

The model must be loaded from:

```text id="7c8r5x"
WebDev_Mission_4/assets/models/chatbot.glb
```

The loaded model should appear centered, scaled correctly, and slowly rotate.

---

## File To Update

Modify:

```text id="w1j0m9"
bg.js
```

Do not create additional JavaScript files unless required.

---

## Step 1 — Import GLTFLoader

Import `GLTFLoader` from the official Three.js CDN.

Use:

```javascript id="s2f8vp"
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.128/examples/jsm/loaders/GLTFLoader.js';
```

Ensure compatibility with the current Three.js version already used in the project.

If required, convert `bg.js` to module usage.

Update script loading in `index.html` if necessary:

```html id="r9m4kn"
<script type="module" src="bg.js"></script>
```

---

## Step 2 — Create Loader

Initialize:

```javascript id="f3p1yt"
const loader = new GLTFLoader();
```

Load the model:

```javascript id="m8x6la"
loader.load(
    '[PATH_TO_YOUR_GLB_FILE]',
    ...
);
```

Use the exact provided path.

---

## Step 3 — Store Model Reference

Create a global variable:

```javascript id="k6n4dr"
let model;
```

Assign:

```javascript id="7t5wbc"
model = gltf.scene;
```

This reference will be used for animation.

---

## Step 4 — Scale Model

Scale uniformly using:

```javascript id="j4r2px"
model.scale.set(
    [SCALE_NUMBER],
    [SCALE_NUMBER],
    [SCALE_NUMBER]
);
```

Apply the same value to X, Y, and Z.

---

## Step 5 — Center Position

Place the model in the center of the scene:

```javascript id="d5v7zm"
model.position.set(
    0,
    0,
    0
);
```

Requirements:

* Center aligned
* Fully visible in camera view
* Not clipped
* Adjust camera distance if needed

---

## Step 6 — Add Model To Scene

After loading:

```javascript id="q8b2wh"
scene.add(model);
```

Ensure lights affect the object correctly.

---

## Step 7 — Animation Logic

Update the existing animation loop.

Add slow Y-axis rotation:

```javascript id="n3m8fx"
if(model){
    model.rotation.y += 0.003;
}
```

Requirements:

* Smooth motion
* Continuous rotation
* Slow speed
* Preserve existing render loop

Target behavior:

```text id="z7k4qp"
Floating animated chatbot assistant
```

---

## Step 8 — Error Handling

Add callbacks:

```javascript id="v5t9rc"
onLoad
onProgress
onError
```

Log loading state and errors:

```javascript id="b1x4qn"
console.log(...)
console.error(...)
```

---

## Step 9 — Preserve Existing Scene

Keep existing:

* Scene setup
* Camera
* Renderer
* Background canvas
* Lighting
* Resize handling
* Glassmorphism UI integration

Only replace the primitive geometry if necessary.

---

## Step 10 — Responsive Requirements

Keep support for:

* Desktop
* Tablet
* Mobile

Maintain:

```javascript id="e2v8ml"
window.addEventListener(
    "resize",
    ...
);
```

Update:

* Camera aspect ratio
* Projection matrix
* Renderer size

---

## Suggested Structure

```javascript id="h6r1zs"
// Imports

// Scene

// Camera

// Renderer

// Lights

// GLTF Loader

// Model Load

// Animation

// Resize
```

---

## Final Requirement

Return only the updated contents of:

```text id="u9c5wd"
bg.js
```

No explanations.

No markdown fences.

No extra commentary.
