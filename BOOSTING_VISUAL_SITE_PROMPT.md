# Boosting Visual Explainer — Full Build Specification
### A scroll-driven, anime.js-powered interactive website

---

## 0. Document Purpose

This is a complete, unambiguous build specification. Every section, animation, visual, interaction and timing is described in enough detail that any developer (or AI) can implement it without guessing. Nothing is left to interpretation.

---

## 1. Core Philosophy & Aesthetic Vision

### What this site IS
- A **scroll-driven cinematic experience** — not a webpage you read, but a story you move through
- Every concept is **shown visually first**, explained in text second
- Mathematical formulas are **never shown cold** — always preceded by an analogy, followed by a concrete number example
- The experience should feel like **3Blue1Brown meets anime.js** — rigorous but beautiful

### What this site is NOT
- Not a normal scrolling article
- Not slides with "next" buttons
- Not a dashboard with static charts
- Not anything that looks like a generic educational blog

### Visual Language
- **Palette:** White `#ffffff` background, near-black `#0a0a0a` text, AdaBoost accent `#e8572a` (warm orange-red), GBM accent `#2563eb` (electric blue), gold highlight `#f0b429`
- **Typography:** Display headings in `Syne` 800 weight (massive, tight kerning), body in `DM Sans` 300–400, code/math in `DM Mono`
- **Motion philosophy:** Nothing snaps. Everything eases. Prefer `easeOutExpo` for entries, `easeInOutQuad` for transitions, spring physics for interactive elements
- **Spatial design:** Generous whitespace. Asymmetric layouts. Elements that overlap, bleed off-screen, and break the grid intentionally
- **No borders as decoration** — borders only to separate functional regions
- **Depth:** Use `perspective`, `rotateX`, `rotateY`, `translateZ` to create genuine 3D layering, not flat cards with box-shadows

---

## 2. Technical Stack

```
HTML5 + Vanilla JS + CSS3
anime.js v3.2.2 (CDN)
Google Fonts: Syne 800, DM Sans 300/400/500, DM Mono 400
D3.js v7 (CDN) — for tree diagrams and data visualisations
Three.js r128 (CDN) — for the 3D particle/node scene in the hero
NO frameworks. Single HTML file. All CSS inline in <style>. All JS inline in <script>.
```

### Libraries to import (in order):
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
```

---

## 3. Scroll Engine Architecture

### How scrolling works
Use a **pinned scroll system** — NOT native scroll positions triggering CSS transitions.

```
Total page scroll height = sum of all "scene" heights
Each scene is pinned (position:sticky or JS-driven) for its duration
As user scrolls within a scene's range, a progress value 0→1 is computed
All animations within that scene are driven by that progress value
```

### Implementation pattern:
```javascript
// Each scene registers itself:
const scenes = [
  { id: 'hero',      scrollStart: 0,    scrollEnd: 800  },
  { id: 'concept',   scrollStart: 800,  scrollEnd: 2400 },
  { id: 'adaboost',  scrollStart: 2400, scrollEnd: 5000 },
  { id: 'gbm',       scrollStart: 5000, scrollEnd: 7600 },
  { id: 'compare',   scrollStart: 7600, scrollEnd: 9200 },
  { id: 'family',    scrollStart: 9200, scrollEnd: 10800 },
  { id: 'takeaway',  scrollStart: 10800, scrollEnd: 12000 },
];

// Master scroll handler:
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  scenes.forEach(scene => {
    const progress = Math.min(1, Math.max(0,
      (scrollY - scene.scrollStart) / (scene.scrollEnd - scene.scrollStart)
    ));
    updateScene(scene.id, progress);
  });
});
```

### Scene container structure:
```html
<div class="scene-wrapper" id="scene-[name]" style="height:[N]px; position:relative;">
  <div class="scene-sticky" style="position:sticky; top:0; height:100vh; overflow:hidden;">
    <!-- all visual content here -->
  </div>
</div>
```

---

## 4. Scene-by-Scene Specification

---

### SCENE 1: Hero (scroll range 0–800px)

#### Layout
- Full viewport. Black background `#0a0a0a`. White text.
- Three.js canvas fills entire background (see §5.1)
- Centered content column, max-width 900px

#### Static content (visible from scroll=0)
```
[tiny eyebrow text, DM Mono, 11px, gold color, letter-spacing 0.15em]
"A VISUAL DEEP-DIVE INTO MACHINE LEARNING"

[massive display heading, Syne 800, clamp(64px, 10vw, 140px), -4px letter-spacing]
Line 1: "From Weak"
Line 2: "to" [in orange] "Strong"

[subheading, DM Sans 300, 20px, white 60% opacity]
"AdaBoost and Gradient Boosting — understood completely,
from first principles to full mathematics."

[two pill badges]
● AdaBoost  ● Gradient Boosting

[scroll prompt at bottom]
"SCROLL TO BEGIN" + animated down-chevron
```

#### Animation: progress 0→0.3
- All text elements fade in with staggered `translateY(-30px → 0)` and `opacity(0 → 1)`, stagger 120ms
- Three.js nodes animate in (see §5.1)

#### Animation: progress 0.3→0.7
- Heading text scales very slightly: `scale(1 → 1.04)` — parallax feel
- Three.js nodes drift upward slowly

#### Animation: progress 0.7→1.0
- All hero content fades out: `opacity(1 → 0)`, `translateY(0 → -60px)`
- Three.js canvas fades to white (background color transition begins)
- This transitions seamlessly into Scene 2

---

### SCENE 2: The Concept — "What is Boosting?" (scroll range 800–2400px)

**This scene has 4 sub-steps driven by scroll progress 0→1**

#### Sub-step A: progress 0→0.25 — "The Building Block"
Animate in:
```
[section eyebrow] "01 — THE BIG IDEA"

[heading, massive] "What is a weak learner?"

[animated D3 decision stump — see §5.2]
A single decision tree with ONE split. The tree draws itself:
- Root node fades in (circle, white bg, ink border)
- Left branch draws as a SVG line (stroke-dashoffset animation, 600ms)
- Right branch draws simultaneously
- Left leaf node slides in from left
- Right leaf node slides in from right
- Labels appear last: "Correct? 52%" on left, "Correct? 48%" on right

[text below tree]
"A decision stump: just one split. Barely better than flipping a coin.
On its own — nearly useless."
```

#### Sub-step B: progress 0.25→0.5 — "Chaining them"
Previous content slides left and shrinks as new content enters from right:
```
[heading] "But chain them together..."

[animated sequence — 4 stumps appearing one by one]
4 small decision stumps appear from right, sliding in at stagger 150ms each
An arrow connects stump 1 → stump 2 → stump 3 → stump 4
Arrow draws itself (stroke-dashoffset) after each stump appears
Below each stump: "Fixes round 1's mistakes", "Fixes round 2's", etc.

[animated accuracy bar]
A horizontal progress bar labeled "Ensemble accuracy"
Fills incrementally: 52% → 61% → 71% → 83% → 91%
Each fill triggered as the corresponding stump appears
Numbers animate (count up) using anime.js
```

#### Sub-step C: progress 0.5→0.75 — "The Key Question"
```
[full-width dark strip appears, slides in from bottom]
Background: #0a0a0a, white text, padding 80px

[large centered text, Syne 700]
"The key question every boosting
algorithm answers differently:"

[after 400ms delay, gold accent text appears character by character]
'"How do you force the next model to
 focus on what the current one gets wrong?"'

[below, two answer cards slide in from left and right]
Left card (orange): "AdaBoost → Reweight the data"
Right card (blue): "Gradient Boosting → Fit the errors directly"
Cards have subtle 3D tilt on hover (rotateX, rotateY ±8deg)
```

#### Sub-step D: progress 0.75→1.0
```
[the two answer cards drift apart horizontally]
[between them, a connecting line draws itself]
[label appears on the line] "Same goal. Different paths."
[fade to white, preparing for Scene 3]
```

---

### SCENE 3: AdaBoost (scroll range 2400–5000px)

**7 sub-steps. This is the longest and most visual scene.**

#### Sub-step A (progress 0→0.14): Title reveal
```
Background: warm off-white #fdf8f5
Large heading with orange underline that draws itself left-to-right
"AdaBoost" — Syne 800, 100px
Underline: 3px orange line, animates stroke-dashoffset 0→full width in 800ms
Subtitle fades in: "Adaptive Boosting — Freund & Schapire, 1995"
```

#### Sub-step B (progress 0.14→0.28): The Dataset
```
[heading] "Meet the data"

[animated dot grid — 20 dots in a 4×5 grid]
Each dot is a training example. They fall in from above, staggered (anime.stagger with grid option).
10 dots are orange circles (class A), 10 are blue squares (class B).
They land and slightly bounce (spring easing).
All dots start same size (= equal weight).

[label] "20 training examples. All equally important. For now."
```

#### Sub-step C (progress 0.28→0.42): Round 1 — First weak learner
```
[animated decision boundary appears]
A vertical dashed line sweeps in from left, passing through the dot grid.
It misclassifies 4 dots (they pulse red briefly to indicate wrong).

[label appears next to boundary]
"Weak learner 1: 80% correct (4 mistakes)"

[trust score badge animates in, top-right]
"Trust: α₁ = 2.20" — number counts up from 0
Gold badge with subtle glow pulse animation

[wrong dots scale up to 1.5× size]
The 4 misclassified dots grow larger (anime scale 1→1.5, spring easing)
[label below] "Wrong examples get heavier"

[correct dots scale down to 0.7×]
Simultaneously the 16 correct dots shrink
[label below] "Correct examples get lighter"
```

#### Sub-step D (progress 0.42→0.56): Round 2
```
[old decision boundary fades out]
[new diagonal decision boundary sweeps in]
This one correctly classifies the previously-wrong dots, 
but misclassifies 3 others (which are now small from last round)

[weight visualization bar chart animates in beside the dots]
A horizontal bar chart with 20 bars (one per example)
Bar height = current weight
Wrong examples from round 1 have tall bars
Previously-correct have short bars

[formula card slides in from right]
"D_{t+1}(i) = D_t(i) × β_t (if correct)"
"            D_t(i) × 1   (if wrong)"
Expand button — on click, shows full worked example
```

#### Sub-step E (progress 0.56→0.70): Rounds 3–5 (fast montage)
```
[3 more decision boundaries flash in and out in sequence]
Each round: 
- New boundary appears (400ms)
- Misclassified dots pulse red (200ms) 
- Weights update — bar chart animates (600ms)
- Trust score for this round appears briefly (300ms)

[running list on right side builds up:]
"Round 1: α = 2.20"
"Round 2: α = 1.75"
"Round 3: α = 1.40"
"Round 4: α = 1.15"
"Round 5: α = 0.88"
Each line slides in from right as its round completes.
```

#### Sub-step F (progress 0.70→0.85): The Final Vote
```
[all 5 decision boundaries visible simultaneously, each slightly transparent]
[animated "voting" visualization]
For a test point (new dot that drops in from top):
Each boundary "votes" — a colored beam shoots from the boundary to the test point
Beams have different thicknesses proportional to α values
5 beams → consolidate into 1 thick beam pointing to "CLASS A" label
[label] "Weighted majority vote. Thicker beam = more trust."
```

#### Sub-step G (progress 0.85→1.0): The Warning
```
[red warning card slides up from bottom]
"⚠️ The Achilles' Heel"
"If even a few training examples are mislabelled or extreme outliers,
AdaBoost gives them exponentially high weights. The whole model breaks."

[demonstration: one dot becomes a giant red circle, crowds out others]
One dot animates to 4× size with pulsing red glow
The weight bar chart shows it completely dominating all other bars
[label] "This is why Gradient Boosting was invented."

[transition: scene fades, "dominance" visualization shrinks and disappears]
```

---

### SCENE 4: Gradient Boosting (scroll range 5000–7600px)

**6 sub-steps.**

#### Sub-step A (progress 0→0.17): Title
```
Background transitions from warm white to cool white #f0f4ff
"Gradient Boosting" — Syne 800, blue color, underline draws in blue
"Jerome Friedman, 2001"
```

#### Sub-step B (progress 0.17→0.33): Residuals explained
```
[heading] "Forget reweighting. Fit the errors."

[animated house price regression visualization]
Scatter plot draws itself: 6 points appear one by one (stagger 100ms)
X-axis: "House size" — axis line draws left to right
Y-axis: "Price (£k)" — axis line draws bottom to top
Axis labels fade in after lines finish

[a flat horizontal line animates in]
Label: "F₀: Initial prediction = mean = £303k"
All 6 points have a vertical line connecting them to this flat line
These vertical lines animate in (height 0 → actual height, stagger 80ms)
These are the RESIDUALS — colored blue for positive, orange for negative
[label] "Residuals: how wrong are we right now?"
```

#### Sub-step C (progress 0.33→0.50): Tree 1 fits residuals
```
[the scatter plot morphs — Y-axis relabels to "Residual"]
[6 points jump to their residual values — spring animation]

[a decision tree animates in beside the scatter plot]
The tree has 2 splits, 4 leaves
Nodes draw in top-down, branches draw after each node
Leaf values shown: +74, -35, +81, -22 (the predicted residuals)

[animated update]
Arrow from tree output → original predictions
"F₁ = F₀ + 0.1 × tree₁"
Numbers on the scatter plot update: residuals shrink visibly
Bar chart of residual sizes shows all bars getting shorter

[learning rate explainer card]
"Why × 0.1? The learning rate ν prevents over-correction.
Small steps → better generalization → fewer mistakes long-term."
Visual: two paths — one giant step (overshoots), one small steps (lands precisely)
```

#### Sub-step D (progress 0.50→0.67): Trees 2–4 (progressive correction)
```
[the residual bar chart is center stage now]
[4 more trees are added in sequence, each round:]
  - A small tree icon fades in and joins a growing row of trees (bottom of screen)
  - The residual bars animate shorter
  - A "Total error" number counts down: 180 → 120 → 72 → 41 → 22
[running counter in top-right, prominent] "Trees added: 1 → 2 → 3 → 4"

[all 4 trees in the row glow briefly as they collectively make a prediction]
Caption: "Not one model. An orchestra."
```

#### Sub-step E (progress 0.67→0.83): Loss function flexibility
```
[three cards rotate in like a 3D carousel / wheel]
Card 1 (front): "Squared Error — fit the residuals exactly"
Card 2 (left): "Huber Loss — cap the influence of outliers"
Card 3 (right): "Log-Loss — probabilistic classification"

[each card has a mini animated chart showing its loss curve]
The loss curves draw themselves (SVG path stroke-dashoffset animation)
Hovering a card brings it to front with 3D perspective rotation

[below the carousel]
"Same algorithm. Swap the loss function. Completely different behavior."
```

#### Sub-step F (progress 0.83→1.0): The Unification
```
[split screen: left=AdaBoost orange, right=GBM blue]

[from the left, text rises:]
"AdaBoost: exponential loss reweighting"

[from the right, text rises:]
"GBM: gradient descent on any loss"

[center: a connecting bridge draws in, glowing gold]
"AdaBoost = GBM with L(y,F) = e^(-yF)"

[the orange side and blue side slowly merge color toward gold in the center]
[text appears on the bridge]
"The same framework. AdaBoost is just one special case."
```

---

### SCENE 5: Side-by-Side Comparison (scroll range 7600–9200px)

#### Layout
Two tall panels, side by side. Left: AdaBoost (warm bg). Right: GBM (cool bg).
Pinned. As user scrolls, comparison rows build up one at a time.

#### Row animation (8 rows total):
```
Each row appears as scroll progresses:
- Row label slides in from center (translateX 0, opacity 0 → 1)
- Left cell slides in from left
- Right cell slides in from right
- Stagger: each new row appears after 12% additional scroll

Rows:
1. Core mechanism
2. Loss function (Fixed vs Flexible)
3. Noise handling (Sensitive 🔴 vs Robust 🟢)
4. Task types
5. Feature importance
6. Real-world use case
7. Famous implementations
8. "When to use"
```

#### Interactive element:
```
A small toggle button: "Show formulas / Hide formulas"
When toggled, formula rows slide down from each cell (height 0→auto, 400ms)
Formulas appear in DM Mono with color syntax highlighting
```

#### Bottom of scene:
```
[dramatic single line, full width, Syne 700, 48px]
"In practice? Use XGBoost. It's GBM, engineered to perfection."
This line reveals character by character (not stagger-by-word but letter-by-letter, 20ms per character)
```

---

### SCENE 6: The ML Family Tree (scroll range 9200–10800px)

#### Visual: Animated tree diagram built with D3 + anime.js

```
The tree is a proper node-link diagram:
Root: "Supervised ML"
├── Linear Models
└── Tree-Based Models
    ├── Decision Tree (single node, draws first)
    ├── Ensemble Methods
    │   ├── Parallel (Bagging)
    │   │   ├── Bagging
    │   │   └── Random Forest  ← glows green
    │   └── Sequential (Boosting)
    │       ├── AdaBoost  ← glows orange
    │       ├── Gradient Boosting  ← glows blue
    │       └── XGBoost / LightGBM  ← glows gold
```

#### Animation sequence (driven by scroll progress):
```
progress 0.00→0.15: Root node fades in and scales from 0→1 (spring)
progress 0.15→0.25: "Supervised ML" branches draw to children (stroke-dashoffset)
progress 0.25→0.35: "Tree-Based Models" branch + node appear
progress 0.35→0.50: "Decision Tree" appears with leaf icon
progress 0.50→0.60: "Ensemble Methods" splits into Parallel and Sequential
progress 0.60→0.70: Parallel branch → Bagging → Random Forest (green glow pulses)
progress 0.70→0.80: Sequential branch → AdaBoost (orange glow, node slightly larger)
progress 0.80→0.90: Gradient Boosting (blue glow, node even larger)
progress 0.90→1.00: XGBoost / LightGBM (gold glow, largest node, subtle particle burst)
```

Each node:
- Is a circle with label below
- Hover: zooms to 1.2×, shows tooltip with 2-sentence description
- Color indicates type (single=grey, bagging=green, boosting=orange/blue)
- Lines between nodes are bezier curves, draw using stroke-dashoffset

#### Below the tree:
```
Two comparison cards that flip (CSS 3D card flip on hover):
Card 1 front: "Parallel methods (Bagging)" — Back: "Trains independently. Reduces variance."
Card 2 front: "Sequential methods (Boosting)" — Back: "Each model learns from the last. Reduces bias AND variance."
```

---

### SCENE 7: Key Takeaways (scroll range 10800–12000px)

#### Background: near-black `#0a0a0a`

#### 5 takeaway items, each revealed by scroll:
```
Each item:
- A large number (01–05) in DM Mono, gold, 80px, partially off-screen left
- A bold statement in Syne 700, 32px, white
- A supporting sentence in DM Sans 300, 18px, white 50% opacity

Animation per item:
- Number slides in from left (translateX -80px → 0, opacity 0→1)
- Statement rises from below (translateY 30px → 0, opacity 0→1, 150ms delay after number)
- Supporting sentence fades in (300ms delay after statement)
- Subtle horizontal separator line draws in after each item (stroke-dashoffset)
```

Items:
```
01 — Boosting turns weak learners into strong ones
     You don't need one perfect model. You need a smart sequence of okay ones.

02 — AdaBoost reweights. GBM fits residuals.
     Same destination. Completely different journey.

03 — AdaBoost is a special case of GBM
     Specifically: GBM with exponential loss. They are the same framework.

04 — Small learning rate + many trees always wins
     ν=0.1 with 1000 trees beats ν=1.0 with 100. Slow corrections generalise better.

05 — XGBoost is GBM in production form
     Regularisation, column sampling, parallelism. The most competition-winning algorithm in history.
```

#### Final screen (after all 5 items):
```
[the five numbers 01–05 rearrange into a single cluster]
[a circle draws around them]
[text appears] "You now understand one of the most powerful ideas in machine learning."
[subtle particle effect — dots radiate outward slowly]
```

---

## 5. Visual Component Specifications

---

### 5.1 Three.js Hero Background — Node Graph

```javascript
// Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, w/h, 0.1, 1000);
camera.position.z = 8;

// Create ~80 nodes
// Each node: a small sphere (radius 0.04–0.12, random)
// Colors: mix of white (0xffffff), orange (0xe8572a), blue (0x2563eb)
// Positioned randomly in a sphere of radius 5

// Connections: 
// For each node, connect to its 3 nearest neighbors
// Connection = THREE.Line with white color, 15% opacity

// Animation:
// Nodes drift slowly — each has a unique velocity vector (speed 0.002–0.006)
// They bounce off an invisible sphere boundary (radius 5)
// Camera slowly rotates: camera.position.x = sin(time * 0.0003) * 2

// Scroll interaction:
// When hero progress > 0.5: all nodes accelerate upward (velocity.y += 0.001)
// When hero progress → 1: opacity of entire canvas fades to 0
```

---

### 5.2 D3 Decision Tree Component

```javascript
// Reusable function: drawDecisionTree(container, treeData, options)

// treeData format:
{
  name: "x₁ < 0.5?",
  children: [
    { name: "Yes → Class A", value: 0.52, leaf: true },
    { name: "No → Class B", value: 0.48, leaf: true }
  ]
}

// options: { width, height, nodeRadius, animateIn: true/false, drawSpeed: 600 }

// Rendering:
// Use d3.tree() layout
// SVG <circle> for nodes, white fill, 2px ink stroke
// SVG <path> for links, bezier curve, 1px ink stroke
// SVG <text> for labels, DM Mono 12px

// Animation sequence when animateIn=true:
// 1. Root circle: scale 0→1 (transform-origin center), 400ms, easeOutBack
// 2. Branch lines: stroke-dashoffset full→0, 500ms each, stagger 200ms
// 3. Leaf circles: scale 0→1, 400ms, easeOutBack, stagger 200ms after branches
// 4. All labels: opacity 0→1, translateY 10→0, 300ms, stagger 100ms
```

---

### 5.3 AdaBoost Dot Grid Visualization

```javascript
// 20 dots in a roughly random 2D layout within a 600×400 box
// Dot types: 10 orange circles (class A), 10 blue squares (class B)

// Each dot stores:
{ x, y, class, weight, element }

// Weight → visual size:
// dot radius = 8 + (weight / maxWeight) * 16
// Update size: anime({ targets: dot.element, width: newSize, height: newSize, duration: 600, easing: 'spring(1,80,10,0)' })

// Decision boundary:
// SVG line or path drawn over the dot grid
// Appears with stroke-dashoffset animation
// After appearing: dots check if correctly classified
// Wrong dots: 
//   - brief red flash (background-color to red, back to class color, 300ms)
//   - then scale up
// Correct dots: scale down

// Weight bar chart (beside dot grid):
// 20 vertical bars, height proportional to weight
// All bars animate together when weights update
// Wrong example bars: orange color
// Correct example bars: grey
```

---

### 5.4 GBM Residual Chart

```javascript
// Scatter plot: SVG 600×400
// X axis: 0→100 (arbitrary feature)
// Y axis: 0→500 (house price £k)

// 6 data points (hardcoded):
const points = [
  { x: 20, y: 180, label: "House A" },
  { x: 35, y: 310, label: "House B" },
  { x: 55, y: 240, label: "House C" },
  { x: 70, y: 450, label: "House D" },
  { x: 85, y: 270, label: "House E" },
  { x: 90, y: 390, label: "House F" },
];

// mean = 306.7

// Phase 1: scatter plot + mean line + residual lines
// Residual lines: vertical, dashed, drawn with stroke-dasharray animation
// Blue if point > mean (positive residual)
// Orange if point < mean (negative residual)

// Phase 2 (after adding tree 1):
// Points animate to new predicted positions (partial correction)
// Residual lines shrink accordingly
// anime({ targets: residualLines, attr: { y2: newY }, duration: 800, easing: 'easeOutExpo' })

// Label showing current total error animates (count down):
// anime({ targets: errorCounter, innerHTML: [currentError, newError], round: 1, duration: 600 })
```

---

### 5.5 D3 ML Family Tree

```javascript
// Tree data: hierarchical JSON as described in Scene 6

// Layout: d3.tree().size([width, height])
// Links: d3.linkVertical() — smooth bezier curves top-to-bottom

// Node styles:
// - Default: circle r=16, white fill, 2px grey stroke
// - Decision Tree: green glow (box-shadow equivalent in SVG: filter drop-shadow)
// - AdaBoost: orange glow, r=20
// - GBM: blue glow, r=22
// - XGBoost/LightGBM: gold glow, r=24, subtle pulse animation

// Link draw animation:
// Each link: stroke-dasharray = totalLength, stroke-dashoffset = totalLength → 0
// Triggered by scroll progress crossing the threshold for that branch

// Hover interaction:
// node.on('mouseenter', function(event, d) {
//   anime({ targets: this, scale: 1.3, duration: 300, easing: 'easeOutBack' });
//   showTooltip(d.data.tooltip, event.pageX, event.pageY);
// })

// Tooltip: absolute positioned div, slides up on appear, fades on leave
```

---

### 5.6 3D Card Tilt Effect (for formula cards, comparison cards)

```javascript
// Applied to any element with class .tilt-card
document.querySelectorAll('.tilt-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);   // -1 to 1
    const dy = (e.clientY - cy) / (rect.height / 2);  // -1 to 1
    const rotX = -dy * 8;  // max 8 degrees
    const rotY = dx * 8;
    anime({
      targets: card,
      rotateX: rotX,
      rotateY: rotY,
      duration: 150,
      easing: 'easeOutQuad'
    });
  });
  card.addEventListener('mouseleave', () => {
    anime({ targets: card, rotateX: 0, rotateY: 0, duration: 400, easing: 'easeOutExpo' });
  });
});
// Note: parent must have: perspective: 800px; transform-style: preserve-3d;
```

---

## 6. Navigation & Global Elements

### Fixed Navigation Bar
```
Position: fixed top, full width
Height: 56px
Background: rgba(255,255,255,0.85), backdrop-filter: blur(16px)
Border-bottom: 1px solid rgba(0,0,0,0.06)
Transition: appears after hero scroll begins (opacity 0→1 when scrollY > 100)

Left: Logo — "Boosting↗" in Syne 800, 16px
Right: Nav links — "Concept · AdaBoost · GBM · Compare · Family · Takeaways"
       DM Sans 500, 13px, letter-spacing 0.03em
       Active link: has orange/blue dot indicator based on which section is active
       Clicking a link: smooth scroll to scene start + 100px
```

### Progress Bar
```
2px line at very top of viewport (above nav)
Color: gradient from orange (AdaBoost sections) to blue (GBM sections)
Width: 0% → 100% as user scrolls full page
No easing — linear, real-time
z-index: 9999
```

### Section Transition Overlays
```
Between each scene, a brief overlay "wipe" transition:
- A colored rectangle sweeps across the screen (translateX -100%→0→100%)
- Takes 400ms at maximum scroll speed
- Color matches the incoming scene's accent color
- This masks the transition between sticky scenes
```

### Cursor (desktop only)
```
Custom cursor: small circle (12px, border 1.5px solid currentColor)
A larger trailing circle (40px, 15% opacity fill)
Trailing circle follows cursor with ~150ms lag (anime.js continuous update)
On hover over interactive elements: cursor circle scales to 2×, fills solid
```

---

## 7. Formula Cards — Detailed Spec

Each formula card across all sections follows this pattern:

### Closed state:
```
Height: 64px
Background: white
Border: 1px solid #e5e5e5
Display: flex, space-between
Left: [tag pill] + [formula name in Syne 700]
Right: [+ button, 28px circle]
Hover: background tints slightly, border darkens
```

### Open state (on click):
```
Height: auto (animates via max-height 0→600px, 500ms easeInOutQuart)
Border-top appears inside: 1px solid #e5e5e5

Inner grid (2 columns):
Left column: [math block — DM Mono, 14px, light bg, padding 20px]
Right column: [explanation — DM Sans, 15px, paragraph format]
  - Bold labels for "What it means:" and "Why:"
  - Uses bullet points sparingly

Bottom row (full width): [example box — yellow tint bg]
  - "🔢 Concrete Example" label in DM Mono uppercase 11px
  - Numbered walkthrough in DM Sans 15px
  - Key numbers highlighted in orange or blue
```

### The + button animation on open:
```
anime({ targets: button, rotate: 45, duration: 300, easing: 'easeOutBack' })
anime({ targets: button, backgroundColor: '#0a0a0a', duration: 200 })
// icon color also flips to white
```

---

## 8. Responsive Behavior

### Mobile (< 768px):
- Three.js hero scene: disabled (performance) — replaced with static SVG gradient
- All grid layouts: collapse to single column
- Dot grid: shrinks to 300×200, fewer dots (12)
- Scatter plot: shrinks to full width, 250px height
- Family tree: horizontal layout changes to vertical, smaller nodes
- 3D tilt effect: disabled on touch devices
- Formula cards: inner grid becomes single column
- Scroll scenes: scroll distances halved

### Tablet (768px–1024px):
- Most layouts stay 2-column
- Three.js: enabled but with fewer nodes (40)
- Font sizes scale to 80% of desktop

---

## 9. Performance Guidelines

```
- Three.js: cap at 60fps using renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
- D3 trees: use SVG (not canvas) — fine for <100 nodes
- All anime.js animations: use will-change: transform on animated elements
- Scroll handler: debounce to requestAnimationFrame only
- Images: none (all visuals are code-generated)
- Total JS payload target: < 800KB (three.js ~600KB is the bulk)
```

---

## 10. Color & Style Reference

```css
:root {
  --bg:         #ffffff;
  --bg-warm:    #fdf8f5;
  --bg-cool:    #f0f4ff;
  --bg-dark:    #0a0a0a;
  --ink:        #0a0a0a;
  --muted:      #6b6b6b;
  --border:     #e5e5e5;
  --ada:        #e8572a;   /* AdaBoost orange-red */
  --gbm:        #2563eb;   /* GBM blue */
  --gold:       #f0b429;   /* Accents, highlights */
  --green:      #16a34a;   /* "good" badges */
  --red-soft:   #fee2e2;   /* "warning" backgrounds */
  --display:    'Syne', sans-serif;
  --body:       'DM Sans', sans-serif;
  --mono:       'DM Mono', monospace;
}

/* Easing reference */
--ease-out-expo:    cubic-bezier(0.19, 1, 0.22, 1);
--ease-in-out:      cubic-bezier(0.4, 0, 0.2, 1);
--ease-spring:      anime spring(1, 80, 10, 0);  /* anime.js spring */
```

---

## 11. Content — Exact Text for Each Section

All copy is provided below so the builder doesn't need to generate it.

### Hero
- Eyebrow: `"A VISUAL DEEP-DIVE INTO MACHINE LEARNING"`
- H1 line 1: `"From Weak"`
- H1 line 2: `"to Strong"` (accent on "Strong")
- Sub: `"AdaBoost and Gradient Boosting — understood completely, from first principles to full mathematics."`

### Concept
- H2: `"What is Boosting?"`
- Weak learner text: `"A decision stump: just one split. Barely better than flipping a coin. On its own — nearly useless."`
- Chain text: `"Chain them together and accuracy compounds with every round."`
- Big quote: `"How do you force the next model to focus on what the current one gets wrong?"`

### AdaBoost
- Intro: `"Adaptive Boosting. Invented by Freund & Schapire in 1995. The idea: mistakes must be paid for — with attention."`
- Weakness: `"If even a few training examples are mislabelled or extreme outliers, AdaBoost gives them exponentially high weights. The whole model breaks."`

### GBM
- Intro: `"Gradient Boosting doesn't reweight. It directly models what's wrong. Every round, a new tree learns to predict the exact errors of the current model."`
- Unification: `"AdaBoost is a special case of Gradient Boosting. Specifically: GBM applied to exponential loss. The same algorithm. One special flavor."`

### Compare bottom line
- `"In practice? Use XGBoost. It's GBM, engineered to perfection."`

### Family tree tooltip texts:
- Decision Tree: `"One tree, one model. Interpretable but overfit-prone."`
- Random Forest: `"Many independent trees. Vote for the answer. Reduces variance."`
- AdaBoost: `"Sequential trees. Hard examples get more weight each round."`
- Gradient Boosting: `"Sequential trees. Each one fits the residuals of the last."`
- XGBoost: `"GBM plus regularisation, parallelism, and engineering excellence."`

---

## 12. Build Checklist

Before delivering, verify:
- [ ] Three.js hero renders and animates at 60fps
- [ ] All 7 scenes pin and progress correctly on scroll
- [ ] D3 family tree draws itself correctly with all branches
- [ ] AdaBoost dot weights visually update per round
- [ ] GBM residual bars visually shrink per round
- [ ] All formula cards open/close with animation
- [ ] 3D tilt works on all `.tilt-card` elements
- [ ] Custom cursor works on desktop
- [ ] Nav highlights active section
- [ ] Progress bar fills linearly
- [ ] Mobile layout degrades gracefully
- [ ] All fonts loaded before animation starts (use FontFace API or font-display: block)
- [ ] No console errors
- [ ] Works in Chrome, Firefox, Safari

---

*End of specification. Total estimated implementation: 2,500–3,500 lines of HTML/CSS/JS.*
