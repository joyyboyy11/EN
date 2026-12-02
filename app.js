(function(){
  var CATS = {
    conf:{n:"Confidences",dk:"#1F2A4D",lt:"#E8ECF8",t:[
      "Quel est ton souvenir préféré de nous deux ?",
      "Quand t’ai-je regardé pour la première fois en te disant « waouh » ?",
      "Quel endroit rêverais-tu de découvrir avec moi, rien que nous deux ?",
      "Quel mot ou quel geste te fait te sentir le plus aimé ?",
      "Quel petit geste de ma part te fait fondre ?",
      "Décris notre soirée parfaite, sans rien oublier.",
      "Quel moment de notre histoire referais-tu à l’identique ?",
      "Qu’aimerais-tu que nous fassions plus souvent ensemble ?"]},
    mots:{n:"Regards & mots doux",dk:"#B83A6B",lt:"#FCE9F0",t:[
      "Regardez-vous dans les yeux pendant 1 minute, sans parler ni rire.",
      "Dis 3 choses que tu adores chez moi, à voix basse.",
      "Murmure-moi à l’oreille ce qui t’a séduit chez moi.",
      "Écris un mot doux sur un papier et glisse-le dans ma main.",
      "Raconte-moi un rêve que tu as fait de nous.",
      "Dis-moi ce que tu as pensé de moi le jour de notre rencontre.",
      "Fais-moi un compliment sur un détail que je crois que tu n’as pas remarqué.",
      "Chuchote-moi ce que tu aimerais que nous fassions ce week-end."]},
    tend:{n:"Tendresse",dk:"#6B3F7A",lt:"#F1E8F5",t:[
      "Câlin de 2 minutes, sans bouger ni parler.",
      "Caresse doucement la main de l’autre pendant 1 minute.",
      "Pose ta tête sur l’épaule de l’autre et savourez le silence 1 minute.",
      "Enlacez-vous et balancez-vous doucement, comme une danse lente.",
      "Dessine du bout du doigt un mot doux dans le dos de l’autre : il doit deviner.",
      "Caresse les cheveux de l’autre pendant 2 minutes.",
      "Dépose un baiser sur chaque doigt de la main de l’autre.",
      "Enlacés, respirez ensemble au même rythme pendant 1 minute."]},
    sens:{n:"Sensualité",dk:"#8C1C32",lt:"#FBE6EA",t:[
      "Masse les épaules de l’autre pendant 3 minutes, avec une huile ou une crème.",
      "Échangez un baiser lent d’au moins 30 secondes. Prenez votre temps.",
      "Embrasse doucement le cou de l’autre pendant 1 minute.",
      "Yeux bandés, devine où l’autre dépose un baiser : main, joue, épaule…",
      "Masse les mains de l’autre avec une crème parfumée.",
      "Dansez un slow, joue contre joue, sur la chanson de votre choix.",
      "Effleure du bout des doigts le bras de l’autre, de l’épaule au poignet.",
      "Dis à l’autre où tu aimerais recevoir un baiser, puis reçois-le."]},
    defi:{n:"Défis du soir",dk:"#B07A12",lt:"#FBF1D9",t:[
      "Préparez ensemble un dîner aux chandelles, même tout simple.",
      "Composez une playlist de 5 chansons « pour nous » et écoutez-la ensemble.",
      "Habillez-vous comme pour un grand rendez-vous… à la maison.",
      "Offre à l’autre un moment détente : thé, musique douce, lumière tamisée.",
      "Écrivez chacun 3 envies pour votre prochain week-end à deux, puis comparez.",
      "Prenez une photo de vous deux et choisissez ensemble la légende.",
      "Dansez dans le salon sur la chanson de votre premier rendez-vous.",
      "Partagez un dessert avec une seule cuillère."]},
    joker:{n:"Joker",dk:"#2A0F1C",lt:"#F7E6C4",joker:true,t:[
      "Passe ton tour : l’autre t’offre un câlin.",
      "Choisis toi-même ta prochaine carte : dis à l’autre laquelle des familles tu veux.",
      "L’autre te sert la boisson de ton choix.",
      "L’autre te fait un compliment sincère.",
      "Pause : un baiser lent, puis on repart."]}
  };
  var $ = function(id){return document.getElementById(id)};
  var active = {conf:1,mots:1,tend:1,sens:1,defi:1,joker:1};
  var S = {names:["",""],deck:[],cur:null,turn:0,total:0,drawn:false,played:[]};

  /* thème */
  var root = document.documentElement;
  $("theme").onclick = function(){
    var dark = root.getAttribute("data-theme")==="dark" ||
      (!root.getAttribute("data-theme") && matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-theme", dark ? "light" : "dark");
  };

  /* puces de familles */
  var chips = $("chips");
  Object.keys(CATS).forEach(function(k){
    var b = document.createElement("button");
    b.type="button"; b.className="chip"; b.style.setProperty("--c", CATS[k].dk==="#2A0F1C" ? "#B07A12" : CATS[k].dk);
    b.setAttribute("aria-pressed","true");
    b.textContent = CATS[k].n + " (" + CATS[k].t.length + ")";
    b.onclick = function(){
      active[k] = active[k] ? 0 : 1;
      b.setAttribute("aria-pressed", active[k] ? "true" : "false");
    };
    chips.appendChild(b);
  });

  function shuffle(a){
    for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}
    return a;
  }
  function show(id){["setup","game","end"].forEach(function(s){$(s).classList.toggle("hidden", s!==id)})}
  function name(i){return S.names[i]}

  function buildDeck(){
    var d=[];
    Object.keys(CATS).forEach(function(k){
      if(active[k]) CATS[k].t.forEach(function(t){d.push({k:k,t:t})});
    });
    return shuffle(d);
  }

  function updateHud(){
    $("turn").innerHTML = "À toi, <b></b>";
    $("turn").querySelector("b").textContent = name(S.turn);
    $("count").textContent = S.deck.length + (S.cur ? 1 : 0) + " carte(s) restante(s)";
    $("prog").style.width = (S.total ? (S.total - S.deck.length - (S.cur?1:0)) / S.total * 100 : 0) + "%";
  }

  function start(){
    var n1 = $("p1").value.trim() || "Joueur 1";
    var n2 = $("p2").value.trim() || "Joueur 2";
    S.names=[n1,n2];
    S.deck = buildDeck();
    if(!S.deck.length){ alert("Choisis au moins une famille de cartes."); return; }
    S.total=S.deck.length; S.turn=0; S.cur=null; S.drawn=false; S.played=[];
    $("hist").innerHTML=""; $("histBox").classList.add("hidden");
    $("card").classList.remove("flipped");
    $("hint").textContent="Touche la carte pour la tirer";
    $("done").disabled=true; $("skip").disabled=true;
    updateHud(); show("game");
  }

  function renderFace(c){
    var cat = CATS[c.k], f = $("front");
    f.style.setProperty("--dk",cat.dk); f.style.setProperty("--lt",cat.lt);
    f.className = "face front" + (cat.joker ? " joker" : "");
    f.innerHTML = '<div class="tag"></div><div class="h">♥</div><p></p>';
    f.querySelector(".tag").textContent = cat.n;
    f.querySelector("p").textContent = c.t;
  }

  function draw(){
    if(S.drawn) return;
    if(!S.deck.length){ finish(); return; }
    S.cur = S.deck.pop();
    S.drawn = true;
    var card = $("card");
    card.classList.remove("flipped");
    renderFace(S.cur);
    void card.offsetWidth;
    setTimeout(function(){ card.classList.add("flipped") }, 40);
    $("hint").textContent = "Jouez cette carte ensemble. Pas envie ? Tirez-en une autre.";
    $("done").disabled=false;
    $("skip").disabled = S.deck.length===0;
    updateHud();
  }

  function next(){
    if(!S.drawn) return;
    var li = document.createElement("li");
    li.textContent = name(S.turn) + " — " + S.cur.t;
    $("hist").insertBefore(li, $("hist").firstChild);
    $("histBox").classList.remove("hidden");
    S.played.push(S.cur); S.cur=null; S.drawn=false;
    S.turn = 1 - S.turn;
    $("card").classList.remove("flipped");
    $("done").disabled=true; $("skip").disabled=true;
    if(!S.deck.length){ setTimeout(finish, 500); updateHud(); return; }
    $("hint").textContent = "Touche la carte pour la tirer";
    updateHud();
  }

  function skip(){
    if(!S.drawn || !S.deck.length) return;
    S.deck.unshift(S.cur);      // la carte retourne au fond de la pile
    S.cur=null; S.drawn=false;
    $("card").classList.remove("flipped");
    $("done").disabled=true; $("skip").disabled=true;
    setTimeout(draw, 450);
  }

  function finish(){
    $("endTxt").textContent = S.names[0] + " et " + S.names[1] + ", vous avez joué " + S.played.length + " carte(s). La suite de la soirée vous appartient.";
    show("end");
  }

  $("start").onclick = start;
  $("stack").onclick = draw;
  $("done").onclick = next;
  $("skip").onclick = skip;
  $("reset").onclick = function(){ if(confirm("Recommencer la partie ?")) start(); };
  $("again").onclick = start;
  $("home").onclick = function(){ show("setup") };
})();
