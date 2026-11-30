EffekseerForWeb (MIT), https://github.com/effekseer/EffekseerForWeb

Pinned commit: da76b5023bd7aa10fe66ee05f6fecd4b84debce3
Effekseer: 216c307192ff9bc7917472b05731bbc4fd46fa04
LLGI: 8c476bdea911d99dc307655be3cad1cc2b8d5a1e
Emscripten SDK: 6.0.10; Ninja; CMake; Release/O2, EFK_WEB_BACKEND=webgpu.

Build copies dist/index.js as runtime.js and build_webgpu/effekseer-webgpu-native.{js,wasm}.
CMake link additions: -sEXPORT_ES6=1; -sMAXIMUM_MEMORY=268435456.
External-pass color format mapping adds code 6 for rgba16float in TypeScript
and RuntimeContext.h (Effekseer R16G16B16A16_FLOAT); native LLGI already supports it.
WebGPUContextOptions.externalRenderPass=true disables implicit #canvas surface
creation, enabling the render worker to use the existing scene's render pass.
llgi.patch aligns compressed mip upload extents to physical 4x4 blocks,
including authored 2x2/1x1 logical levels. No DDS data is discarded.
It also fixes ownership when a cached constant-buffer slot grows: the new
buffer's initial reference replaces the cached slot, and the old cached
reference is released. The base pool adds the separate caller reference.
Previously the slot retained its undersized buffer and a replacement reference
leaked on every subsequent larger request. EffekseerProbeConstantBufferPool
exercises the actual LLGI pool for 128 frames alternating 16/4096-byte requests;
after its first growth it must reuse the replacement for the remaining 126
frames. This diagnostic allocates no substitute JavaScript pool.
LLGI draw bindings keep a shared Context cache of uniform groups (at most 2048)
and sampler groups (at most 64). Exact pipeline/resource/offset/size keys are
checked after hashing. Strong actual buffer/sampler/pipeline references prevent
native handle reuse; LRU, 60 unused passes and explicit stop/release/dispose
bound retention. Texture/storage groups stay frame-local (64 entries) and
release GPU references at pass boundaries. Draw uses fixed-size binding arrays.
Reflected/automatic pipeline layouts are queried lazily and reused until
pipeline compilation. No shader, particle timing, texture or sampler changes.
EffekseerGetDrawMetrics exports Manager CPU breakdown, external-pass bridge
CPU time, draw counts, three create/hit counters and actual layout queries.
The reused 44-double snapshot has 352 bytes per Context, freed on release.
Indices 16–19 separate setup, begin-render, tail flush and end-pass CPU
time. Indices 20–37 count upload writes/bytes, slab pages/CPU bytes/fallbacks,
uniform updates/reservation/alignment and optionally time individual binding,
pipeline and draw API calls. Cache clearing supports hardware acceptance.
bridgeMs includes synchronous WASM-to-JS calls in its native clock range;
it excludes Manager::Draw, the outer TS wrapper and the scene-capture pass.
These are CPU times, including API waits, rather than GPU execution timings.

Constant-buffer logical slices share aligned 1 MiB pages. Dirty ranges are
coalesced before any command submission; uniform binding sizes remain the
authored logical size rounded to 16 bytes, with actual device offset alignment.
Both native memory pools share a submission epoch. External calls append until
the embedding scene calls submitted() after its actual queue.submit. Three
slots retain at most 8 MiB each (24 MiB CPU/GPU); overflow uses the existing
charged individual-buffer path without dropping effects. stopAll/reset clears
pool views and binding caches; final GPU releases retire after the scene fence.
Hardware checks use actual native buffers at offsets 256/512, four epochs of
cap overflow and reuse, and two external draws before one submit.

Owned upload mode copies the exact source range of uniform, vertex, index,
storage and fallback-constant writes through one fixed 1 MiB JavaScript
ArrayBuffer per module. Larger ranges are preflighted and sent in ordered
chunks of at most 1 MiB to the real queue.writeBuffer. Shared mode
retains the original WASM-heap-view path for same-scene A/B. Indices 38–41 report
ownedCopyMs, ownedWriteMs, ownedWrites and ownedStagingBytes; copy/API clocks are
opt-in. Indices 42/43 separate slabUploadMs/nonSlabUploadMs; uploadMs is the
inclusive sum for ALL native Buffer.Unlock and slab writes. Owner disposeThreadPool also releases this staging in ST and MT builds.
This is a bounded source-path experiment; performance is measured separately.

Ninth iteration preserves writable vertex backing when an upload overlaps
geometry already recorded before the embedding scene's actual submission.
Logical offsets/attributes and shaders are unchanged; partial updates preserve
the prior prefix/tail via an ordered GPU copy. Complete streaming overwrites
need no copy, and ordinary single-pass frames have no additional upload/submit.
Additional physical backing is capped at 64 MiB per graphics coordinator and
also charged to the host's 256 MiB native GPU ledger. No three-pass API limit is
introduced. Reuse follows actual host submitted() epochs; reset retains the
last recorded-range protection, distinct from uniform allocation epochs.
The real-native small cap probe allocates 1024-byte backing under a 4096-byte
diagnostic credit, tests five versions, sixth rejection, three epoch reuse and
reset-before-submit without touching the live Context's coordinator.

SDK releaseRuntime(backend, expectedModule) removes its registry root only for
the exact current module with zero live Contexts. Late older-owner disposal and
double Context release cannot remove a new/live runtime. This removes a GC root;
it does not claim to shrink WASM memory synchronously. The SDK canvas path calls
submitted() after its own actual queue.submit. Draw metrics remain 44/352.
New ST/MT hardware acceptance is tracked separately from build publication.

runtime.js patch releases a partly loaded native effect if resource loading fails
when loadEffect is passed an ArrayBuffer. Preserve this cleanup when rebuilding.
post.js reports the final native GPU handle release through
Module.onNativeGPUResourceReleased. The embedding NativeGpuBudget tracks actual
buffer/texture creation with a 256 MiB payload cap and retires the objects only
after the containing scene's submitted-work fence. This shares the scene device;
it does not use a second GPU context or estimate the opaque driver's VRAM use.

External render passes whose initial colorFormat is rgba16float now select the
official ColorSpaceType::Linear texture loader and
SetMaintainGammaColorInLinearColorSpace(true). Only colour textures use sRGB
formats; normal/distortion/data maps retain UNORM. The official shaders perform
their authored gamma-space colour operations and convert the result to linear
HDR before the map renderer's post-process. WebGL and canvas/rgba8 paths keep
their upstream defaults. A matching seventh InitWebGPU argument is declared in
RuntimeBindings.cpp and TypeScript. model-unlit_ps.wgsl is an unchanged upstream
fragment shader used by the visible hardware test as a grey128 colour oracle.

External HDR backgrounds use R16G16B16A16_FLOAT (8 bytes/pixel), matching the
scene attachment. A zero-length setBackgroundImage allocates the native-owned
background without a CPU image; the map fills it on the shared GPU. The scene
capture preserves HDR RGB values above 1, preventing clipped white refraction.
Canvas/WebGL backgrounds retain RGBA8 and their upstream byte validation.

Published SHA256 (2026-10-02; reports/native-build/build-report*.json):
- native.patch: 15393ea5be563cf51b39abfc4dd90c74ad57927ba677a240cb12f9aa74119cea
- llgi.patch: b40d92c5c2db505c0b72af13bab4f40f2b562c04226a864d551b2eb33f7bd63a
- runtime.js: 29fb6d4b2fbe6d5b3517666c7846a8b1576d5c608c62a355d2341e42f80a918c
- effekseer-webgpu-native.js: 9905bd274d8f2c7ce0ac20aec54f8e087eb63c9f1111a0ce485ff37949e5bd11
- effekseer-webgpu-native.wasm: 8bf1ee23eb60cd4780fd9011cf9f8414877ccd228edb7d29000842b837a8a402
- effekseer-webgpu-threaded.js: 28a05c9b997827168cfc94e0ba3147bf376a45c4049b2e3844795bd33655f4a2
- effekseer-webgpu-threaded.wasm: bff2efcb714c35646e34794f0e7263252864ac8269cfcca995adcd8f95fd295b
- model-unlit_ps.wgsl: 47ed239952776d0cdc5bae8162d5dbb483777f3cce59d925645e02781cf9a3f9

All files run locally in the render worker. No external CDN or telemetry.
LICENSE contains the upstream MIT license. This native runtime includes Effekseer
and LLGI under the same upstream license; game resources remain user data.

Threaded build: EFK_WEB_THREADS=ON; -pthread -msimd128; PTHREAD_POOL_SIZE=4.
EffekseerStartWorkers launches the official Manager workers. Single-thread output
is retained for non-isolated contexts. post.js runs only on the owning module,
not pthread bootstrap before wasmMemory initialization. disposeThreadPool ends
preloaded pthread workers after owner cleanup. See docs/cpu-effects-optimization.md.

