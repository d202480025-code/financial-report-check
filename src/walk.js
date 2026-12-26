const chapter=()=>Math.max(0,nav.findIndex(a=>a.hash===location.hash));
function view(id,top=false){requestAnimationFrame(()=>$(id)?.scrollIntoView({block:top?'start':'nearest'}))}
