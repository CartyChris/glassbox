/* ═══════════════════ PASS 72 — A MODEL ON THIS DEVICE STAYS ON THIS DEVICE ═══════════════════
   Pass 47 promised that a model running in this browser (Gemini Nano, your own GGUF file) is never swapped for a cloud
   model. streamChat59 kept the promise; the two doors before it did not. The free route replaced one that could not run
   with a free cloud model, and the backup sent its failed or short answers to the build model. */
const onDev72=m=>m==='browser/gemini-nano'||/^gguf\//.test(String(m||''));
