# Pass 42, part f — streaming in place (exec'd by apply42.py)
module('perf3.js')
rep("""    if(last._h42!==h42){last.outerHTML=h42;const nl=$('#asst-thread').lastElementChild;if(nl){nl._h42=h42;try{genuiHydrate(nl);}catch(_){}}}}""",
    """    if(last._h42!==h42){
      if(streamPatch42(last,m,h42)){last._h42=h42;try{genuiHydrate(last);}catch(_){}}
      else{last.outerHTML=h42;const nl=$('#asst-thread').lastElementChild;if(nl){nl._h42=h42;try{genuiHydrate(nl);}catch(_){}}}}}""")
EXPORTS+=['streamPatch42','morph42']

# a local thinking model given no way to stop thinking spends its whole budget on thought and answers nothing
# (measured on Ollama 0.40: a 5,000-token reply that was 17,507 characters of reasoning and no content).
# Ollama's OpenAI-compatible endpoint honours reasoning_effort:"none"; callers that need an answer, not a think, ask for it.
rep("""    body.stream_options={include_usage:true};   // Ollama reports tokens this way""",
    """    body.stream_options={include_usage:true};   // Ollama reports tokens this way
    if(reasoning&&reasoning.effort==='none')body.reasoning_effort='none';""")
EXPORTS+=['coreAskTerms42']
