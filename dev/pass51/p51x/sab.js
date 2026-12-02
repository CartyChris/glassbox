  {id:'openai-max-tokens-again',export:'shape51',why:'OpenAI gets max_tokens again, which its reasoning models refuse with HTTP 400',broken:()=>b=>b},
  {id:'refusals-not-repaired',export:'repair51',why:'a provider that names the parameter it refuses gets the same request again and fails',broken:()=>()=>null},
  {id:'section-settings-ignored',export:'out51Merge',why:'a section\'s own output settings are ignored',broken:()=>all=>Object.assign({},all)},
  {id:'responses-events-dropped',export:'resp51Event',why:'OpenAI\'s reasoning summary and encrypted trace never reach the Reason Lab',broken:()=>()=>false},
