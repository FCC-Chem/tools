/* Class Game mascots, shared by the projector page and the phone page.
   0–23 are emoji; 24–83 are the "Lab Crew" badges in assets/crew/ (art made in ChatGPT, see Final Boss Art/LAB_CREW_ART_PROMPTS.md).
   A mascot is stored as its number (Firebase rule players.m allows 0–99), so keep this order and only add to the end. */
(function(){
 const E=['🦊','🐸','🐙','🦄','🐲','🐼','🦁','🐧','🐢','🦖','🦉','🐝','🦈','🐯','🐨','🦩','🧪','⚛️','🔬','🚀','⚡','🔥','💎','🌈'];
 const L=['flask-fox','beaker-bear','tube-otter','buret-giraffe','rbf-owl','volflask-penguin','cylinder-snake','funnel-frog','pipette-hummingbird','sepfunnel-jelly',
  'atom-cat','proton-pup','neutron-panda','electron-bee','hydrogen-bunny','helium-piglet','diamond-mole','gold-goldfish','neon-swan','ion-hedgehog',
  'volcano-dino','flame-phoenix','fizz-otter','catalyst-cheetah','snow-owl','candle-dragon','rust-robot','seesaw-seals','redox-eel','neutral-buddies',
  'ice-penguin','drop-whale','steam-cloud','balloon-elephant','ph-chameleon','buffer-turtle','polar-bear','hbond-koalas','mole-scoop','avocado',
  'goggles-raccoon','labcoat-llama','bunsen-hamster','microscope-mouse','hotplate-cat','balance-squirrel','centrifuge-sloth','tile-platypus','shower-duck','stirbar-flamingo',
  'helix-worms','enzyme-crab','amoeba','hex-bee','glow-firefly','salt-cat','lemon-battery','space-otter','magnet-hippo','boss-flask'];
 const NICE={rbf:'flask',volflask:'flask',sepfunnel:'funnel',ph:'pH',hbond:'H-bond',stirbar:'stir-bar'};
 const me=document.currentScript&&document.currentScript.src||'';const base=me.replace(/mascots\.js.*$/,'')+'crew/';
 const M=E.concat(L.map(n=>'lc:'+n));
 window.CG_M=M;window.CG_M_EMOJI=E.length;
 /* picture or emoji for mascot m, as HTML */
 window.cgMI=m=>{const v=M[m];if(v==null)return '';return v.startsWith('lc:')?`<img class="mimg" src="${base}lc-${v.slice(3)}.webp" alt="" draggable="false">`:v};
 /* a name for screen readers */
 window.cgML=m=>{const v=M[m];if(v==null)return '';return v.startsWith('lc:')?v.slice(3).split('-').map(w=>NICE[w]||w).join(' '):v};
 window.cgMOk=m=>m!=null&&m!==''&&Number.isInteger(+m)&&+m>=0&&+m<M.length;
})();
