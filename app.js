const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],KEY="parisfit.v1";
let storage;try{storage=window.localStorage;}catch{storage=null;}
let loaded=PARISFIT_STATE.load(storage),data=loaded.data,storageIssue=loaded.issue;
function save(){
 if(storageIssue==='invalid-data'){toast('Données locales incohérentes : exporte-les avant de réinitialiser.');return false;}
 if(!PARISFIT_STATE.persist(storage,data)){storageIssue='storage-unavailable';showStorageNotice();toast('Enregistrement impossible. Tes modifications restent temporaires.');return false;}
 storageIssue=null;showStorageNotice();return true;
}
function showStorageNotice(){const el=$('#storage-notice');if(el){el.hidden=!storageIssue;el.textContent=storageIssue==='invalid-data'?'Données locales illisibles : elles sont conservées sans modification. Exporte-les dans Mon espace avant une réinitialisation.':'Stockage local indisponible : les modifications de cette session ne seront pas conservées.';}}
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove("show"),2200)}
function view(n){
 if(!n)return;
 $$(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+n));
 $$("[data-view]").forEach(x=>x.classList.toggle("active",x.dataset.view===n));
 if(n==="coach"){window.parisfitCoachRequested=true;window.parisfitLoadCoach?.();requestAnimationFrame(()=>window.parisfitLoadCoach?.());}
 window.dispatchEvent(new CustomEvent("parisfit:view-change",{detail:{view:n}}));
 window.scrollTo({top:0,behavior:"smooth"});
}
// Bind each declared navigation control directly; use $$ (querySelectorAll)
// because one click can originate from any of the four app views.
$$("[data-view]").forEach(trigger=>trigger.addEventListener("click",event=>{
 if(trigger.tagName==="A")event.preventDefault();
 view(trigger.dataset.view);
}));
$("#date").textContent=new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
function dialog(html){$("#modal-content").innerHTML=html;$("#modal").showModal()}
$("#modal").addEventListener("close",()=>clearInterval(breath.timer));
$("#modal").addEventListener("click",e=>{if(e.target===$("#modal"))$("#modal").close()});
function canEdit(){if(storageIssue==='invalid-data'){toast('Exporte tes données depuis Mon espace, puis réinitialise-les avant de modifier.');return false;}return true;}
function energy(){if(!canEdit())return;dialog('<p class="eyebrow">MON RESSENTI</p><h2>Comment est ton énergie aujourd’hui ?</h2><p>Il n’y a pas de bonne ou de mauvaise réponse.</p><div class="choices"><button data-e="low">🌿<br>Douce</button><button data-e="medium">☁<br>Modérée</button><button data-e="high">☀<br>Bonne</button></div>');$$("[data-e]").forEach(b=>b.onclick=()=>{data.energy=b.dataset.e;const stored=save();render();$("#modal").close();if(stored)toast("Ressenti enregistré.")})}
$$("[data-energy]").forEach(b=>b.onclick=energy);
function render(){
 showStorageNotice();
 const labels={low:["Douce","Un peu de récupération fait du bien."],medium:["Modérée","Avance à ton rythme."],high:["Pleine","Ton ressenti, enregistré sur cet appareil."]};
 const feeling=labels[data.energy];
 $("#energy").textContent=feeling?feeling[0]:"À renseigner";
 $("#energy-note").textContent=feeling?(storageIssue?"Ressenti temporaire · non enregistré":"Ressenti enregistré sur cet appareil"):"Aucun ressenti enregistré";
 $("#score").innerHTML='—<small>/100</small>';
 $(".score-ring-progress").style.setProperty("--pct",0);
 $("#score-note").textContent="Indice non calculé · aucune mesure";
 $("#vitality-delta").textContent="Non calculé";
 $("#vitality-streak").textContent="Aucune série calculée";
 $("#water-count").textContent=data.water;
 $("#glasses").innerHTML=Array.from({length:8},(_,i)=>'<span class="glass '+(i<data.water?"filled":"")+'"></span>').join("");
 $("#water-progress").value=data.water;
 $("#water-percent").textContent=Math.round(data.water/8*100)+"%";
 $("#water-desc").textContent=data.water>=8?"Objectif atteint · bravo !":"Encore "+((8-data.water)*0.25).toLocaleString("fr-FR")+" L · "+data.water+"/8 verres";
 const n=feeling?({low:2,medium:4,high:6}[data.energy]):0;
 $("#energy-dots").innerHTML=Array.from({length:6},(_,i)=>'<span class="edot '+(i<n?"filled":"")+'"></span>').join("");
 $("#greeting").textContent="Bonjour"+(data.name?", "+data.name:" ")+" 👋";
 const h=$("#habits");h.innerHTML=data.habits.length?data.habits.map(x=>'<div class="habit"><button data-check="'+escape(x.id)+'">'+(x.done?"✓":"○")+'</button><div><b>'+escape(x.title)+'</b><small>'+escape(x.frequency||"À mon rythme")+'</small></div><button class="delete" data-delete="'+escape(x.id)+'">×</button></div>').join(""):'<div class="empty"><b>Ton espace est prêt.</b><p>Ajoute une première habitude qui te ferait du bien.</p><button class="outline" id="empty-add">Créer une habitude</button></div>';const add=$("#empty-add");if(add)add.onclick=habitDialog;renderCoachStats();$("#coach-greeting-text").innerHTML="Bonjour"+(data.name?" "+escape(data.name):"")+" ! <i>✦</i>";}
function escape(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function habitDialog(){if(!canEdit())return;dialog('<p class="eyebrow">NOUVELLE HABITUDE</p><h2>Un petit pas qui te fait du bien.</h2><div class="field"><label>Mon habitude</label><input id="habit-title" maxlength="70" placeholder="Ex. Lire quelques pages"></div><div class="field"><label>Mon rythme</label><select id="habit-frequency"><option>Chaque jour</option><option>Quelques fois par semaine</option><option>À mon rythme</option></select></div><button class="primary" id="habit-save">Ajouter cette habitude</button>');$("#habit-save").onclick=()=>{const title=$("#habit-title").value.trim();if(!title)return toast("Donne un nom à ton habitude.");data.habits.push({id:Date.now().toString(),title,frequency:$("#habit-frequency").value,done:false});const stored=save();render();$("#modal").close();if(stored)toast("Habitude créée.")}}
$("#add-habit").onclick=habitDialog;
$("#habits").addEventListener("click",e=>{if(e.target.dataset.check){const h=data.habits.find(x=>x.id===e.target.dataset.check);if(!h)return;h.done=!h.done;save();render()}if(e.target.dataset.delete){data.habits=data.habits.filter(x=>x.id!==e.target.dataset.delete);save();render()}});
$("#water-add").onclick=()=>{if(!canEdit())return;data.water=Math.min(8,data.water+1);const stored=save();render();if(stored)toast("Verre ajouté.")};$("#water-reset").onclick=()=>{if(!canEdit())return;data.water=0;save();render()};
$("#meal-ideas").onclick=()=>dialog('<p class="eyebrow">IDÉES DE REPAS</p><h2>Composer simplement</h2><ul>'+PARISFIT_DEMO.meals.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ul><p>Vérifie les allergènes et adapte les portions à tes besoins.</p>');
function breath(){dialog('<div style="text-align:center"><p class="eyebrow">PAUSE RESPIRATION</p><h2>Respire tranquillement</h2><div class="breath-orb" id="breath-label">INSPIRE</div><p>Inspire doucement, puis expire sans forcer. Arrête si tu ressens un inconfort.</p><button class="outline" id="breath-stop">Terminer</button></div>');let phase=false;clearInterval(breath.timer);breath.timer=setInterval(()=>{const el=$("#breath-label");if(!el){clearInterval(breath.timer);return}phase=!phase;el.textContent=phase?"INSPIRE":"EXPIRE"},4000);$("#breath-stop").onclick=()=>{$("#modal").close();clearInterval(breath.timer)}}
$("#breath").onclick=breath;$("#breath2").onclick=breath;
$("#journal").onclick=()=>{if(!canEdit())return;dialog('<p class="eyebrow">MON JOURNAL</p><h2>Qu’as-tu envie de déposer ici ?</h2><div class="field"><textarea id="journal-entry" rows="5" placeholder="Écris librement. Ce texte reste sur cet appareil.">'+escape(data.journal)+'</textarea></div><button class="primary" id="journal-save">Enregistrer</button>');$("#journal-save").onclick=()=>{data.journal=$("#journal-entry").value;const stored=save();$("#modal").close();if(stored)toast("Journal enregistré sur cet appareil.")}};
$("#rest").onclick=()=>dialog('<div style="text-align:center"><div class="breath-orb">PAUSE</div><h2>Tu as le droit de ne rien faire.</h2><p>Profite d’une musique, d’un moment calme ou ferme simplement les yeux.</p></div>');
$("#sos").onclick=()=>dialog('<p class="eyebrow">SOS CRAQUAGE</p><h2>On fait une pause ensemble.</h2><p>Tu n’as rien raté. Pose les épaules, relâche la mâchoire. Tu peux prendre ton temps.</p><div class="actions"><button class="primary" id="sos-breath">Faire trois respirations</button><button class="outline" id="sos-kind">Me parler avec douceur</button></div>');
$("#modal-content").addEventListener("click",e=>{if(e.target.id==="sos-breath")breath();if(e.target.id==="sos-kind")dialog('<div style="text-align:center"><div class="breath-orb">TU FAIS DE TON MIEUX</div><h2>Et c’est déjà important.</h2><p>Tu peux choisir une petite action, appeler quelqu’un ou simplement te reposer. Rien ne presse.</p></div>')});

let parisfitSupabaseClient = null;
let parisfitAuthUser = null;
let parisfitAuthReady = false;
let parisfitAuthLoading = false;
let parisfitAuthUnavailable = false;
let parisfitPasswordRecovery = false;
let parisfitAuthMessage = "";

function renderAccountPanel(){
 const panel=$("#account-panel");if(!panel)return;
 if(!parisfitAuthReady){
  panel.innerHTML='<p class="account-status">Connexion sécurisée : '+(parisfitAuthUnavailable?'service indisponible pour le moment.':parisfitAuthLoading?'initialisation…':'prête à initialiser')+'</p>';
  if(parisfitAuthUnavailable)panel.innerHTML+='<p class="account-note">La connexion nécessite Internet. Tes données locales restent accessibles.</p><button type="button" class="outline" data-auth-action="retry">Réessayer</button>';
  return;
 }
 const status=parisfitAuthMessage?'<p class="account-status" role="status">'+escape(parisfitAuthMessage)+'</p>':'';
 if(parisfitPasswordRecovery){
  panel.innerHTML='<div class="account-heading"><span class="account-mark">↻</span><div><b>Nouveau mot de passe</b><small>Choisis un nouveau mot de passe pour ton compte</small></div></div>'+status+'<div class="field"><label for="auth-new-password">Nouveau mot de passe</label><input id="auth-new-password" type="password" autocomplete="new-password" minlength="8" maxlength="128" placeholder="8 caractères minimum"></div><button type="button" class="primary" data-auth-action="update-password">Enregistrer le nouveau mot de passe</button>';
  return;
 }
 if(parisfitAuthUser){
  panel.innerHTML='<div class="account-heading"><span class="account-mark">✓</span><div><b>Compte connecté</b><small>'+escape(parisfitAuthUser.email||"Adresse vérifiée")+'</small></div></div>'+status+'<p class="account-note">Tes habitudes, ton journal et tes autres données existantes restent sur cet appareil. Rien n’est envoyé ni synchronisé automatiquement.</p><button type="button" class="outline" data-auth-action="signout">Se déconnecter</button>';
  return;
 }
 panel.innerHTML='<div class="account-heading"><span class="account-mark">↗</span><div><b>Mon compte PARISFIT</b><small>Créer un compte ou retrouver ton espace</small></div></div>'+status+
 '<div class="field"><label for="auth-email">Adresse e-mail</label><input id="auth-email" type="email" autocomplete="email" maxlength="254" placeholder="toi@exemple.com"></div>'+
 '<div class="field"><label for="auth-password">Mot de passe</label><input id="auth-password" type="password" autocomplete="current-password" minlength="8" maxlength="128" placeholder="8 caractères minimum"></div>'+
 '<div class="account-actions"><button type="button" class="primary" data-auth-action="signin">Se connecter</button><button type="button" class="outline" data-auth-action="signup">Créer mon compte</button></div>'+
 '<button type="button" class="account-link" data-auth-action="reset">Mot de passe oublié ?</button>'+
 '<p class="account-note">La confirmation de l’adresse e-mail peut être demandée. La création du compte ne transfère aucune donnée locale.</p>';
}
async function initParisfitAuth(){
 if(parisfitAuthReady||parisfitAuthLoading)return;
 parisfitPasswordRecovery=parisfitPasswordRecovery||/(?:^|[&#])type=recovery(?:&|$)/i.test(window.location.hash.slice(1));
 parisfitAuthLoading=true;parisfitAuthUnavailable=false;renderAccountPanel();
 try{
  const authModule=await import("./supabase-auth.js");
  parisfitSupabaseClient=await authModule.createParisfitSupabaseClient();
  const {data,error}=await parisfitSupabaseClient.auth.getSession();
  if(error)throw error;
  parisfitAuthUser=data.session?.user||null;
  parisfitAuthReady=true;
  parisfitSupabaseClient.auth.onAuthStateChange((event,session)=>{
   if(event==="PASSWORD_RECOVERY")parisfitPasswordRecovery=true;
   parisfitAuthUser=session?.user||null;
   if($("#account-panel"))renderAccountPanel();
  });
 }catch{
  parisfitAuthUnavailable=true;
  parisfitAuthReady=false;
 }finally{
  parisfitAuthLoading=false;
 }
 renderAccountPanel();
}
async function parisfitAuthAction(action){
 if(action==="retry"){initParisfitAuth();return;}
 if(!parisfitSupabaseClient){toast("Connexion momentanément indisponible.");return;}
 const email=$("#auth-email")?.value.trim().toLowerCase()||"";
 const password=$("#auth-password")?.value||"";
 const redirectTo=window.location.origin+window.location.pathname;
 parisfitAuthMessage="";
 if(action!=="signout"&&action!=="reset"&&action!=="update-password"&&(!email||!/^\S+@\S+\.\S+$/.test(email))){parisfitAuthMessage="Saisis une adresse e-mail valide.";renderAccountPanel();return;}
 if((action==="signup"||action==="signin")&&password.length<8){parisfitAuthMessage="Le mot de passe doit contenir au moins 8 caractères.";renderAccountPanel();return;}
 if(action==="reset"&&!email){parisfitAuthMessage="Saisis ton adresse e-mail pour recevoir un lien de réinitialisation.";renderAccountPanel();return;}
 const newPassword=$("#auth-new-password")?.value||"";
 if(action==="update-password"&&newPassword.length<8){parisfitAuthMessage="Le mot de passe doit contenir au moins 8 caractères.";renderAccountPanel();return;}
 const panel=$("#account-panel");if(panel)panel.setAttribute("aria-busy","true");
 try{
  if(action==="update-password"){
   const {error}=await parisfitSupabaseClient.auth.updateUser({password:newPassword});
   if(error)throw error;
   parisfitPasswordRecovery=false;
   parisfitAuthMessage="Ton nouveau mot de passe a été enregistré.";
  }else if(action==="signup"){
   const {data,error}=await parisfitSupabaseClient.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}});
   if(error)throw error;
   parisfitAuthUser=data.session?.user||null;
   parisfitAuthMessage=data.session?"Compte créé et connecté.":"Compte créé. Vérifie ta boîte e-mail pour confirmer ton adresse.";
  }else if(action==="signin"){
   const {data,error}=await parisfitSupabaseClient.auth.signInWithPassword({email,password});
   if(error)throw error;
   parisfitAuthUser=data.user||data.session?.user||null;
   parisfitAuthMessage="Connexion réussie.";
  }else if(action==="reset"){
   const {error}=await parisfitSupabaseClient.auth.resetPasswordForEmail(email,{redirectTo});
   if(error)throw error;
   parisfitAuthMessage="Si un compte correspond à cette adresse, un e-mail de réinitialisation va être envoyé.";
  }else if(action==="signout"){
   const {error}=await parisfitSupabaseClient.auth.signOut();
   if(error)throw error;
   parisfitAuthUser=null;
   parisfitPasswordRecovery=false;
   parisfitAuthMessage="Tu es déconnecté.";
  }
 }catch(error){
  const message=String(error?.message||"");
  if(/invalid login credentials/i.test(message))parisfitAuthMessage="Adresse e-mail ou mot de passe incorrect.";
  else if(/already registered|user already exists/i.test(message))parisfitAuthMessage="Un compte existe déjà. Essaie de te connecter.";
  else if(/password/i.test(message))parisfitAuthMessage="Le mot de passe ne respecte pas les règles demandées.";
  else if(/redirect|url/i.test(message))parisfitAuthMessage="Adresse de retour non autorisée. La configuration des URL Supabase doit être vérifiée.";
  else parisfitAuthMessage="Impossible de terminer cette action. Vérifie ta connexion et réessaie.";
 }
 if(panel)panel.removeAttribute("aria-busy");
 renderAccountPanel();
}
$("#modal-content").addEventListener("click",e=>{
 const button=e.target.closest("[data-auth-action]");
 if(button){e.preventDefault();parisfitAuthAction(button.dataset.authAction);}
});
$("#modal-content").addEventListener("keydown",e=>{
 if(e.key==="Enter"&&(e.target.id==="auth-email"||e.target.id==="auth-password")){e.preventDefault();parisfitAuthAction("signin");}
 if(e.key==="Enter"&&e.target.id==="auth-new-password"){e.preventDefault();parisfitAuthAction("update-password");}
});

function settings(){dialog('<p class="eyebrow">MON ESPACE</p><h2>Préférences PARISFIT</h2><div class="field"><label>Comment veux-tu qu’on t’appelle ?</label><input id="name" maxlength="40" value="'+escape(data.name)+'" placeholder="Prénom facultatif"></div><p>Les données de cette version restent dans le stockage local de ce navigateur. La connexion à un compte ne les synchronise pas automatiquement.</p><div class="actions"><button class="primary" id="save-profile">Enregistrer</button><button class="outline" id="export-data">Exporter mes données</button><button class="outline" id="clear-data">Effacer mes données</button></div><section class="account-panel" id="account-panel" aria-live="polite"><p class="account-status">Préparation de la connexion…</p></section>');renderAccountPanel();initParisfitAuth();}
$("#modal-content").addEventListener("click",e=>{if(e.target.id==='export-data'){try{const raw=storage.getItem(KEY)||'{}';const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='parisfit-donnees-locales.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{toast('Export impossible : stockage indisponible.');}}});
$("#settings").onclick=settings;$("#profile").onclick=settings;
$("#modal-content").addEventListener("click",e=>{if(e.target.id==="save-profile"){if(!canEdit())return;data.name=$("#name").value.trim();const stored=save();render();$("#modal").close();if(stored)toast("Préférences enregistrées.")}if(e.target.id==="clear-data"&&confirm("Effacer les données PARISFIT sur cet appareil ?")){if(!PARISFIT_STATE.clear(storage)){toast('Effacement impossible : stockage indisponible.');return;}data=PARISFIT_STATE.fresh();storageIssue=null;render();$("#modal").close();toast("Données locales effacées.")}});
render();
/* ===== COACH IA PARISFIT — ajout premium, interface existante préservée ===== */
const coachExercises=PARISFIT_DEMO.exercises;
const coachAnim={squat:"coach-squat",pushup:"coach-pushup",plank:"coach-plank",lunge:"coach-lunge",jumpingjack:"coach-jumpingjack",mountainclimber:"coach-mountain",stretch:"coach-stretch",shoulders:"coach-shoulders"};
function coachInit(){
  if(!$("#view-coach"))return;
  $("#coach-greeting-text").innerHTML="Bonjour"+(data.name?" "+escape(data.name):"")+" ! <i>✦</i>";
  renderCoachStats();renderCoachStage("squat");renderCoachExercises("all");
  $("#coach-stage-prev").onclick=()=>{const i=coachExercises.findIndex(x=>x.id===window.parisfitCoachExercise);renderCoachStage(coachExercises[(i-1+coachExercises.length)%coachExercises.length].id);};
  $("#coach-stage-next").onclick=()=>{const i=coachExercises.findIndex(x=>x.id===window.parisfitCoachExercise);renderCoachStage(coachExercises[(i+1)%coachExercises.length].id);};

  $("#coach-stage-start").onclick=coachStartSingleExercise;$("#coach-start-session").onclick=coachStartSession;
  $("#coach-chat-send").onclick=coachChatSend;
  $("#coach-chat-input").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();coachChatSend();}});
  $("#coach-ai-consent").addEventListener("click",e=>{const action=e.target.closest("[data-ai-consent]")?.dataset.aiConsent;if(action)coachSaveAiConsent(action==="grant");});
  $("#coach-ai-manage").onclick=async()=>{if(!parisfitAuthReady)await initParisfitAuth();if(!parisfitAuthUser){settings();return;}coachRenderConsent();};
  $("#coach-settings").onclick=settings;
  const previewButton=$("#coach-pr13-toggle"),previewFrame=$("#coach-pr13-frame"),previewPanel=$("#coach-pr13-embed"),previewStatus=$("#coach-pr13-status");
  const openCoachPreview=()=>{
    previewPanel.hidden=false;
    previewButton.setAttribute("aria-expanded","true");
    previewButton.textContent="Masquer le coach 3D";
    if(!previewFrame.getAttribute("src"))previewFrame.src="https://parisfit-coach-review-nihw.onrender.com/";
    previewStatus.textContent="Chargement de la prévisualisation 3D…";
  };
  previewButton.onclick=()=>{
    const opening=previewPanel.hidden;
    if(opening){
      openCoachPreview();
      previewPanel.scrollIntoView({behavior:"smooth",block:"nearest"});
    }else{
      previewPanel.hidden=true;
      previewButton.setAttribute("aria-expanded","false");
      previewButton.textContent="Afficher le coach 3D";
      previewStatus.textContent="Prévisualisation masquée. Elle reste disponible dans cet écran.";
    }
  };
  previewFrame.addEventListener("load",()=>{previewStatus.textContent="Prévisualisation intégrée chargée. Les contrôles et les retours visuels sont disponibles dans le cadre.";});
  $$("[data-view='coach']").forEach(b=>b.addEventListener("click",()=>{renderCoachStats();}));
  $$("[data-q]").forEach(b=>b.onclick=()=>coachQuick(b.dataset.q));
  $$("[data-filter]").forEach(b=>b.onclick=function(){$$("[data-filter]").forEach(x=>x.classList.toggle("active",x===this));renderCoachExercises(this.dataset.filter);});
}
function renderCoachStats(){
  const labels={low:["Énergie douce","Privilégie la récupération aujourd'hui."],medium:["Énergie modérée","Un rythme adapté peut te convenir."],high:["Bonne énergie","Choisis une activité qui te fait plaisir."]};
  const el=$("#coach-score"),note=$("#coach-score-note"),energy=$("#coach-energy");
  if(data.energy){el.innerHTML="✓<small> noté</small>";note.textContent=labels[data.energy]?labels[data.energy][1]:"Ressenti déclaré par toi.";energy.textContent=labels[data.energy]?labels[data.energy][0]:"À renseigner";}
  else{el.innerHTML="—<small>/100</small>";note.textContent="Complète ton ressenti pour démarrer";energy.textContent="À renseigner";}
}
function coachFigure(id){
 return '<div class="coach-library-preview"><img src="./assets/coach/previews/'+id+'.jpg" alt="" loading="lazy"><span>Consulter les instructions</span></div>';
}
function renderCoachStage(id){
 const x=coachExercises.find(e=>e.id===id)||coachExercises[0],index=coachExercises.findIndex(e=>e.id===x.id);
 $("#coach-stage-title").textContent=x.title;
 $("#coach-stage-subtitle").textContent="Modèle humain 3D · animations expérimentales";
 // Keep the renderer mounted: switching exercises must not destroy its canvas.
 $("#coach-stage-visual").dataset.exercise=x.id;
 $("#coach-stage-desc").textContent=x.desc;
 $("#coach-stage-muscles").textContent=x.muscles;
 $("#coach-stage-level").textContent=x.level+" · "+x.time;
 $("#coach-stage-index").textContent="EXERCICE "+(index+1)+" / "+coachExercises.length;
 $("#coach-stage-visual").classList.remove("is-paused");

 window.parisfitCoachExercise=x.id;
 window.dispatchEvent(new CustomEvent("parisfit:coach-exercise",{detail:{id:x.id,anim:x.anim,title:x.title}}));
}
function renderCoachExercises(filter){
 const grid=$("#coach-exercises"),list=filter==="all"?coachExercises:coachExercises.filter(x=>x.cat===filter);
 grid.innerHTML=list.map(x=>`<article class="coach-exercise-card" role="button" tabindex="0" data-ex="${x.id}"><div class="coach-exercise-demo">${coachFigure(x.id)}</div><h4>${escape(x.title)}</h4><div class="ex-meta">${escape(x.level)} · ${escape(x.time)}</div><p>${escape(x.desc)}</p><div class="ex-foot">${escape(x.muscles)}${x.noMateriel?" · Sans matériel":""}</div></article>`).join("");
 $$("[data-ex]").forEach(card=>{card.onclick=function(){renderCoachStage(this.dataset.ex);$("#coach-stage-visual").scrollIntoView({behavior:"smooth",block:"center"});};card.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();card.click();}};});
}
$("#workout-rec").onclick=()=>view("coach");
let coachSessionIndex=-1;
function coachStartSingleExercise(){const id=window.parisfitCoachExercise||"squat";renderCoachStage(id);toast("Instructions ouvertes. Animation expérimentale disponible après chargement du modèle.");}
function coachStartSession(){
 coachSessionIndex=0;renderCoachStage(coachExercises[0].id);$("#coach-stage-index").textContent="SÉANCE GUIDÉE · 1 / 5";
 $("#coach-stage-start").textContent="Exercice suivant →";
 $("#coach-stage-start").onclick=()=>{coachSessionIndex++;if(coachSessionIndex>=5){coachSessionIndex=-1;$("#coach-stage-start").textContent="Commencer cette séance";$("#coach-stage-start").onclick=coachStartSession;toast("Parcours de consignes terminé. Aucun entraînement effectué n’est enregistré.");return;}renderCoachStage(coachExercises[coachSessionIndex].id);$("#coach-stage-index").textContent="SÉANCE GUIDÉE · "+(coachSessionIndex+1)+" / 5";};
 $("#coach-stage-visual").scrollIntoView({behavior:"smooth",block:"center"});toast("Séance guidée démarrée. Premier exercice : "+coachExercises[0].title+".");
}
const COACH_AI_POLICY_VERSION = "human-coach-ai-v1";
let coachConversation = [];
let coachChatBusy = false;

function coachRenderConsent(){
  const panel=$("#coach-ai-consent");
  panel.innerHTML='<h3>Autoriser le traitement IA du Human Coach ?</h3>'+
    '<p>Si tu acceptes, le texte de ton message et jusqu’à dix messages précédents de cette conversation seront transmis à Groq pour générer une réponse. Le journal, les habitudes, les données d’activité et les ressentis enregistrés dans l’application ne sont pas joints automatiquement.</p>'+
    '<p>Groq indique que les requêtes peuvent être conservées jusqu’à trente jours sauf activation d’une option Zero Data Retention. L’activation de cette option pour PARISFIT n’est pas vérifiée à ce stade. N’envoie pas de données médicales, de coordonnées, de mots de passe ni d’informations confidentielles.</p>'+
    '<p>Le coach ne pose pas de diagnostic et ne remplace pas un professionnel. Tu peux refuser : les autres fonctions de PARISFIT restent accessibles. Tu peux modifier ton choix avec le bouton « Gérer mon consentement IA ».</p>'+
    '<div class="coach-ai-consent-actions"><button type="button" data-ai-consent="grant">J’accepte l’envoi à Groq</button><button type="button" data-ai-consent="deny">Refuser</button></div>';
  panel.hidden=false;
}

async function coachEnsureAiConsent(){
  if(!parisfitAuthReady)await initParisfitAuth();
  if(!parisfitAuthReady||!parisfitAuthUser||!parisfitSupabaseClient){
    toast("Connecte-toi à ton compte pour utiliser le Human Coach IA.");
    settings();
    return false;
  }
  let data,error;
  try{
    ({data,error}=await parisfitSupabaseClient.from("consent_records")
      .select("granted,policy_version,decision_seq")
      .eq("user_id",parisfitAuthUser.id)
      .eq("purpose","ai_processing")
      .order("decision_seq",{ascending:false})
      .limit(1)
      .maybeSingle());
  }catch{error=true;}
  if(error){
    coachChatAdd("Je ne peux pas vérifier ton consentement pour le moment. Aucun message n’a été envoyé au fournisseur IA.",false);
    return false;
  }
  if(data?.granted===true&&data.policy_version===COACH_AI_POLICY_VERSION){
    $("#coach-ai-consent").hidden=true;
    return true;
  }
  coachRenderConsent();
  return false;
}

async function coachSaveAiConsent(granted){
  const panel=$("#coach-ai-consent");
  if(!parisfitSupabaseClient||!parisfitAuthUser){toast("Connecte-toi avant de choisir.");return;}
  panel.setAttribute("aria-busy","true");
  let error;
  try{
    ({error}=await parisfitSupabaseClient.from("consent_records").insert({
      user_id:parisfitAuthUser.id,
      purpose:"ai_processing",
      granted,
      policy_version:COACH_AI_POLICY_VERSION
    }));
  }catch{error=true;}
  panel.removeAttribute("aria-busy");
  if(error){
    coachChatAdd("Ton choix n’a pas pu être enregistré. Aucun message n’a été transmis au fournisseur IA.",false);
    return;
  }
  panel.hidden=true;
  if(!granted){
    toast("Tu as refusé le traitement IA. PARISFIT reste accessible.");
    return;
  }
  toast("Consentement IA enregistré.");
  if($("#coach-chat-input").value.trim())await coachChatSend();
}

function coachContextHistory(){
  let history=coachConversation.slice(-10).map(item=>({
    role:item.role,
    content:item.content.slice(-1200)
  }));
  while(history.reduce((sum,item)=>sum+item.content.length,0)>6000)history.shift();
  if(history.length&&history[0].role!=="user")history.shift();
  if(history.length&&history[history.length-1].role!=="assistant")history.pop();
  return history;
}

async function coachChatSend(){
  if(coachChatBusy)return;
  const input=$("#coach-chat-input"),send=$("#coach-chat-send"),q=input.value.trim();
  if(!q)return;
  if(q.length>2000){toast("Ton message est trop long (2 000 caractères maximum).");return;}
  if(!await coachEnsureAiConsent())return;

  const history=coachContextHistory();
  coachChatBusy=true;send.disabled=true;input.disabled=true;
  coachChatAdd(q,true);input.value="";
  coachConversation.push({role:"user",content:q});
  try{
    const {data,error}=await parisfitSupabaseClient.functions.invoke("human-coach",{
      body:{message:q,history}
    });
    if(error||typeof data?.reply!=="string"||!data.reply.trim()){
      coachConversation.pop();
      const status=error?.context?.status||error?.status||0;
      const message=status===503
        ?"Le Human Coach IA n’est pas encore configuré ou est temporairement indisponible. Aucune réponse prédéfinie ne sera présentée comme une réponse IA."
        :status===403
          ?"Le traitement IA n’est pas autorisé. Vérifie ton consentement avant de réessayer."
          :"Je n’ai pas pu joindre le Human Coach IA. Réessaie plus tard ; ton message n’a pas été enregistré dans PARISFIT.";
      coachChatAdd(message,false);
      return;
    }
    coachConversation.push({role:"assistant",content:data.reply});
    coachChatAdd(data.reply,false);
  }catch{
    coachConversation.pop();
    coachChatAdd("Connexion au Human Coach IA impossible. Réessaie lorsque le service sera disponible.",false);
  }finally{
    coachChatBusy=false;send.disabled=false;input.disabled=false;input.focus();
  }
}

function coachChatAdd(text,me){
  const box=$("#coach-chat-box"),div=document.createElement("div");
  div.className="coach-message"+(me?" coach-message-me":" coach-message-coach");
  if(me){
    div.style.flexDirection="row-reverse";
    div.innerHTML='<div class="coach-message-bubble" style="background:#10b981;color:#000;border-bottom-right-radius:2px">'+escape(text)+'</div><div class="coach-message-avatar" style="background:#cbd5e1;color:#061b14">'+(data.name?escape(data.name[0].toUpperCase()):"A")+'</div>';
  }else{
    div.innerHTML='<div class="coach-message-avatar">✦</div><div class="coach-message-bubble">'+escape(text)+'</div>';
  }
  box.appendChild(div);box.scrollTop=box.scrollHeight;
}

function coachQuick(q){
  const map={fullbody:"Je veux une séance Full Body de 20 minutes adaptée à mon niveau.",cardio:"Propose-moi une activité cardio douce pour débuter.",dos:"Quels repères généraux pour préserver mon dos pendant l’activité ?",etirement:"Propose-moi une routine de mobilité douce."};
  $("#coach-chat-input").value=map[q]||"";
  coachChatSend();
}
coachInit();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js?v=20261203-38",{updateViaCache:"none"}).catch(()=>{}));
// Reuse existing journeys; no duplicate pages or persisted illustrative measurements.
$("#water-quick").onclick=()=>$("#water-add").click();
$("#workout").onclick=()=>view("coach");
function reading(){dialog('<p class="eyebrow">MOMENT INTELLIGENT · LECTURE</p><h2>5 principes de discipline</h2><ol>'+PARISFIT_DEMO.reading.map(t=>'<li>'+escape(t)+'</li>').join('')+'</ol><p>Un petit pas suffit pour commencer.</p>');}
$("#read-discipline").onclick=reading;$("#moment").onclick=reading;
$("#balance").onclick=()=>$("#rest").click();
$("#challenges").onclick=()=>{dialog('<p class="eyebrow">DÉFI 30 JOURS · PROPOSITION</p><h2>Moins de scroll, plus de présence.</h2><p>Chaque jour, remplace dix minutes d’écran par une activité qui te fait du bien. Ajoute cette intention à tes habitudes pour la suivre localement.</p><button type="button" class="primary" id="challenge-add">Créer mon habitude</button>');$("#challenge-add").onclick=()=>{habitDialog();$("#habit-title").value=PARISFIT_DEMO.challenge;};};
$(".mobile-brand").onclick=e=>{e.preventDefault();view("today");};
