import { supabase } from "./supabase.js";

const page=document.body.dataset.page;
const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const themeNames={"culture-pop":"Culture pop","decouvertes":"Découvertes","informatique":"Informatique","lifestyle":"Lifestyle","manga":"Manga / Anime","mindset":"Mindset","musique":"Musique","science":"Science","sport":"Sport","tabou":"Tabou","technologie":"Technologie","business":"Business"};
const artClass=s=>"art-"+(s||"default");
const {data:sessionData}=await supabase.auth.getSession();
if(!sessionData.session){window.location.replace("./");throw new Error("Authentification requise");}
const user=sessionData.session.user;
const {data:profile,error:profileError}=await supabase.from("profiles").select("username,display_name,avatar_url,preferred_language").eq("id",user.id).single();
if(profileError||!profile?.username){window.location.replace("./");throw new Error("Profil incomplet");}
const displayName=profile.display_name||profile.username;
function initials(v){return (v||"U").trim().slice(0,1).toUpperCase();}
function renderNav(){
 const mini=$("#memberAvatar");if(mini){mini.textContent="";mini.style.backgroundImage=profile.avatar_url?'url("'+profile.avatar_url+'")':"";mini.classList.toggle("has-image",!!profile.avatar_url);}
 const name=$("#memberProfileName");if(name)name.textContent="@"+profile.username;
}
renderNav();
supabase.auth.onAuthStateChange((_event,s)=>{if(!s)window.location.replace("./");});
const storedTheme=localStorage.getItem("ulimverse-theme")||"dark";
document.documentElement.dataset.theme=storedTheme;
function setTheme(mode,persist=false){const resolved=mode==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):mode;document.documentElement.dataset.theme=resolved;document.documentElement.style.colorScheme=resolved;localStorage.setItem("ulimverse-theme",mode);document.querySelectorAll("[data-theme-choice]").forEach(b=>b.classList.toggle("active",b.dataset.themeChoice===mode));if(persist)void supabase.from("member_preferences").upsert({user_id:user.id,theme_mode:mode}).then(({error})=>{if(error)console.warn("UlimVerse appearance:",error.message);});}
function applySitePreferences(p={}){document.documentElement.classList.toggle("glass-disabled",p.liquid_glass_enabled===false);document.documentElement.style.setProperty("--site-font",'"'+(p.font_family||"DM Sans")+'"');document.documentElement.style.setProperty("--site-accent",p.accent_color||"#9b72ff");document.documentElement.style.setProperty("--site-text",p.text_color||"var(--text)");}
function initAppearanceSettings(p={}){const glass=$("#liquidGlassToggle"),font=$("#siteFont"),accent=$("#siteAccent"),textColor=$("#siteTextColor"),status=$("#appearanceStatus");if(!glass)return;glass.checked=p.liquid_glass_enabled!==false;font.value=p.font_family||"DM Sans";accent.value=p.accent_color||"#9b72ff";textColor.value=p.text_color||"#f4f2fb";applySitePreferences(p);const save=async()=>{const values={liquid_glass_enabled:glass.checked,font_family:font.value,accent_color:accent.value,text_color:textColor.value};applySitePreferences(values);status.textContent="Enregistrement…";const {error}=await supabase.from("member_preferences").upsert({user_id:user.id,...values,updated_at:new Date().toISOString()},{onConflict:"user_id"});status.textContent=error?"Apparence appliquée, synchronisation indisponible.":"Apparence enregistrée et synchronisée.";if(error)console.warn("UlimVerse appearance sync:",error.message);};[glass,font,accent,textColor].forEach(el=>el.addEventListener("change",save));$("#appearanceReset")?.addEventListener("click",async()=>{glass.checked=true;font.value="DM Sans";accent.value="#9b72ff";textColor.value="#f4f2fb";await save();});}
const themeButtons=document.querySelectorAll("[data-theme-choice]");
themeButtons.forEach(b=>b.addEventListener("click",()=>setTheme(b.dataset.themeChoice,true)));window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(localStorage.getItem("ulimverse-theme")==="system")setTheme("system");});
setTheme(storedTheme);
const {data:appearancePrefs}=await supabase.from("member_preferences").select("theme_mode,background_blur,liquid_glass_enabled,font_family,accent_color,text_color").eq("user_id",user.id).maybeSingle();
if(appearancePrefs?.theme_mode==="light"||appearancePrefs?.theme_mode==="dark")setTheme(appearancePrefs.theme_mode);
if(appearancePrefs){applySitePreferences(appearancePrefs);}
if(Number.isInteger(appearancePrefs?.background_blur)){const savedBlur=Math.max(0,Math.min(32,appearancePrefs.background_blur));document.documentElement.style.setProperty("--glass-blur",savedBlur+"px");localStorage.setItem("ulimverse-glass-blur",String(savedBlur));}
const localBlur=Number(localStorage.getItem("ulimverse-glass-blur"));if(Number.isFinite(localBlur)&&localBlur>=0&&localBlur<=32)document.documentElement.style.setProperty("--glass-blur",localBlur+"px");

const {data:cats,error:catError}=await supabase.from("categories").select("id,slug,name,description").order("name");
if(catError)console.error(catError);
const {data:rows,error:contentError}=await supabase.from("contents").select("id,slug,reading_minutes,cover_image,categories(name,slug),content_translations!inner(title,summary,body,language_code,status)").eq("content_type","article").eq("status","published").eq("content_translations.status","published").eq("content_translations.language_code","fr").order("published_at",{ascending:false});
if(contentError)console.error(contentError);
const articles=(rows||[]).map(r=>{const t=Array.isArray(r.content_translations)?r.content_translations[0]:r.content_translations;return {...r,title:t?.title||"Sans titre",summary:t?.summary||"",body:Array.isArray(t?.body)?t.body:[],category:r.categories?.name||"Découvertes",categorySlug:r.categories?.slug||"decouvertes",minutes:r.reading_minutes||1};});
const categorySlugForPage=page==="topic"?(new URLSearchParams(location.search).get("category")||null):null;
const activitySessionKey=crypto.randomUUID();
const activityStartedAt=new Date().toISOString();
let activeSeconds=0;
let lastActivityTick=Date.now();
function flushActivity(){
 const now=Date.now();
 if(document.visibilityState==="visible")activeSeconds+=Math.max(0,Math.round((now-lastActivityTick)/1000));
 lastActivityTick=now;
 const session={user_id:user.id,session_key:activitySessionKey,route_path:location.pathname,category_slug:categorySlugForPage,content_slug:null,started_at:activityStartedAt,last_heartbeat_at:new Date(now).toISOString(),seconds_spent:Math.min(14400,activeSeconds)};
 void supabase.from("member_activity_sessions").upsert(session,{onConflict:"user_id,session_key"}).then(({error})=>{if(error)console.warn("UlimVerse activity tracking:",error.message);});
}
const activityTimer=window.setInterval(flushActivity,30000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flushActivity();else lastActivityTick=Date.now();});
window.addEventListener("pagehide",()=>{flushActivity();window.clearInterval(activityTimer);});
function recordContentEvent(contentId,categorySlug,eventType){
 if(!contentId||!["impression","open","save","dismiss","share","complete"].includes(eventType))return;
 void supabase.from("member_content_events").insert({user_id:user.id,content_id:contentId,category_slug:categorySlug,event_type:eventType}).then(({error})=>{if(error)console.warn("UlimVerse event tracking:",error.message);});
}

function categoryCard(c){
 const count=articles.filter(a=>a.categorySlug===c.slug).length;
 const photoSets={
  business:[["Steve Jobs","Stevejobs.jpg"],["Jeff Bezos","Jeff_Bezos_(153327607).jpg"],["Elon Musk","Elon_Musk_(33377877458).jpg"],["Jack Ma","Jack_Ma_(292160777).jpg"]],
  sport:[["Cristiano Ronaldo","Cristiano_Ronaldo_entrenando.jpg"],["Lionel Messi","Lionel_messi.jpg"],["Lamine Yamal","Lamine_Yamal_in_2025_(cropped).jpg"]],
  mindset:[["Michael Jordan","MichaelJordan.jpg"],["Kobe Bryant","Kobe_Bryant1.jpg"],["David Goggins","DavidGogginsMay08.jpg"]],
  science:[["Albert Einstein","Albert_Einstein_1921.jpg"]],
  musique:[["Tiakola","TiakolaConcert.jpg"],["Kalash Criminel","Kalash_Criminel_en_2023.png"],["Gazo","Gazo 2023.jpg"],["Ninho","Ninho.jpn.jpg"],["Himra","Himra au FEMUA17 5.jpg"]],
  "culture-pop":[["Drake","Drake.png"],["Tupac","2Pac_in_1988_color.jpg"],["XXXTentacion","XXXTentacion.jpg"]],manga:[["Naruto","Naruto_Uzumaki.jpg"],["Black Clover","Black_Clover.jpg"]],tabou:[["Éducation sexuelle","Human_reproductive_system_en.svg"]],decouvertes:[["Pyramides d’Égypte","Pyramids_of_Giza.jpg"],["Colisée de Rome","Colosseumul.jpg"]]
 };
 const photos=photoSets[c.slug]||[];
 const photoStrip=photos.length?'<div class="visual-people">'+photos.map(([name,file])=>'<a href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)+'" target="_blank" rel="noopener noreferrer" title="Photo de '+escapeHTML(name)+' — Wikimedia Commons"><img loading="lazy" alt="'+escapeHTML(name)+'" src="https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file)+'" onerror="this.hidden=true"><span>'+escapeHTML(name)+'</span></a>').join("")+'</div>':"";
 const familiarNames={manga:"Naruto · Dragon Ball · Black Clover · One Piece",business:"Steve Jobs · Jeff Bezos · Elon Musk · Jack Ma",sport:"Cristiano Ronaldo · Lionel Messi · Lamine Yamal",mindset:"Michael Jordan · Kobe Bryant · David Goggins",musique:"Tiakola · Kalash Criminel · Gazo · Ninho · Himra",science:"Albert Einstein · laboratoire","culture-pop":"Drake · Tupac · XXXTentacion",decouvertes:"Pyramides · Colisée · monuments",manga:"Naruto · Black Clover · One Piece · Dragon Ball",tabou:"Corps · santé · relations · prévention",technologie:"Satellites · géants de la tech",informatique:"Ordinateurs · systèmes · code",lifestyle:"Stars · routines · inspiration"};
 const names=c.slug==="business"?"":(familiarNames[c.slug]||"");
 return '<a class="theme-card theme-'+escapeHTML(c.slug)+' '+artClass(c.slug)+'" href="./topic.html?category='+encodeURIComponent(c.slug)+'"><div class="theme-card-art" style="background-image:url(./assets/themes/'+encodeURIComponent(c.slug)+'.svg)"><span class="theme-card-label">'+escapeHTML(c.name)+'</span>'+photoStrip+(names?'<small class="visual-names">'+escapeHTML(names)+'</small>':"")+'</div><div class="theme-card-body"><h3>'+escapeHTML(c.name)+'</h3><p>'+escapeHTML(c.description||"Un univers à découvrir.")+'</p><small>'+count+' contenu(s) · Explorer ↗</small></div></a>';
}
if(page==="explore"){
 const target=$("#allCategories");const list=(cats||[]).filter(c=>c.slug!=="snipling-mentality");
 if(target)target.innerHTML=list.map(categoryCard).join("")||'<div class="empty">Aucun univers disponible.</div>';
}
if(page==="home"){
 
 const [prefs,activity,events,favorites,dismissed]=await Promise.all([
  supabase.from("member_preferences").select("interest_slugs").eq("user_id",user.id).maybeSingle(),
  supabase.from("member_activity_sessions").select("category_slug,seconds_spent").eq("user_id",user.id),
  supabase.from("member_content_events").select("content_id,category_slug,event_type").eq("user_id",user.id),
  supabase.from("favorites").select("content_id,contents(categories(slug))").eq("user_id",user.id),
  supabase.from("member_content_events").select("content_id").eq("user_id",user.id).eq("event_type","dismiss")
 ]);
 const interests=prefs.data?.interest_slugs||[];
 const timeByCategory=new Map();(activity.data||[]).forEach(x=>{if(x.category_slug)timeByCategory.set(x.category_slug,(timeByCategory.get(x.category_slug)||0)+x.seconds_spent);});
 const weightByCategory=new Map();(events.data||[]).forEach(x=>{if(!x.category_slug)return;const w=x.event_type==="open"?35:x.event_type==="save"?90:x.event_type==="share"?70:x.event_type==="complete"?80:0;weightByCategory.set(x.category_slug,(weightByCategory.get(x.category_slug)||0)+w);});
 const favoriteCategories=new Set((favorites.data||[]).map(x=>{const c=Array.isArray(x.contents)?x.contents[0]:x.contents;const cat=Array.isArray(c?.categories)?c.categories[0]:c?.categories;return cat?.slug;}).filter(Boolean));
 const dismissedIds=new Set((dismissed.data||[]).map(x=>x.content_id));
 const personalized=articles.filter(a=>!dismissedIds.has(a.id)).map(a=>({...a,score:(interests.includes(a.categorySlug)?1000:0)+Math.min(300,Math.round((timeByCategory.get(a.categorySlug)||0)/60))+Math.min(350,weightByCategory.get(a.categorySlug)||0)+(favoriteCategories.has(a.categorySlug)?220:0)+(a.published_at?new Date(a.published_at).getTime()/1e12:0)})).sort((a,b)=>b.score-a.score).slice(0,6);
 const target=$("#personalizedFeed")||$("#homeLatest");
 target.innerHTML=personalized.map(a=>'<article class="latest-item feed-glass"><span class="latest-kicker">'+escapeHTML(a.category)+'</span><strong>'+escapeHTML(a.title)+'</strong><small>'+escapeHTML(a.summary)+'</small><div class="feed-actions"><a class="read" href="./topic.html?category='+encodeURIComponent(a.categorySlug)+'">Lire ↗</a><button data-save-article="'+escapeHTML(a.id)+'" data-category="'+escapeHTML(a.categorySlug)+'">Enregistrer</button><button data-dismiss-article="'+escapeHTML(a.id)+'" data-category="'+escapeHTML(a.categorySlug)+'">Masquer</button></div></article>').join("")||'<p class="muted">Les premières découvertes arrivent bientôt.</p>';
 target.addEventListener("click",async e=>{const save=e.target.closest("[data-save-article]");const hide=e.target.closest("[data-dismiss-article]");if(save){save.disabled=true;const id=save.dataset.saveArticle,slug=save.dataset.category;const {error}=await supabase.from("favorites").upsert({user_id:user.id,content_id:id},{onConflict:"user_id,content_id",ignoreDuplicates:true});if(!error){recordContentEvent(id,slug,"save");save.textContent="Enregistré ✓";}else{save.disabled=false;save.textContent="Erreur";}}if(hide){const id=hide.dataset.dismissArticle,slug=hide.dataset.category;recordContentEvent(id,slug,"dismiss");hide.closest(".latest-item").remove();}});
}
if(page==="dashboard"){
 const status=$("#dashboardStatus"),blur=$("#glassBlur"),blurLabel=$("#glassBlurValue"),classic=$("#dashboardClassic"),ninja=$("#dashboardNinja"),curve=$("#dashboardCurve"),diagram=$("#dashboardDiagram"),modeButtons=document.querySelectorAll("[data-dashboard-mode]");
 const [pref,activity,quiz,challenge,lesson,posts]=await Promise.all([
  supabase.from("member_preferences").select("dashboard_view,background_blur,interest_slugs").eq("user_id",user.id).maybeSingle(),
  supabase.from("member_activity_sessions").select("category_slug,seconds_spent,started_at").eq("user_id",user.id),
  supabase.from("quiz_attempts").select("id").eq("user_id",user.id),
  supabase.from("user_challenges").select("challenge_id,status").eq("user_id",user.id).eq("status","completed"),
  supabase.from("lesson_progress").select("lesson_id").eq("user_id",user.id).not("completed_at","is",null),
  supabase.from("community_posts").select("id").eq("author_id",user.id).eq("status","published")
 ]);
 const interests=pref.data?.interest_slugs||[];
 const sessions=activity.data||[];
 const secondsByCategory=new Map();const activeDays=new Set();
 sessions.forEach(x=>{if(x.category_slug)secondsByCategory.set(x.category_slug,(secondsByCategory.get(x.category_slug)||0)+x.seconds_spent);if(x.started_at)activeDays.add(new Date(x.started_at).toISOString().slice(0,10));});
 const totalSeconds=sessions.reduce((s,x)=>s+x.seconds_spent,0);
 const categoryStats=[...(secondsByCategory.entries())].map(([slug,seconds])=>({slug,name:cats.find(c=>c.slug===slug)?.name||slug,seconds})).sort((a,b)=>b.seconds-a.seconds);
 const mode=["classic","ninja","curve","diagram"].includes(pref.data?.dashboard_view)?pref.data.dashboard_view:"classic";
 const blurValue=Math.max(0,Math.min(32,Number(pref.data?.background_blur??18)));
 document.documentElement.style.setProperty("--glass-blur",blurValue+"px");localStorage.setItem("ulimverse-glass-blur",String(blurValue));blur.value=blurValue;blurLabel.textContent=blurValue+" px";
 $("#dashTotalTime").textContent=Math.floor(totalSeconds/3600)+" h "+Math.floor((totalSeconds%3600)/60)+" min";
 $("#dashActiveDays").textContent=activeDays.size;$("#dashQuizCount").textContent=quiz.data?.length||0;$("#dashChallengeCount").textContent=challenge.data?.length||0;$("#dashLessonCount").textContent=lesson.data?.length||0;$("#dashPostCount").textContent=posts.data?.length||0;
 const maxSeconds=Math.max(1,...categoryStats.map(x=>x.seconds));
 $("#categoryTime").innerHTML=categoryStats.map(x=>'<div class="time-bar-row"><div><strong>'+escapeHTML(x.name)+'</strong><span>'+Math.round(x.seconds/60)+' min</span></div><div class="time-track"><i style="width:'+Math.round(x.seconds/maxSeconds*100)+'%"></i></div></div>').join("")||'<p class="muted">Ton temps par univers apparaîtra après tes premières visites.</p>';
 const visibleCats=(cats||[]).filter(c=>c.slug!=="snipling-mentality");
 $("#interestChoices").innerHTML=visibleCats.map(c=>'<label class="interest-choice"><input type="checkbox" value="'+escapeHTML(c.slug)+'" '+(interests.includes(c.slug)?"checked":"")+'><span>'+escapeHTML(c.name)+'</span></label>').join("");
 const weights=[Math.min(100,visibleCats.filter(c=>secondsByCategory.has(c.slug)).length*18),Math.min(100,(quiz.data?.length||0)*12),Math.min(100,activeDays.size*4),Math.min(100,(challenge.data?.length||0)*20),Math.min(100,(lesson.data?.length||0)*10),Math.min(100,(posts.data?.length||0)*20)];
 const labels=["Exploration","Connaissances","Discipline","Persévérance","Apprentissage","Communauté"];
 const angle=i=>Math.PI*2*i/6-Math.PI/2;const point=(i,v)=>(150+Math.cos(angle(i))*105*v/100)+","+(150+Math.sin(angle(i))*105*v/100);
 const grid=[20,40,60,80,100].map(v=>'<polygon points="'+weights.map((_,i)=>point(i,v)).join(" ")+'" class="radar-grid"></polygon>').join("");
 const axes=weights.map((_,i)=>'<line x1="150" y1="150" x2="'+(150+Math.cos(angle(i))*105)+'" y2="'+(150+Math.sin(angle(i))*105)+'" class="radar-axis"></line>').join("");
 const polygon='<polygon points="'+weights.map((v,i)=>point(i,v)).join(" ")+'" class="radar-value"></polygon>';
 const names=labels.map((x,i)=>'<text x="'+(150+Math.cos(angle(i))*132)+'" y="'+(150+Math.sin(angle(i))*132)+'" text-anchor="middle" dominant-baseline="middle" class="radar-label">'+x+'</text>').join("");
 $("#ninjaRadar").innerHTML='<svg viewBox="0 0 300 300" role="img" aria-label="Profil Ninja, indicateurs d’activité">'+grid+axes+polygon+names+'</svg>';
 $("#ninjaMetrics").innerHTML=labels.map((x,i)=>'<div class="ninja-metric"><span>'+x+'</span><strong>'+weights[i]+'/100</strong><small>Indicateur basé sur l’activité</small></div>').join("");
 const daily=new Map();sessions.forEach(x=>{if(!x.started_at)return;const day=new Date(x.started_at).toISOString().slice(0,10);daily.set(day,(daily.get(day)||0)+Number(x.seconds_spent||0));});
 const days=[...daily.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(-14);
 const curveHost=$("#activityCurve");
 if(curveHost){const vals=days.map(x=>x[1]/60),max=Math.max(1,...vals),pts=vals.map((v,i)=>[32+i*(616/Math.max(1,vals.length-1)),208-(v/max)*160]);const poly=pts.map(p=>p.join(",")).join(" ");const grid=[48,88,128,168,208].map(y=>'<line x1="32" y1="'+y+'" x2="648" y2="'+y+'" class="curve-grid"/>').join("");const dots=pts.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" class="curve-dot"/>').join("");const labels=days.map((x,i)=>i%Math.max(1,Math.ceil(days.length/5))===0?'<text x="'+pts[i][0]+'" y="238" text-anchor="middle" class="curve-label">'+x[0].slice(5)+'</text>':"").join("");curveHost.innerHTML=days.length?'<svg viewBox="0 0 680 255" role="img" aria-label="Courbe de minutes d’activité par jour">'+grid+'<polyline points="'+poly+'" class="curve-line"/>'+dots+labels+'</svg>':'<p class="muted">La courbe apparaîtra après plusieurs jours d’activité enregistrée.</p>';}
 const donutHost=$("#activityDonut"),palette=["#9b72ff","#ed77d7","#ffad70","#29c7c0","#4ca8dc","#b9ed45","#f06b8f","#7b8dff"];
 if(donutHost){const total=categoryStats.reduce((s,x)=>s+x.seconds,0);let offset=0;const segments=categoryStats.slice(0,8).map((x,i)=>{const share=total?x.seconds/total:0,dash=share*314,html='<circle cx="120" cy="120" r="50" fill="none" stroke="'+palette[i%palette.length]+'" stroke-width="24" stroke-dasharray="'+dash+' '+(314-dash)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 120 120)" class="donut-segment"/>';offset+=dash;return html;}).join("");donutHost.innerHTML=total?'<svg viewBox="0 0 240 240" role="img" aria-label="Diagramme circulaire du temps par univers">'+segments+'<text x="120" y="116" text-anchor="middle" class="donut-center">'+Math.round(total/60)+' min</text><text x="120" y="137" text-anchor="middle" class="donut-sub">au total</text></svg>':'<p class="muted">Le diagramme apparaîtra après tes premières visites.</p>';}
 $("#diagramLegend").innerHTML=categoryStats.slice(0,8).map((x,i)=>'<div class="ninja-metric"><span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:'+palette[i%palette.length]+';margin-right:8px"></i>'+escapeHTML(x.name)+'</span><strong>'+Math.round(x.seconds/60)+' min</strong></div>').join("");
 const setMode=(m,persist=true)=>{classic.hidden=m!=="classic";ninja.hidden=m!=="ninja";curve.hidden=m!=="curve";diagram.hidden=m!=="diagram";modeButtons.forEach(b=>b.classList.toggle("active",b.dataset.dashboardMode===m));if(persist)void savePreferences({dashboard_view:m});};
 modeButtons.forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.dashboardMode,true)));setMode(mode,false);
 async function savePreferences(values){status.textContent="Enregistrement…";const {error}=await supabase.from("member_preferences").upsert({user_id:user.id,...values});status.textContent=error?"Échec de sauvegarde":"Préférences enregistrées";if(error)console.warn(error);}
 blur.addEventListener("input",()=>{const n=Number(blur.value);document.documentElement.style.setProperty("--glass-blur",n+"px");localStorage.setItem("ulimverse-glass-blur",String(n));blurLabel.textContent=n+" px";clearTimeout(window.__uvBlurTimer);window.__uvBlurTimer=setTimeout(()=>savePreferences({background_blur:n}),300);});
 $("#interestChoices").addEventListener("change",e=>{const box=e.target.closest("input[type=checkbox]");if(!box)return;const next=[...$("#interestChoices").querySelectorAll("input:checked")].map(x=>x.value);void savePreferences({interest_slugs:next});});
}

if(page==="vision"){
 const {data:laws,error}=await supabase.from("contents").select("id,slug,created_at,content_translations!inner(title,summary,body,language_code,status)").eq("content_type","snipling_law").eq("status","published").eq("content_translations.status","published").eq("content_translations.language_code","fr").order("created_at");
 const grid=$("#lawsGrid");
 if(error||!laws?.length)grid.innerHTML='<div class="empty">Les lois ne sont pas disponibles pour le moment.</div>';
 else{
  grid.innerHTML=laws.map((r,i)=>{const t=Array.isArray(r.content_translations)?r.content_translations[0]:r.content_translations;return '<article class="law-card"><button class="law-trigger" type="button" data-law="'+escapeHTML(r.slug)+'"><small>LOI '+String(i+1).padStart(2,"0")+'</small><h3>'+escapeHTML(t.title)+'</h3><p>'+escapeHTML(t.summary)+'</p><span class="law-cta">Découvrir les 5 applications pratiques ↗</span></button></article>';}).join("");
  grid.addEventListener("click",e=>{
   const trigger=e.target.closest("[data-law]");if(!trigger)return;
   const law=laws.find(x=>x.slug===trigger.dataset.law);if(!law)return;
   const t=Array.isArray(law.content_translations)?law.content_translations[0]:law.content_translations;
   const modal=$("#articleModal"),body=$("#articleBody");let blocks=t.body||[];if(typeof blocks==="string"){try{blocks=JSON.parse(blocks);}catch{blocks=[];}}if(!Array.isArray(blocks))blocks=[];const examples=blocks.find(x=>x.type==="practical_examples");
   $("#articleMeta").textContent="SNIPLING MENTALITY · "+trigger.querySelector("small").textContent;
   $("#articleTitle").textContent=t.title;
   body.replaceChildren();
   blocks.filter(x=>x.type==="paragraph").forEach(x=>{const p=document.createElement("p");p.textContent=x.text||"";body.appendChild(p);});
   if(Array.isArray(examples?.examples)&&examples.examples.length===5){
    const heading=document.createElement("h3");heading.className="law-examples-heading";heading.textContent=examples.heading||"5 exemples d’application pratique";body.appendChild(heading);
    const list=document.createElement("ol");list.className="law-examples-list";
    examples.examples.forEach(item=>{const li=document.createElement("li"),strong=document.createElement("strong"),p=document.createElement("p");strong.textContent=item[0]||"Application";p.textContent=item[1]||"";li.append(strong,p);list.appendChild(li);});
    body.appendChild(list);
   }else{const p=document.createElement("p");p.className="law-examples-error";p.textContent="Les 5 exemples ne sont pas disponibles dans cette fiche. Signale ce contenu à l’équipe UlimVerse.";body.appendChild(p);}
   modal.classList.add("open");document.body.style.overflow="hidden";
  });
 }
}
let current=null;
const modal=$("#articleModal");
function openArticle(id){current=articles.find(a=>String(a.id)===String(id));if(!current)return;recordContentEvent(current.id,current.categorySlug,"open");$("#articleMeta").textContent=current.category+" · "+current.minutes+" min de lecture";$("#articleTitle").textContent=current.title;const body=$("#articleBody");body.replaceChildren();current.body.forEach(b=>{const p=document.createElement("p");p.textContent=b.text||"";body.appendChild(p);});modal.classList.add("open");document.body.style.overflow="hidden";}
function closeArticle(){if("speechSynthesis"in window)speechSynthesis.cancel();modal.classList.remove("open");document.body.style.overflow="";}
if(modal){document.addEventListener("click",e=>{const b=e.target.closest("[data-article]");if(b)openArticle(b.dataset.article);});$("#closeArticle").onclick=closeArticle;modal.addEventListener("click",e=>{if(e.target===modal)closeArticle();});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeArticle();});$("#audioPlay").onclick=()=>{if(!current||!("speechSynthesis"in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(current.title+". "+current.body.map(b=>b.text||"").join(" "));u.lang="fr-FR";u.rate=Number($("#audioRate").value)||1;const v=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith("fr"));if(v)u.voice=v;speechSynthesis.speak(u);};$("#audioPause").onclick=()=>{if(speechSynthesis.speaking)speechSynthesis.pause();};$("#audioStop").onclick=()=>speechSynthesis.cancel();}
if(page==="topic"){
 const key=new URLSearchParams(location.search).get("category")||"";
 const c=(cats||[]).find(x=>x.slug===key);const banner=$("#themeBanner"),list=$("#topicArticles");
 if(!c){$("#topicTitle").textContent="Univers introuvable";$("#topicDescription").textContent="Retourne dans Explorer pour choisir un thème.";list.innerHTML='<a class="read" href="./explore.html">Retour à Explorer ↗</a>';}
 else{
  document.title=c.name+" — UlimVerse";$("#topicTitle").textContent=c.name;$("#topicDescription").textContent=c.description||"Explore les contenus de cet univers.";banner.classList.add("theme-"+c.slug);banner.style.backgroundImage='linear-gradient(90deg,rgba(8,8,18,.84),rgba(8,8,18,.12)),url("./assets/themes/'+c.slug+'.svg")';
  const found=articles.filter(a=>a.categorySlug===c.slug);
  list.innerHTML=found.map(a=>'<article class="article theme-'+c.slug+' '+artClass(c.slug)+'"><div class="article-art" style="background-image:url(./assets/themes/'+c.slug+'.svg)"></div><div class="article-body"><div class="meta">'+escapeHTML(a.category)+' · '+a.minutes+' min de lecture</div><h3>'+escapeHTML(a.title)+'</h3><p>'+escapeHTML(a.summary)+'</p><button class="read" data-article="'+escapeHTML(a.id)+'">Lire l’article ↗</button></div></article>').join("")||'<div class="empty">Les contenus de cet univers arrivent bientôt.</div>';
 }
}
if(page==="profile"){
 initAppearanceSettings(appearancePrefs||{});
 $("#profileDisplayName").value=profile.display_name||"";
 $("#profileUsername").value=profile.username;
 const preview=$("#profilePhotoPreview");
 function setPhoto(url){preview.textContent="";preview.style.backgroundImage=url?'url("'+url+'")':"";preview.classList.toggle("has-image",!!url);}
 setPhoto(profile.avatar_url);
 let photoPreviewUrl=null;const photoInput=$("#profilePhoto"),picker=$("#profilePhotoPicker"),choose=$("#photoSelectButton"),remove=$("#photoRemoveButton");const openPicker=()=>photoInput.click();picker?.addEventListener("click",openPicker);choose?.addEventListener("click",openPicker);remove?.addEventListener("click",()=>{photoInput.value="";photoPreviewUrl=null;photoInput.dataset.remove="true";setPhoto("");$("#profileMessage").textContent="Photo retirée de la prévisualisation. Enregistre pour appliquer.";});photoInput.addEventListener("change",()=>{const f=photoInput.files[0];if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>2*1024*1024){photoInput.value="";$("#profileMessage").textContent="Choisis une image JPG, PNG ou WebP de 2 Mo maximum.";return;}if(photoPreviewUrl)URL.revokeObjectURL(photoPreviewUrl);photoPreviewUrl=URL.createObjectURL(f);setPhoto(photoPreviewUrl);$("#profileMessage").textContent="Aperçu prêt. Enregistre pour publier ta nouvelle photo.";});
 $("#profileForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("#profileSave");btn.disabled=true;$("#profileMessage").textContent="Enregistrement…";try{const updates={display_name:$("#profileDisplayName").value.trim()||profile.username};const file=photoInput.files[0];if(file){const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";const path=user.id+"/profile."+ext;const {error:upErr}=await supabase.storage.from("avatars").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});if(upErr)throw upErr;updates.avatar_url=supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;}else if(photoInput.dataset.remove==="true"){updates.avatar_url=null;}const {error}=await supabase.from("profiles").update(updates).eq("id",user.id);if(error)throw error;Object.assign(profile,updates);renderNav();setPhoto(profile.avatar_url);$("#profileMessage").textContent="Profil mis à jour.";photoInput.dataset.remove="";photoInput.value="";photoPreviewUrl=null; }catch(err){$("#profileMessage").textContent=err.message||"Erreur pendant l'enregistrement.";}finally{btn.disabled=false;}});
 $("#settingsGear").addEventListener("click",()=>$("#settingsPanel").classList.toggle("open"));
 $("#logoutButton").addEventListener("click",async()=>{const {error}=await supabase.auth.signOut();if(error)$("#profileMessage").textContent=error.message;else window.location.replace("./");});
 $("#deleteRequest").addEventListener("click",async()=>{if(!confirm("Confirmer l'envoi d'une demande de suppression de compte ? Cette action ne supprime pas immédiatement les données."))return;const {error}=await supabase.from("account_deletion_requests").insert({user_id:user.id});$("#deleteMessage").textContent=error?error.message:"Demande enregistrée. L'équipe UlimVerse devra finaliser la suppression.";});
}
