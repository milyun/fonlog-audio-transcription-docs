import { ssrRenderAttrs } from "vue/server-renderer";
import { useSSRContext } from "vue";
import { _ as _export_sfc } from "./plugin-vue_export-helper.6ab74304.js";
const __pageData = JSON.parse('{"title":"FonLog Audio Transcription Feature Documentation","description":"","frontmatter":{},"headers":[{"level":2,"title":"Overview","slug":"overview","link":"#overview","children":[]},{"level":2,"title":"Key Features","slug":"key-features","link":"#key-features","children":[]},{"level":2,"title":"General Flow","slug":"general-flow","link":"#general-flow","children":[]}],"relativePath":"index.md"}');
const _sfc_main = { name: "index.md" };
function _sfc_ssrRender(_ctx, _push, _parent, _attrs, $props, $setup, $data, $options) {
  _push(`<div${ssrRenderAttrs(_attrs)}><h1 id="fonlog-audio-transcription-feature-documentation" tabindex="-1">FonLog Audio Transcription Feature Documentation <a class="header-anchor" href="#fonlog-audio-transcription-feature-documentation" aria-hidden="true">#</a></h1><h2 id="overview" tabindex="-1">Overview <a class="header-anchor" href="#overview" aria-hidden="true">#</a></h2><p>This feature captures audio from FonLog mobile application and converts it to text using advanced speech recognition. It supports multiple recording modes and intelligent speech segmentation.</p><h2 id="key-features" tabindex="-1">Key Features <a class="header-anchor" href="#key-features" aria-hidden="true">#</a></h2><ul><li><strong>Continuous Recording</strong>: Background audio capture during time studies</li><li><strong>Manual Recording</strong>: User-controlled start/stop recording</li><li><strong>AI Voice Input</strong>: Long-press voice interaction with immediate transcription</li><li><strong>Smart Segmentation</strong>: Voice Activity Detection (VAD) for speech isolation</li><li><strong>Offline Queue</strong>: Audio files stored locally when offline, processed when online</li></ul><h2 id="general-flow" tabindex="-1">General Flow <a class="header-anchor" href="#general-flow" aria-hidden="true">#</a></h2><div class="mermaid">flowchart LR<br> A[&quot;User<br>Interaction&quot;] --&gt; B[&quot;Audio<br>Recording&quot;]<br> B --&gt; C[&quot;Speech<br>Segmentation&quot;]<br> C --&gt; D[&quot;Transcription<br>API&quot;]<br> D --&gt; E[&quot;Text<br>Storage&quot;]<br> E --&gt; F[&quot;UI<br>Display&quot;]<br></div></div>`);
}
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("index.md");
  return _sfc_setup ? _sfc_setup(props, ctx) : void 0;
};
const index = /* @__PURE__ */ _export_sfc(_sfc_main, [["ssrRender", _sfc_ssrRender]]);
export {
  __pageData,
  index as default
};
