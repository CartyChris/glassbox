  add({id:'smart-route-unpriced-is-not-free',sub:'routing',uses:['sr70Billed','sr59Row'],
    what:'a model whose provider lists no price is not ranked as free by Auto · smart',
    run:()=>{const id='sr70x/unpriced';g.CATMAP.set(id,{id,_provider:'sr70x',_unpriced:true,pricing:{prompt:'0',completion:'0'}});
      try{const r=g.sr59Row(id);return [g.sr70Billed({_unpriced:true},{base:'https://api.example.test/v1'}),r.free,r.pin>0&&r.pout>0].join('|');}finally{g.CATMAP.delete(id);}},
    expect:v=>v==='true|false|true',
    antiWhat:'and a free provider, a server on this machine, or a listed price of zero is still free',
    anti:()=>{const id='sr70x/listed';g.CATMAP.set(id,{id,_provider:'sr70x',_unpriced:false,pricing:{prompt:'0',completion:'0'}});
      try{const m={_unpriced:true};return [g.sr70Billed(m,{freeTier:true}),g.sr70Billed(m,{anonymous:true}),g.sr70Billed(m,{base:'http://localhost:1234/v1'}),g.sr59Row(id).free].join('|');}finally{g.CATMAP.delete(id);}},antiExpect:v=>v==='false|false|false|true'});
