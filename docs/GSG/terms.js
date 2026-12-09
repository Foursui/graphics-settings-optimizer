const GSG_TERMS = [
  {
    term: "Anisotropic filtering",
    letter: "A",
    category: "Textures",
    explanation: "Keeps textures sharp on surfaces you see at a shallow angle, like a road running away from you. Ordinary filtering blurs those surfaces, because one pixel covers a long thin strip of texture and only one sample is taken from it. Anisotropic filtering takes several samples along that strip instead. The setting is a ratio: 2x, 4x, 8x, 16x. It uses more texture bandwidth but no extra texture memory.",
    example: "A painted lane line on tarmac is crisp at your feet and turns to mush twenty metres ahead. Raise anisotropic filtering and the line stays readable much further down the road.",
    aliases: ["Aniso", "AF"],
    source: "Wikipedia: Anisotropic filtering; Microsoft: Anisotropic Texture Filtering (Direct3D 9); Epic: Scalability Reference for Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Anti-aliasing",
    letter: "A",
    category: "Anti-aliasing",
    explanation: "A 3D scene is drawn on a grid of square pixels, so a diagonal line comes out as a staircase. Anti-aliasing softens those steps by taking extra samples along the edge and averaging them. The methods differ a lot in what they sample and what they cost, which is why the other entries in this section exist.",
    example: "A power line crossing the sky at a shallow angle shows a row of stair steps that crawl as the camera moves. With anti-aliasing on, the line becomes a soft band that holds still.",
    aliases: ["AA", "edge smoothing"],
    source: "Wikipedia: Spatial anti-aliasing; Epic: Anti-Aliasing and Upscaling in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Bloom",
    letter: "B",
    category: "Post-processing",
    explanation: "Bright pixels spill a soft glow into the pixels around them. It runs as a blur over the finished frame, before the image is squeezed down to what a monitor can show. Push it too far and the whole picture goes milky. Engines treat it as a moderate cost, because the widest blurs run at a much lower resolution than the frame itself.",
    example: "A street lamp at night gets a halo that reaches across the wet road beside it. Turn bloom up too far and the sky around the lamp turns grey instead of black.",
    aliases: ["glow", "light bloom"],
    source: "Wikipedia: Bloom (shader effect); Epic: Bloom in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Chromatic aberration",
    letter: "C",
    category: "Post-processing",
    explanation: "A lens effect that pulls red, green, and blue slightly apart, most visibly toward the edges of the frame. It imitates the colour fringing a real lens produces. Games do it by scaling the three colour channels outward at slightly different rates, so it costs a little sharpness at the borders. It is a look, not a quality setting, and most games let you switch it off.",
    example: "A bright window near the edge of the screen picks up a red fringe on one side and a blue fringe on the other.",
    aliases: ["CA", "colour fringing", "chromatic distortion"],
    source: "Wikipedia: Chromatic aberration; Epic: Post Process Effects in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Contact shadows",
    letter: "C",
    category: "Shadows",
    explanation: "A small extra shadow pass that finds the spots where an object touches or almost touches the surface under it. Shadow maps are too coarse to resolve those last few millimetres, so objects can look like they hover. Contact shadows march through the depth buffer toward the light to fill the gap. They are cheap, and they only work when the object already casts dynamic shadows.",
    example: "A crate on a wooden floor has a thin dark line where its bottom edge meets the boards. Without it the crate seems to float a finger's width above the ground.",
    source: "Epic: Contact Shadows in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Depth of field",
    letter: "D",
    category: "Post-processing",
    explanation: "Blurs everything in front of and behind a chosen focus distance, the way a camera lens does. The blur grows with distance from the focal plane. It is mostly there for cutscenes and photo modes. The cost scales with how large the blur is allowed to get, and the higher quality methods simulate the shape of the lens aperture.",
    example: "In a conversation cutscene the character's face is sharp and the room behind them dissolves into soft blobs of light.",
    aliases: ["DOF", "bokeh"],
    source: "Wikipedia: Depth of field; Epic: Depth of Field in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "DLSS",
    letter: "D",
    category: "Upscaling",
    explanation: "NVIDIA's upscaler. The game renders at a lower resolution, then DLSS rebuilds a full-resolution image using several frames and the motion data the game provides. It needs an NVIDIA RTX card. NVIDIA also offers a native-resolution mode that only anti-aliases, and a frame generation mode that adds frames the game never rendered.",
    example: "In Performance mode the game draws about half the pixels and DLSS reconstructs the rest from earlier frames. NVIDIA describes the result as close to native quality. The lower the mode, the less the upscaler has to work from.",
    aliases: ["Deep Learning Super Sampling", "DLSS Super Resolution", "DLAA"],
    source: "NVIDIA: DLSS technology page; Wikipedia: Deep Learning Super Sampling",
    checked: "2026-12-09"
  },
  {
    term: "Dynamic resolution",
    letter: "D",
    category: "Performance",
    explanation: "The game changes its internal render resolution while you play to hold a frame-time target. When the GPU falls behind, resolution drops. When there is headroom, it climbs again. Your monitor still gets the same picture size, so you see small shifts in sharpness instead of a drop in frame rate. Engines set a floor and a ceiling so the image never gets too soft.",
    example: "You walk into a heavy scene and the picture gets a touch softer for a few seconds, then sharpens again once you are out. The frame rate counter barely moves either way.",
    aliases: ["dynamic resolution scaling", "DRS"],
    source: "Epic: Dynamic Resolution in Unreal Engine; Wikipedia: Image scaling",
    checked: "2026-12-09"
  },
  {
    term: "Field of view",
    letter: "F",
    category: "Camera",
    explanation: "How much of the world the camera sees at once, measured as an angle. A wider setting shows more scene and makes movement feel faster. A narrower one feels like looking through binoculars. Most games quote the vertical angle, so the same number shows a different amount of world on a wider monitor.",
    example: "At a narrow setting the edge of a doorway is still on screen when you stand in the middle of the room. Widen it and the doorway slides off the side.",
    aliases: ["FOV", "view angle"],
    source: "Wikipedia: Field of view in video games; Unity: Camera.fieldOfView",
    checked: "2026-12-09"
  },
  {
    term: "Film grain",
    letter: "F",
    category: "Post-processing",
    explanation: "A fine random texture laid over the finished frame to imitate photographic film. Engines blend a grain texture into the image at an intensity you choose, often with separate strengths for shadows and highlights. It is a look, not a quality setting. Order matters: if sharpening runs after the grain, the grain gets amplified into coarse speckle.",
    example: "Dark scenes pick up a faint salt-and-pepper texture that changes every frame. Turn grain up and the picture looks noisy even in bright areas.",
    aliases: ["grain", "film granularity"],
    source: "Wikipedia: Film grain; Epic: Post Process Effects in Unreal Engine; AMD: Contrast Adaptive Sharpening",
    checked: "2026-12-09"
  },
  {
    term: "Frame cap",
    letter: "F",
    category: "Performance",
    explanation: "A hard ceiling on how many frames per second the game will render. It stops the GPU running flat out for frames your monitor will never show, which lowers heat, fan noise, and power draw. It also keeps frame delivery even, which often looks smoother than a higher but uneven rate.",
    example: "Cap a game at 60 fps on a 144 Hz monitor and the frame rate graph sits flat at 60 instead of bouncing between 70 and 110.",
    aliases: ["frame rate limit", "frame rate cap", "max frame rate"],
    source: "NVIDIA: Control Panel Help, Manage 3D Settings; AMD: FSR Frame Generation; Wikipedia: Frame rate",
    checked: "2026-12-09"
  },
  {
    term: "Frame generation",
    letter: "F",
    category: "Performance",
    explanation: "The game renders its usual frames, and the GPU creates extra frames in between by interpolating between two rendered ones. The displayed frame rate goes up without the game doing more rendering work. Because the new frames are predictions of motion, the vendors pair it with a latency-reduction feature, and AMD advises against using it when the game is already below 60 fps.",
    example: "A car crossing the screen is drawn in the game's own frames and filled in between by generated ones. The motion looks fluid, but the frames you are reacting to were rendered a moment earlier.",
    aliases: ["frame interpolation", "DLSS Frame Generation", "FSR Frame Generation", "XeSS Frame Generation"],
    source: "NVIDIA: DLSS technology page; AMD: FSR Frame Generation; Intel: XeSS 3 for Developers; Wikipedia: Motion interpolation",
    checked: "2026-12-09"
  },
  {
    term: "Frame pacing",
    letter: "F",
    category: "Performance",
    explanation: "How evenly spaced your frames are. Two runs can average the same frame rate and feel completely different. One delivers a frame every 8 milliseconds like clockwork. The other delivers 4, 12, 4, 12. The uneven one feels like stutter. Reviewers measure it with the 1% low, which is the average frame rate of the slowest one percent of frames.",
    example: "A counter shows 90 fps, yet the mouse feels jerky in a fast turn. A 1% low of 45 fps explains why.",
    aliases: ["frame time consistency", "1% low", "micro stuttering"],
    source: "Wikipedia: Micro stuttering; Wikipedia: Frame rate; NVIDIA: Control Panel Help; Microsoft: DXGI flip model",
    checked: "2026-12-09"
  },
  {
    term: "FreeSync",
    letter: "F",
    category: "Display",
    explanation: "AMD's variable refresh rate technology. A FreeSync monitor changes when it refreshes to match the frames your GPU delivers, so you get neither tearing nor the stutter that comes from waiting on a fixed refresh. It is built on the same Adaptive-Sync standard that VESA added to DisplayPort.",
    example: "The frame rate swings between 70 and 100 fps while you play. On a FreeSync display the motion stays even, where a fixed 144 Hz monitor would show a torn seam whenever a frame arrives late.",
    aliases: ["AMD FreeSync"],
    source: "AMD: FSR Frame Generation; VESA: Adaptive-Sync press release; Wikipedia: AMD FreeSync",
    checked: "2026-12-09"
  },
  {
    term: "FSR",
    letter: "F",
    category: "Upscaling",
    explanation: "AMD's upscaler. The game renders at a lower resolution and FSR reconstructs a full-resolution image. Older versions worked from a single frame and ran on almost any GPU. Current versions use temporal data from several frames, and the newest use a trained model on supported Radeon cards. The modes trade resolution for frame rate: Quality, Balanced, Performance, and Ultra Performance.",
    example: "In Performance mode the game draws half the pixels and FSR rebuilds the rest. Thin things like a distant railing lose detail first, because the upscaler has less to work from.",
    aliases: ["FidelityFX Super Resolution", "AMD FSR"],
    source: "AMD GPUOpen: FSR SDK; AMD GPUOpen: FSR Upscaling; Wikipedia: GPUOpen",
    checked: "2026-12-09"
  },
  {
    term: "FXAA",
    letter: "F",
    category: "Anti-aliasing",
    explanation: "A cheap post-process filter that finds jagged edges in the finished frame and blends the pixels along them. Because it works on the final image, it also smooths edges inside textures and on transparent objects that other methods miss. The price is a slight softening of high-contrast detail. Epic calls it a good fit for low-end hardware.",
    example: "A thin wire fence against a bright sky loses its stair steps, but the fine weave of the fence goes a little blurry with it.",
    aliases: ["Fast Approximate Anti-Aliasing"],
    source: "Wikipedia: Fast approximate anti-aliasing; Epic: Anti-Aliasing and Upscaling in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Gamma",
    letter: "G",
    category: "Display",
    explanation: "The curve between the numbers a game writes and the light your screen emits. If the two sides disagree, the middle of the picture is wrong: blacks lift to grey, or dark detail crushes to black. Pure black and pure white stay where they are. Most games expect a monitor on the standard sRGB curve, close to a 2.2 display gamma.",
    example: "A dark corridor looks washed out and grey even though the game's brightness slider is at its default. Setting the monitor back to 2.2 puts the shadows back.",
    aliases: ["gamma correction", "display gamma"],
    source: "Wikipedia: Gamma correction; Unity: Set a project's color space",
    checked: "2026-12-09"
  },
  {
    term: "Global illumination",
    letter: "G",
    category: "Lighting",
    explanation: "Light that has bounced off other surfaces before it reaches your eye. It is what stops a shadowed room from being flat grey, and what makes a red wall throw a faint red tint onto the floor beside it. Engines either bake it into the level ahead of time or compute it live with probes and ray tracing. The live versions cost GPU time every frame.",
    example: "A white ball next to a red box picks up a soft red glow on one side. With global illumination off, the ball is evenly lit and the box throws no colour at all.",
    aliases: ["GI", "indirect lighting", "indirect illumination"],
    source: "Wikipedia: Global illumination; NVIDIA: RTX Global Illumination; Epic: Lumen Global Illumination and Reflections",
    checked: "2026-12-09"
  },
  {
    term: "G-Sync",
    letter: "G",
    category: "Display",
    explanation: "NVIDIA's variable refresh rate technology. The monitor refreshes when a new frame is ready instead of on a fixed clock, which removes tearing without making the game wait. NVIDIA sells monitors with its own processor inside, and also validates other adaptive-sync monitors under the G-SYNC Compatible name.",
    example: "The game runs at 85 fps on a 144 Hz G-Sync display. Each frame is shown as soon as it is finished, so there is no seam across the picture and no wait for the next refresh.",
    aliases: ["G-SYNC", "G-SYNC Compatible", "G-SYNC ULTIMATE"],
    source: "NVIDIA: G-SYNC monitors; NVIDIA: Control Panel Help; Wikipedia: Nvidia G-Sync",
    checked: "2026-12-09"
  },
  {
    term: "GTAO",
    letter: "G",
    category: "Ambient occlusion",
    explanation: "A newer ambient occlusion method that works out how much nearby geometry blocks the sky above each pixel, using a formula taken from how light actually behaves. The darkening comes out more even than with older screen-space methods. Intel's open implementation reports about 1.4 ms at 4K on an RTX 3070 at its High preset.",
    example: "The corner where two walls meet darkens smoothly along its whole length, instead of showing a blotchy patch that moves when you turn.",
    aliases: ["Ground Truth Ambient Occlusion", "XeGTAO"],
    source: "Intel: XeGTAO; Wikipedia: Ambient occlusion",
    checked: "2026-12-09"
  },
  {
    term: "HBAO",
    letter: "H",
    category: "Ambient occlusion",
    explanation: "An ambient occlusion method that looks along several directions on screen and measures how much of the sky each direction has blocked. It gives wider, smoother darkening than the basic version, and NVIDIA's improved variant adds a blur to hide banding. NVIDIA measured about 3.5 ms for the whole pass at 1920x1200 on a GTX 580.",
    example: "The gap under a parked car darkens evenly from end to end. With a small radius it reads as a crease. With a large one it reads as soft shade.",
    aliases: ["Horizon-Based Ambient Occlusion", "HBAO+"],
    source: "NVIDIA: Horizon-Based Ambient Occlusion Plus; NVIDIA whitepaper: HBAO using Compute Shaders; Wikipedia: Ambient occlusion",
    checked: "2026-12-09"
  },
  {
    term: "HDR",
    letter: "H",
    category: "Display",
    explanation: "A pipeline that keeps brightness values above what a normal screen can show, then maps them onto a display that can reproduce the extra range. Highlights keep their colour instead of clipping to white, and dark areas keep their detail. It needs an HDR-capable monitor and the feature switched on in both the game and the display settings. Microsoft notes a real scene can span about ten orders of magnitude of brightness, where a standard display covers a little over three.",
    example: "Looking out of a dark room toward a sunlit street, the window stays bright without blowing out to pure white, and the furniture inside is still visible.",
    aliases: ["High Dynamic Range", "HDR10"],
    source: "Wikipedia: High dynamic range; Microsoft: Advanced Color and high dynamic range",
    checked: "2026-12-09"
  },
  {
    term: "Input lag",
    letter: "I",
    category: "Performance",
    explanation: "The time between moving the mouse and seeing the result on screen. It is the sum of every stage in between: the device, the game's own logic, the driver, the render queue, the GPU, and the display. A low average frame rate is not the same thing, though the two usually rise together.",
    example: "You flick the mouse and the crosshair arrives a beat later than your hand expects. Holding the frame rate at a level the GPU can sustain, and turning off settings that queue frames, shortens that gap.",
    aliases: ["input latency", "click-to-photon latency", "end-to-end latency"],
    source: "Wikipedia: Input lag; NVIDIA: Reflex SDK",
    checked: "2026-12-09"
  },
  {
    term: "Lens flare",
    letter: "L",
    category: "Post-processing",
    explanation: "Light scattered inside a camera lens, drawn as a row of discs, rings, or streaks that follow the light source across the screen. Games detect very bright pixels and blur them, then place flare shapes along the line from the light to the centre of the frame. Epic notes the blur cost grows with the square of the blur radius, which is why the brightness threshold is usually set high.",
    example: "Turn the camera toward the sun and a line of faint circles stretches across the frame, sliding as the sun moves.",
    aliases: ["flare", "veiling glare"],
    source: "Wikipedia: Lens flare; Epic: Post Process Effects in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Level of detail",
    letter: "L",
    category: "Geometry",
    explanation: "Swapping a detailed model for a simpler one as it gets further away. A distant object is only a few pixels tall, so nobody can see the triangles that make it up. Engines ship several versions of each model and pick one by how large it appears on screen. Unity notes the switch is abrupt unless cross-fade is turned on.",
    example: "A tree on a hillside looks full at fifty metres and becomes a simpler shape at three hundred. Without a cross-fade you can catch the moment it changes if you watch for it.",
    aliases: ["LOD", "mesh LOD", "LOD bias"],
    source: "Wikipedia: Level of detail (computer graphics); Unity: Introduction to level of detail",
    checked: "2026-12-09"
  },
  {
    term: "Motion blur",
    letter: "M",
    category: "Post-processing",
    explanation: "Smears moving things along the direction they are moving, so a fast pan reads as motion instead of a series of sharp stills. The engine builds a map of how fast each pixel moved and blurs along it. It only knows about what is on screen, so shadows and reflections of moving objects do not blur with them.",
    example: "Swing the camera across a street and the lampposts streak sideways while the parked cars stay sharp. Many players turn it off because it smears the thing they are trying to aim at.",
    aliases: ["motion smear"],
    source: "Wikipedia: Motion blur; Epic: Setting Up Motion Blur",
    checked: "2026-12-09"
  },
  {
    term: "MSAA",
    letter: "M",
    category: "Anti-aliasing",
    explanation: "Multisample anti-aliasing draws each pixel's edges several times and averages them, so polygon edges come out smooth. It only pays that cost where a triangle actually covers part of a pixel. It does nothing for aliasing inside textures, in materials, or on transparent surfaces, and Epic notes it needs the forward renderer. More samples mean better edges and more GPU work.",
    example: "The straight edge of a wall against the sky is clean at 4x. A chain-link fence drawn as a transparent texture still shimmers, because MSAA cannot see inside it.",
    aliases: ["Multisample Anti-Aliasing", "MSAA Sample Count"],
    source: "Wikipedia: Multisample anti-aliasing; Epic: Anti-Aliasing and Upscaling in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Ray tracing",
    letter: "R",
    category: "Lighting",
    explanation: "Lighting calculated by following rays through the real scene geometry instead of guessing from what is on screen or from data baked into the level. Games usually offer it as separate effects: reflections, shadows, ambient occlusion, and global illumination. The frame is still drawn the normal way, with ray tracing filling in those parts. NVIDIA notes ray-traced reflections can show objects that are off screen, which screen-only methods cannot.",
    example: "A mirror on a wall shows the room behind you, including the doorway you cannot see directly. A screen-space reflection would show only what is already in view.",
    aliases: ["RT", "ray-traced reflections", "ray-traced shadows", "DXR"],
    source: "Wikipedia: Ray tracing (graphics); NVIDIA: KickStart RT SDK; Epic: Lumen Global Illumination and Reflections",
    checked: "2026-12-09"
  },
  {
    term: "Refresh rate",
    letter: "R",
    category: "Display",
    explanation: "How many times a second your monitor redraws the whole picture. A 144 Hz display can show up to 144 different frames a second, and each one stays on screen for a shorter time, so motion looks smoother. If frames arrive out of step with the display's scanning, two different frames can be on screen at once, which shows up as a torn line.",
    example: "A racing game at 90 fps on a 60 Hz monitor shows a horizontal seam that moves up and down the picture as the frames and the scan drift apart.",
    aliases: ["vertical refresh rate", "scan rate"],
    source: "Wikipedia: Refresh rate; Microsoft: Variable refresh rate displays",
    checked: "2026-12-09"
  },
  {
    term: "Render scale",
    letter: "R",
    category: "Performance",
    explanation: "Renders the 3D scene at a percentage of your output resolution and stretches it to fit. Menus and the interface stay at full resolution. At 83% on a 1920x1080 display, the game draws about 1600x900 before scaling. Lower values look softer and lose fine detail. Values above 100% render extra pixels and then shrink them down.",
    example: "Drop to 70% and the picture turns visibly soft, and distant foliage smears into a blur. The frame rate rises, because the GPU is drawing far fewer pixels.",
    aliases: ["resolution scale", "screen percentage", "render resolution"],
    source: "Epic: Scalability Reference for Unreal Engine; Epic: Screen Percentage with Temporal Upscale; Wikipedia: Image scaling",
    checked: "2026-12-09"
  },
  {
    term: "Resolution",
    letter: "R",
    category: "Display",
    explanation: "How many pixels the game sends to your monitor, given as width by height. It is separate from the internal render scale, which decides how many pixels the game draws before scaling. Running below your monitor's native resolution costs sharpness, because the display has to stretch the smaller image onto its own pixel grid.",
    example: "A game set to 1280x720 on a 1080p monitor looks soft around every edge, even with every quality setting at maximum.",
    aliases: ["output resolution", "display resolution", "native resolution"],
    source: "Wikipedia: Display resolution; Unity: Screen.SetResolution",
    checked: "2026-12-09"
  },
  {
    term: "Screen space reflections",
    letter: "S",
    category: "Reflections",
    explanation: "Reflections built from the frame that has already been drawn. The engine walks along the reflected ray inside the depth buffer to find what the surface should be mirroring. It needs no extra scene rendering and updates every frame, but it can only reflect what is currently visible. Anything off screen, or hidden behind something else, simply does not appear.",
    example: "A wet road reflects the headlights of the car in front of you. Turn the camera so the car leaves the frame and its reflection vanishes from the road as well.",
    aliases: ["SSR"],
    source: "Epic: Screen Space Reflections; Wikipedia: Reflection (computer graphics)",
    checked: "2026-12-09"
  },
  {
    term: "Shader compilation",
    letter: "S",
    category: "Performance",
    explanation: "The first time a game shows a new effect, the driver has to build the code for your specific GPU. That work happens mid-frame, so you get a hitch. It is worst in the first minutes of play and when you enter a new area. Games reduce it by caching compiled shaders on disk and warming them up during loading, which is why the stutter often disappears on a second run.",
    example: "The game runs smoothly until the first explosion, then freezes for a quarter of a second. Play the same section again and it does not happen.",
    aliases: ["shader stutter", "shader hitches", "pipeline state object", "PSO"],
    source: "Microsoft: Direct3D 12 pipeline state cache sample; Unity: Other methods to warm up shaders",
    checked: "2026-12-09"
  },
  {
    term: "Shadow distance",
    letter: "S",
    category: "Shadows",
    explanation: "How far from the camera real-time shadows are drawn. Past that range, objects are lit as if nothing were in the way. Distant shadows are small on screen, so the cutoff is hard to notice, especially with fog in the scene. Unity notes that stopping shadow rendering for far objects saves work, and that scenes often look fine without them.",
    example: "A hill in the middle distance has no shadow under its trees until you walk closer, and then the shadows appear along its edge.",
    aliases: ["shadow draw distance", "shadow range"],
    source: "Unity: Shadow Distance",
    checked: "2026-12-09"
  },
  {
    term: "Shadow resolution",
    letter: "S",
    category: "Shadows",
    explanation: "How many texels the shadow map has. A shadow map is a picture of the scene taken from the light's point of view, and each pixel on screen compares its own depth against that picture. More texels mean a crisper edge and more fine detail in the shadow. Too few and the edge turns into visible steps. Engines often share one large map between several lights, so raising the setting for one light can lower it for another.",
    example: "A fence's shadow on the ground shows its posts as blocky rectangles instead of thin lines. Raise the resolution and the posts sharpen, though the bars between them may still merge.",
    aliases: ["shadow quality", "shadow map resolution"],
    source: "Wikipedia: Shadow mapping; Unity: Configure shadow resolution in the Universal Render Pipeline",
    checked: "2026-12-09"
  },
  {
    term: "Sharpening",
    letter: "S",
    category: "Post-processing",
    explanation: "A filter that boosts contrast at edges so the picture looks crisper. It usually works by subtracting a blurred copy of the image from the original and adding the difference back. Adaptive versions apply less to areas that are already sharp. AMD says its version was designed to bring back detail that temporal anti-aliasing blurs away. Sharpening also amplifies noise, so grain belongs after it, not before.",
    example: "A soft upscaled image gets noticeably tighter edges. Push it too far and bright rims appear around dark objects, and film grain turns into coarse speckle.",
    aliases: ["image sharpening", "CAS", "RCAS", "unsharp mask", "NVIDIA Image Sharpening"],
    source: "Wikipedia: Unsharp masking; AMD GPUOpen: Contrast Adaptive Sharpening; NVIDIA: Image Scaling",
    checked: "2026-12-09"
  },
  {
    term: "SMAA",
    letter: "S",
    category: "Anti-aliasing",
    explanation: "A post-process anti-aliasing filter that looks for edges in the finished frame, works out which edge pattern each one follows, and blends the pixels along it. It handles diagonal edges better than the simpler filters and keeps more of the original detail. It ships in presets that trade quality against speed, and it can be layered on top of other anti-aliasing.",
    example: "A slanted roofline against a bright sky smooths out without the whole roof going soft the way it does with a basic filter.",
    aliases: ["Subpixel Morphological Anti-Aliasing", "Enhanced Subpixel Morphological Antialiasing"],
    source: "Wikipedia: Morphological antialiasing; SMAA project page",
    checked: "2026-12-09"
  },
  {
    term: "SSAO",
    letter: "S",
    category: "Ambient occlusion",
    explanation: "Screen space ambient occlusion darkens the creases and corners where surfaces meet, using only the depth of what has already been drawn. It adds a soft contact shade that makes objects look grounded. It affects ambient light only, so it does not replace real shadows. Because it works from the current view, the darkening changes as you move the camera, and it can leave halos around edges.",
    example: "The inside corner of a room and the gap beneath a bookshelf are darker than the open wall beside them. Rotate the camera and the dark patches slide slightly.",
    aliases: ["Screen Space Ambient Occlusion"],
    source: "Wikipedia: Screen space ambient occlusion; Wikipedia: Ambient occlusion; NVIDIA: HBAO+",
    checked: "2026-12-09"
  },
  {
    term: "TAA",
    letter: "T",
    category: "Anti-aliasing",
    explanation: "Temporal anti-aliasing shifts the picture by a fraction of a pixel each frame and blends the new frame with earlier ones. Over several frames each point has been sampled at several positions, so edges smooth out and shimmer dies down. It costs little GPU time but needs careful tuning. Push it too far and moving objects leave trails, and the whole image goes soft.",
    example: "A car driving across the screen leaves a faint ghost of its headlights behind it when the history is not rejected properly. Static scenes look clean.",
    aliases: ["Temporal Anti-Aliasing", "TXAA", "TSSAA"],
    source: "Wikipedia: Temporal anti-aliasing; Epic: Anti-Aliasing and Upscaling in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Tessellation",
    letter: "T",
    category: "Geometry",
    explanation: "Adds real triangles to a surface on the GPU, so detail shows up in the silhouette as well as in the shading. The game sends a coarse patch and the graphics card subdivides it according to how close the camera is. Microsoft notes this saves memory and bandwidth, because a detailed surface can be generated from a small model.",
    example: "A curved car bonnet is drawn with a handful of large triangles far away and a smooth curve when you stand next to it.",
    aliases: ["hardware tessellation"],
    source: "Wikipedia: Tessellation (computer graphics); Microsoft: Tessellation Stages (Direct3D 11)",
    checked: "2026-12-09"
  },
  {
    term: "Texture resolution",
    letter: "T",
    category: "Textures",
    explanation: "How large the images wrapped onto surfaces are. Bigger textures stay crisp when you stand close to a wall or a character's jacket. Engines cap the largest version a surface may use, often by dropping one or more halvings of the texture. It changes nothing about geometry or lighting. Epic notes that texture memory is one of the largest costs on the GPU, and that a game with spare memory may show no difference between high and low.",
    example: "At a low setting a painted sign on a wall is readable from across the room but turns to mush when you walk up to it.",
    aliases: ["texture quality", "texture detail", "mipmap limit"],
    source: "Unity: Quality settings tab reference; Epic: Scalability Reference for Unreal Engine; Wikipedia: Mipmap",
    checked: "2026-12-09"
  },
  {
    term: "Texture streaming",
    letter: "T",
    category: "Textures",
    explanation: "Loading lower-resolution versions of textures first and swapping in sharper ones as you get closer. It keeps memory use under a fixed budget, because the game never holds every texture at full size. The engine watches how large each surface appears and requests the next version when there is room. When the storage device is slow, the swap arrives late and you see it happen.",
    example: "You round a corner and a brick wall appears rough and blotchy, then snaps into sharp focus a moment later.",
    aliases: ["mipmap streaming", "texture pop-in"],
    source: "Epic: Texture Streaming Overview; Unity: Introduction to mipmap streaming; Wikipedia: Texture mapping",
    checked: "2026-12-09"
  },
  {
    term: "Tone mapping",
    letter: "T",
    category: "Post-processing",
    explanation: "Squeezing the wide range of brightness a game renders into the narrower range your screen can show. Without it, anything brighter than white clips and loses its colour. Different curves give different looks, so the same scene can appear contrasty, flat, or washed out depending on which one the game uses. Microsoft calls the process inherently lossy, since some information has to be thrown away.",
    example: "A sunlit courtyard and the shaded doorway beside it are both readable at once, instead of the doorway going black or the courtyard going white.",
    aliases: ["tonemapping", "tone curve"],
    source: "Wikipedia: Tone mapping; Microsoft: HDR Lighting (Direct3D 9)",
    checked: "2026-12-09"
  },
  {
    term: "Trilinear filtering",
    letter: "T",
    category: "Textures",
    explanation: "Blends between the different sizes of a texture so detail fades out with distance instead of dropping in steps. Without it you can see a line where a surface switches from one version of its texture to the next. The cost is a slightly softer picture, because two versions are always mixed together.",
    example: "A cobbled street shows a visible band where the stones suddenly change size as the road recedes. With trilinear filtering the stones shrink gradually and the band disappears.",
    aliases: ["mipmap filtering"],
    source: "Wikipedia: Texture filtering; Microsoft: Texture Filtering with Mipmaps (Direct3D 9)",
    checked: "2026-12-09"
  },
  {
    term: "Triple buffering",
    letter: "T",
    category: "Frame pacing",
    explanation: "Using three frame buffers instead of two, so the game can keep drawing while one finished frame waits for the monitor. With two buffers and vertical sync on, the game has to stop and wait every time the monitor is not ready, which wastes time. A third buffer lets it carry on. The cost is one more frame sitting in the queue, which adds to input lag.",
    example: "With vertical sync on and two buffers, the frame rate drops to half your refresh rate whenever the game misses a frame. A third buffer lets it recover to full rate.",
    aliases: ["buffer count", "multiple buffering"],
    source: "NVIDIA: Control Panel Help; Microsoft: DXGI flip model; Microsoft: IDXGISwapChain2::SetMaximumFrameLatency; Wikipedia: Multiple buffering",
    checked: "2026-12-09"
  },
  {
    term: "Upscaling",
    letter: "U",
    category: "Upscaling",
    explanation: "Drawing the game at a lower resolution and rebuilding the picture at your monitor's full resolution. It is the cheapest way to buy frame rate, because the GPU draws far fewer pixels. Simple versions stretch a single frame. Better ones combine several frames with motion data, which recovers detail and anti-aliases at the same time. Thin geometry and fine texture detail are the first things to suffer.",
    example: "A game that manages 45 fps at native resolution reaches 80 fps when it renders at half resolution and upscales, at the cost of a slightly softer picture.",
    aliases: ["resolution scaling", "temporal upscaling", "spatial upscaling"],
    source: "Wikipedia: Image scaling; NVIDIA: DLSS; AMD GPUOpen: FSR 2; Epic: Screen Percentage with Temporal Upscale",
    checked: "2026-12-09"
  },
  {
    term: "View distance",
    letter: "V",
    category: "Geometry",
    explanation: "How far away objects are still drawn. Past the limit the renderer skips them entirely. Older games cut whole chunks of terrain. Newer ones usually cut small props, grass, and trees. A short view distance is often hidden with fog. Raising it means more objects on screen every frame, which is why it sits with the performance settings.",
    example: "Grass and small bushes appear a few metres in front of you as you walk, and a hill's trees pop in as you get closer.",
    aliases: ["draw distance", "render distance", "view distance scale"],
    source: "Wikipedia: Draw distance; Epic: Scalability Reference for Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Vignette",
    letter: "V",
    category: "Post-processing",
    explanation: "Darkens the corners and edges of the frame, leaving the centre brighter. It copies the way a real lens lets less light through at the edges, and games use it to pull your eye to the middle of the picture. It is a look, not a quality setting, and it costs almost nothing.",
    example: "The four corners of the screen are a few shades darker than the middle, which makes the horizon feel like it sits inside a soft frame.",
    aliases: ["vignetting"],
    source: "Wikipedia: Vignetting; Epic: Post Process Effects in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "Volumetric fog",
    letter: "V",
    category: "Lighting",
    explanation: "Fog that light passes through, so lamps and windows cast visible shafts and glows in the haze. The engine fills the space in front of the camera with a coarse grid of samples, works out how much fog and light sit in each cell, and blends the result over the frame. Because the grid is coarse, fast-changing lights leave trails. Epic measured about 1 ms on a PS4 at its High setting and about 3 ms on a GTX 970 at Epic.",
    example: "Sunlight through a row of trees shows as separate beams hanging in the morning mist, and a torch in a dark cave carries a cone of light with it.",
    aliases: ["volumetric lighting", "light shafts"],
    source: "Epic: Volumetric Fog in Unreal Engine",
    checked: "2026-12-09"
  },
  {
    term: "VRR",
    letter: "V",
    category: "Display",
    explanation: "Variable refresh rate. Instead of redrawing on a fixed clock, the monitor waits for the next frame and refreshes then. Frames are shown the moment they are ready, so there is no tearing and no waiting for the next refresh. VESA added the Adaptive-Sync standard to DisplayPort in 2014, and it had been part of the embedded DisplayPort specification since 2009. G-Sync and FreeSync are both forms of it.",
    example: "The game runs anywhere between 50 and 70 fps and the picture stays whole, where a fixed-rate monitor would tear and stutter in the same scene.",
    aliases: ["variable refresh rate", "Adaptive-Sync", "VESA AdaptiveSync"],
    source: "VESA: Adaptive-Sync press release; NVIDIA: Control Panel Help; Wikipedia: Variable refresh rate",
    checked: "2026-12-09"
  },
  {
    term: "V-Sync",
    letter: "V",
    category: "Frame pacing",
    explanation: "Vertical sync makes the game wait until the monitor is between scans before showing a new frame. That removes tearing completely. It also caps the frame rate at your refresh rate, and when the game cannot hold that rate, frames arrive at uneven intervals. NVIDIA's driver panel offers off, on, and adaptive modes that only sync while the frame rate is above the refresh rate.",
    example: "With vertical sync on, a fast camera turn is clean but the game sits at 60 fps on a 60 Hz screen. Turn it off and the frame rate climbs, and a torn seam appears across the picture in fast pans.",
    aliases: ["vertical sync", "vsync", "Adaptive VSync"],
    source: "NVIDIA: Control Panel Help, Manage 3D Settings; AMD: FSR Frame Generation; Wikipedia: Screen tearing",
    checked: "2026-12-09"
  },
  {
    term: "XeSS",
    letter: "X",
    category: "Upscaling",
    explanation: "Intel's upscaler. It renders at a lower resolution and rebuilds the image with a trained model, in the same family as DLSS and FSR. It runs fastest on Intel Arc cards, which have dedicated matrix hardware, and also runs on other recent GPUs through a slower fallback path. Intel offers several presets that trade resolution for frame rate, plus a native-resolution anti-aliasing mode.",
    example: "On an Arc card in Performance mode the game draws under half the pixels and XeSS fills in the rest, which is where most of the frame rate gain comes from.",
    aliases: ["Xe Super Sampling", "Intel XeSS"],
    source: "Intel: XeSS 3 for Developers; Intel: XeSS SDK; Wikipedia: Intel Arc",
    checked: "2026-12-09"
  }
];
