"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Profile={username:string;display_name:string|null;avatar_url:string|null;preferred_language:string};
export default function ProfileEditor({profile,email}:{profile:Profile;email:string}){
 const [name,setName]=useState(profile.display_name||"");
 const [avatar,setAvatar]=useState(profile.avatar_url||"");
 const [file,setFile]=useState<File|null>(null);
 const [photoOptions,setPhotoOptions]=useState(false);
 const [editing,setEditing]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");
 const [error,setError]=useState("");
 const [theme,setTheme]=useState<"dark"|"light">("dark");
 const cameraRef=useRef<HTMLInputElement>(null);
 const galleryRef=useRef<HTMLInputElement>(null);
 const supabase=createClient();
 const router=useRouter();

 useEffect(()=>{
  const storedTheme=localStorage.getItem("ulimverse-theme")||localStorage.getItem("ulimverse-theme");
  const saved=storedTheme==="light"?"light":"dark";
  localStorage.setItem("ulimverse-theme",saved);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Synchronize React state with the saved browser theme on mount.
  setTheme(saved);document.documentElement.dataset.theme=saved;
 },[]);

 function chooseFile(next:File|undefined){
  if(!next)return;
  if(!["image/jpeg","image/png","image/webp"].includes(next.type)){setError("Format accepté : JPG, PNG ou WebP.");return;}
  if(next.size>2*1024*1024){setError("La photo doit faire 2 Mo maximum.");return;}
  setFile(next);setAvatar(URL.createObjectURL(next));setError("");setMessage("Nouvelle photo prête à être enregistrée.");setPhotoOptions(false);
 }

 function changeTheme(next:"dark"|"light"){
  setTheme(next);document.documentElement.dataset.theme=next;localStorage.setItem("ulimverse-theme",next);
  void fetch("/api/member/preferences",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({theme_mode:next})}).catch(()=>{});
 }

 async function save(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");setMessage("Enregistrement…");
  try{
   const {data:{user}}=await supabase.auth.getUser();
   if(!user)throw new Error("Session expirée.");
   const updates:Record<string,string>={display_name:name.trim()||profile.username};
   let savedAvatar=avatar;
   if(file){
    const ext=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
    const path=user.id+"/avatar."+ext;
    const {error:uploadError}=await supabase.storage.from("avatars").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
    if(uploadError)throw uploadError;
    savedAvatar=supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    updates.avatar_url=savedAvatar;
   }
   const {error:saveError}=await supabase.from("profiles").update(updates).eq("id",user.id);
   if(saveError)throw saveError;
   setAvatar(savedAvatar);setFile(null);setEditing(false);setMessage("Profil mis à jour.");router.refresh();
  }catch(e){setError(e instanceof Error?e.message:"Impossible d'enregistrer le profil.");}
  finally{setBusy(false);}
 }

 async function logout(){
  const {error}=await supabase.auth.signOut();
  if(error){setError(error.message);return;}
  router.replace("/");router.refresh();
 }

 async function requestDeletion(){
  if(!window.confirm("Envoyer une demande de suppression de ton compte UlimVerse ? Le compte ne sera pas supprimé immédiatement."))return;
  setError("");setMessage("Envoi de la demande…");
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setError("Session expirée.");return;}
  const {error}=await supabase.from("account_deletion_requests").insert({user_id:user.id});
  if(error){setError(error.message);return;}
  setMessage("Demande enregistrée. L'équipe UlimVerse devra finaliser la suppression.");
 }

 return <div className="profile-layout">
  <section className="profile-card">
   <div className="profile-row">
    <button type="button" className={"avatar-preview"+(avatar?" has-image":"")} style={avatar?{backgroundImage:'url("'+avatar+'")',color:"transparent"}:undefined} onClick={()=>setPhotoOptions(!photoOptions)} aria-label="Choisir une autre photo">{avatar?"":profile.username.slice(0,1).toUpperCase()}</button>
    <div className="profile-identity"><strong>{name||profile.username}</strong><small>@{profile.username}</small><small>{email}</small></div>
   </div>
   <div className="avatar-actions" style={{marginTop:16}}>
    {photoOptions ? <><button type="button" className="auth-secondary" onClick={()=>cameraRef.current?.click()}>Prendre une photo</button><button type="button" className="auth-secondary" onClick={()=>galleryRef.current?.click()}>Choisir dans la galerie</button></> : <span className="auth-note">Clique sur la photo pour la modifier.</span>}
    <input ref={cameraRef} hidden type="file" accept="image/*" capture="user" onChange={e=>chooseFile(e.target.files?.[0])}/>
    <input ref={galleryRef} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseFile(e.target.files?.[0])}/>
   </div>
   <form className="auth-fields" onSubmit={save} style={{marginTop:26}}>
    <div><label>Nom affiché</label>{editing?<input value={name} maxLength={60} onChange={e=>setName(e.target.value)}/>:<div className="profile-value">{name||profile.username}<button type="button" className="read" onClick={()=>setEditing(true)}>Modifier</button></div>}</div>
    <div><label>Pseudo public</label><div className="profile-value">@{profile.username}<span className="auth-note">Unique · réservé à ton compte</span></div></div>
    <div><label>Langue préférée</label><div className="profile-value">{profile.preferred_language==="fr"?"Français":profile.preferred_language}</div></div>
    {(editing||file)&&<><button className="auth-submit" disabled={busy} type="submit">{busy?"Enregistrement…":"Enregistrer les modifications"}</button><button className="auth-secondary" type="button" onClick={()=>{setEditing(false);setName(profile.display_name||"");setAvatar(profile.avatar_url||"");setFile(null);}}>Annuler</button></>}
    {message&&<p className="auth-success">{message}</p>}{error&&<p className="auth-error" role="alert">{error}</p>}
   </form>
  </section>
  <aside className="settings-card">
   <h3>Préférences et sécurité</h3>
   <p className="muted">Personnalise ton expérience et gère ton compte UlimVerse.</p>
   <strong>Apparence</strong>
   <div className="theme-choice-row"><button type="button" className={"theme-choice"+(theme==="dark"?" active":"")} onClick={()=>changeTheme("dark")}>Sombre</button><button type="button" className={"theme-choice"+(theme==="light"?" active":"")} onClick={()=>changeTheme("light")}>Clair</button></div>
   <button className="settings-action" type="button" onClick={logout}>Se déconnecter</button>
   <div style={{marginTop:22,borderTop:"1px solid var(--line)",paddingTop:18}}><h3>Suppression du compte</h3><p className="auth-note">Tu peux demander la suppression de ton compte. L'équipe UlimVerse traitera la demande selon la procédure prévue.</p><button className="danger-action" type="button" onClick={requestDeletion}>Demander la suppression</button></div>
  </aside>
 </div>;
}