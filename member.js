import { supabase } from "./supabase.js";

const page=document.body.dataset.page;
const $=s=>document.querySelector(s);
const escapeHTML=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const themeNames={"culture-pop":"Culture pop","decouvertes":"Découvertes","informatique":"Informatique","lifestyle":"Lifestyle","manga":"Manga / Anime","mindset":"Mindset","musique":"Musique","science":"Science","sport":"Sport","tabou":"Tabou","technologie":"Technologie"};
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
const storedTheme=localStorage.getItem("omniverse-theme")||localStorage.getItem("upverse-theme")||"dark";
document.documentElement.dataset.theme=storedTheme;
function setTheme(mode){document.documentElement.dataset.theme=mode;localStorage.setItem("omniverse-theme",mode);document.querySelectorAll("[data-theme-choice]").forEach(b=>b.classList.toggle("active",b.dataset.themeChoice===mode));}
const themeButtons=document.querySelectorAll("[data-theme-choice]");
themeButtons.forEach(b=>b.addEventListener("click",()=>setTheme(b.dataset.themeChoice)));
setTheme(storedTheme);

const {data:cats,error:catError}=await supabase.from("categories").select("id,slug,name,description").order("name");
if(catError)console.error(catError);
const {data:rows,error:contentError}=await supabase.from("contents").select("id,slug,reading_minutes,cover_image,categories(name,slug),content_translations!inner(title,summary,body,language_code,status)").eq("content_type","article").eq("status","published").eq("content_translations.status","published").eq("content_translations.language_code","fr").order("published_at",{ascending:false});
if(contentError)console.error(contentError);
const articles=(rows||[]).map(r=>{const t=Array.isArray(r.content_translations)?r.content_translations[0]:r.content_translations;return {...r,title:t?.title||"Sans titre",summary:t?.summary||"",body:Array.isArray(t?.body)?t.body:[],category:r.categories?.name||"Découvertes",categorySlug:r.categories?.slug||"decouvertes",minutes:r.reading_minutes||1};});
function categoryCard(c){
 const count=articles.filter(a=>a.categorySlug===c.slug).length;
 return '<a class="theme-card theme-'+escapeHTML(c.slug)+' '+artClass(c.slug)+'" href="./topic.html?category='+encodeURIComponent(c.slug)+'"><div class="theme-card-art" style="background-image:url(./assets/themes/'+encodeURIComponent(c.slug)+'.svg)"><span class="theme-card-label">'+escapeHTML(c.name)+'</span></div><div class="theme-card-body"><h3>'+escapeHTML(c.name)+'</h3><p>'+escapeHTML(c.description||"Un univers à découvrir.")+'</p><small>'+count+' contenu(s) · Explorer ↗</small></div></a>';
}
if(page==="explore"){
 const target=$("#allCategories");const list=(cats||[]).filter(c=>c.slug!=="snipling-mentality");
 if(target)target.innerHTML=list.map(categoryCard).join("")||'<div class="empty">Aucun univers disponible.</div>';
}
if(page==="home"){
 const count=articles.length;
 $("#homeArticleCount").textContent=count+" contenus disponibles";
 $("#homeThemeCount").textContent=(cats||[]).filter(c=>c.slug!=="snipling-mentality").length+" univers à explorer";
 const latest=articles.slice(0,3);
 $("#homeLatest").innerHTML=latest.map(a=>'<a class="latest-item" href="./topic.html?category='+encodeURIComponent(a.categorySlug)+'"><span class="latest-kicker">'+escapeHTML(a.category)+'</span><strong>'+escapeHTML(a.title)+'</strong><small>'+escapeHTML(a.summary)+'</small></a>').join("")||'<p class="muted">Les premières découvertes arrivent bientôt.</p>';
}
if(page==="vision"){
 const {data:laws,error}=await supabase.from("contents").select("slug,created_at,content_translations!inner(title,summary,body,language_code,status)").eq("content_type","snipling_law").eq("status","published").eq("content_translations.status","published").eq("content_translations.language_code","fr").order("created_at");
 const grid=$("#lawsGrid");
 if(error||!laws?.length)grid.innerHTML='<div class="empty">Les lois ne sont pas disponibles pour le moment.</div>';
 else grid.innerHTML=laws.map((r,i)=>{const t=Array.isArray(r.content_translations)?r.content_translations[0]:r.content_translations;return '<article class="law-card"><small>LOI '+String(i+1).padStart(2,"0")+'</small><h3>'+escapeHTML(t.title)+'</h3><p>'+escapeHTML(t.summary)+'</p>'+((t.body||[]).map(b=>'<p>'+escapeHTML(b.text||"")+'</p>').join(""))+'</article>';}).join("");
}
let current=null;
const modal=$("#articleModal");
function openArticle(id){current=articles.find(a=>String(a.id)===String(id));if(!current)return;$("#articleMeta").textContent=current.category+" · "+current.minutes+" min de lecture";$("#articleTitle").textContent=current.title;const body=$("#articleBody");body.replaceChildren();current.body.forEach(b=>{const p=document.createElement("p");p.textContent=b.text||"";body.appendChild(p);});modal.classList.add("open");document.body.style.overflow="hidden";}
function closeArticle(){if("speechSynthesis"in window)speechSynthesis.cancel();modal.classList.remove("open");document.body.style.overflow="";}
if(modal){document.addEventListener("click",e=>{const b=e.target.closest("[data-article]");if(b)openArticle(b.dataset.article);});$("#closeArticle").onclick=closeArticle;modal.addEventListener("click",e=>{if(e.target===modal)closeArticle();});document.addEventListener("keydown",e=>{if(e.key==="Escape")closeArticle();});$("#audioPlay").onclick=()=>{if(!current||!("speechSynthesis"in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(current.title+". "+current.body.map(b=>b.text||"").join(" "));u.lang="fr-FR";u.rate=Number($("#audioRate").value)||1;const v=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith("fr"));if(v)u.voice=v;speechSynthesis.speak(u);};$("#audioPause").onclick=()=>{if(speechSynthesis.speaking)speechSynthesis.pause();};$("#audioStop").onclick=()=>speechSynthesis.cancel();}
if(page==="topic"){
 const key=new URLSearchParams(location.search).get("category")||"";
 const c=(cats||[]).find(x=>x.slug===key);const banner=$("#themeBanner"),list=$("#topicArticles");
 if(!c){$("#topicTitle").textContent="Univers introuvable";$("#topicDescription").textContent="Retourne dans Explorer pour choisir un thème.";list.innerHTML='<a class="read" href="./explore.html">Retour à Explorer ↗</a>';}
 else{
  document.title=c.name+" — OmniVerse";$("#topicTitle").textContent=c.name;$("#topicDescription").textContent=c.description||"Explore les contenus de cet univers.";banner.classList.add("theme-"+c.slug);banner.style.backgroundImage='linear-gradient(90deg,rgba(8,8,18,.84),rgba(8,8,18,.12)),url("./assets/themes/'+c.slug+'.svg")';
  const found=articles.filter(a=>a.categorySlug===c.slug);
  list.innerHTML=found.map(a=>'<article class="article theme-'+c.slug+' '+artClass(c.slug)+'"><div class="article-art" style="background-image:url(./assets/themes/'+c.slug+'.svg)"></div><div class="article-body"><div class="meta">'+escapeHTML(a.category)+' · '+a.minutes+' min de lecture</div><h3>'+escapeHTML(a.title)+'</h3><p>'+escapeHTML(a.summary)+'</p><button class="read" data-article="'+escapeHTML(a.id)+'">Lire l’article ↗</button></div></article>').join("")||'<div class="empty">Les contenus de cet univers arrivent bientôt.</div>';
 }
}
if(page==="profile"){
 $("#profileDisplayName").value=profile.display_name||"";
 $("#profileUsername").value=profile.username;
 const preview=$("#profilePhotoPreview");
 function setPhoto(url){preview.textContent="";preview.style.backgroundImage=url?'url("'+url+'")':"";preview.classList.toggle("has-image",!!url);}
 setPhoto(profile.avatar_url);
 $("#profilePhoto").addEventListener("change",()=>{const f=$("#profilePhoto").files[0];if(!f)return;if(!["image/jpeg","image/png","image/webp"].includes(f.type)||f.size>2*1024*1024){$("#profileMessage").textContent="Choisis une image JPG, PNG ou WebP de 2 Mo maximum.";return;}setPhoto(URL.createObjectURL(f));});
 $("#profileForm").addEventListener("submit",async e=>{e.preventDefault();const btn=$("#profileSave");btn.disabled=true;$("#profileMessage").textContent="Enregistrement…";try{const updates={display_name:$("#profileDisplayName").value.trim()||profile.username};const file=$("#profilePhoto").files[0];if(file){const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";const path=user.id+"/profile."+ext;const {error:upErr}=await supabase.storage.from("avatars").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});if(upErr)throw upErr;updates.avatar_url=supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;}const {error}=await supabase.from("profiles").update(updates).eq("id",user.id);if(error)throw error;Object.assign(profile,updates);renderNav();setPhoto(profile.avatar_url);$("#profileMessage").textContent="Profil mis à jour."; }catch(err){$("#profileMessage").textContent=err.message||"Erreur pendant l'enregistrement.";}finally{btn.disabled=false;}});
 $("#settingsGear").addEventListener("click",()=>$("#settingsPanel").classList.toggle("open"));
 $("#logoutButton").addEventListener("click",async()=>{const {error}=await supabase.auth.signOut();if(error)$("#profileMessage").textContent=error.message;else window.location.replace("./");});
 $("#deleteRequest").addEventListener("click",async()=>{if(!confirm("Confirmer l'envoi d'une demande de suppression de compte ? Cette action ne supprime pas immédiatement les données."))return;const {error}=await supabase.from("account_deletion_requests").insert({user_id:user.id});$("#deleteMessage").textContent=error?error.message:"Demande enregistrée. L'équipe OmniVerse devra finaliser la suppression.";});
}
