# Pass 42, part d — native kernels (exec'd by apply42.py)
rep("function dsNearDupes(rows,threshold){","function dsNearDupesJS(rows,threshold){")
rep("function dsLeakCheck(trainRows,evalRows,threshold){","function dsLeakCheckJS(trainRows,evalRows,threshold){")
module('native-data.js');module('native.js')
rep("  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}","  try{home42Boot();orFinish42();}catch(e){console.warn('p42',e);}\n  try{(window.requestIdleCallback||setTimeout)(()=>{nat42Init();},{timeout:3000});}catch(_){}")
EXPORTS+=['nat42Init','nat42Join','dsNearDupesJS','dsLeakCheckJS','dsText','get NAT42(){return NAT42}']
