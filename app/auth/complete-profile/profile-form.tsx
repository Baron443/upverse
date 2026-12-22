"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CompleteProfileForm({ initialName, initialAvatar }: { initialName: string; initialAvatar: string }) {
  const [name,setName]=useState(initialName);
  const [username,setUsername]=useState("");
  const [avatar,setAvatar]=useState(initialAvatar);
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const supabase=createClient();
  const router=useRouter();

  function chooseFile(next: File|undefined) {
    if(!next)return;
    if(!["image/jpeg","image/png","image/webp"].includes(next.type)){setError("Format accepté : JPG, PNG ou WebP.");return;}
    if(next.size>2*1024*1024){setError("La photo doit faire 2 Mo maximum.");return;}
    setFile(next);setAvatar(URL.createObjectURL(next));setError("");
  }

  async function save(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    const clean=username.trim().replace(/^@/,"").toLowerCase();
    if(!/^[a-z0-9_]{3,20}$/.test(clean)){setError("Le pseudo doit contenir 3 à 20 caractères : lettres, chiffres ou tiret bas.");return;}
    setBusy(true);setError("");
    try{
      const {data:available,error:checkError}=await supabase.rpc("username_available",{candidate:clean});
      if(checkError)throw checkError;
      if(!available)throw new Error("Ce pseudo est déjà utilisé. Choisis-en un autre.");
      const {data:{user},error:userError}=await supabase.auth.getUser();
      if(userError||!user)throw new Error("Session expirée. Reconnecte-toi.");
      let avatarUrl=avatar||null;
      if(file){
        const extension=file.type==="image/png"?"png":file.type==="image/webp"?"webp":"jpg";
        const path=user.id+"/avatar."+extension;
        const {error:uploadError}=await supabase.storage.from("avatars").upload(path,file,{upsert:true,contentType:file.type,cacheControl:"3600"});
        if(uploadError)throw uploadError;
        avatarUrl=supabase.storage.from("avatars").getPublicUrl(path).data.publicUrl;
      }
      const {error:saveError}=await supabase.from("profiles").update({
        username:clean,
        display_name:name.trim()||clean,
        avatar_url:avatarUrl
      }).eq("id",user.id);
      if(saveError){
        if(saveError.code==="23505")throw new Error("Ce pseudo est déjà pris.");
        if(saveError.code==="23514")throw new Error("Le pseudo ne respecte pas le format autorisé.");
        throw saveError;
      }
      router.replace("/app");router.refresh();
    }catch(e){setError(e instanceof Error?e.message:"Impossible d'enregistrer ton profil.");}
    finally{setBusy(false);}
  }

  return <main className="auth-shell"><section className="auth-card">
    <Link className="brand" href="/">Omni<span>Verse</span></Link>
    <div className="eyebrow" style={{marginTop:22}}>DERNIÈRE ÉTAPE</div>
    <h1>Personnalise ton profil.</h1>
    <p className="muted">Ton nom et ta photo ont été préremplis lorsqu'ils étaient transmis par ton fournisseur. Il ne te reste qu'à choisir un pseudo unique.</p>
    <form className="auth-fields" onSubmit={save}>
      <div className="avatar-picker">
        <div className="avatar-preview" style={avatar?{backgroundImage:'url("'+avatar+'")',color:"transparent"}:undefined}>{avatar?"":(name||"U").slice(0,1).toUpperCase()}</div>
        <div><strong>Photo de profil</strong><p className="auth-note">Tu peux utiliser ta caméra ou choisir une image. JPG, PNG ou WebP, 2 Mo maximum.</p>
          <div className="avatar-actions">
            <label>Prendre une photo<input hidden type="file" accept="image/*" capture="user" onChange={e=>chooseFile(e.target.files?.[0])}/></label>
            <label>Choisir dans la galerie<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>chooseFile(e.target.files?.[0])}/></label>
          </div>
        </div>
      </div>
      <label>Nom affiché<input maxLength={60} value={name} onChange={e=>setName(e.target.value)} placeholder="Ton nom ou prénom" /></label>
      <label>Pseudo unique<input required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]{3,20}" value={username} onChange={e=>setUsername(e.target.value)} placeholder="ex. Jordan_Nexus" autoComplete="nickname" /></label>
      <p className="auth-note">3 à 20 caractères. Lettres, chiffres et tiret bas. Chaque pseudo ne peut être utilisé que par un seul compte et ne pourra pas être repris par un autre membre.</p>
      <button className="auth-submit" type="submit" disabled={busy}>{busy?"Enregistrement…":"Terminer mon profil"}</button>
      {error&&<p className="auth-error" role="alert">{error}</p>}
    </form>
  </section></main>;
}