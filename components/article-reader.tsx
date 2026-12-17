"use client";

import { useState } from "react";

export default function ArticleReader({title,body}:{title:string;body:string[]}){
 const [rate,setRate]=useState(1);
 const [status,setStatus]=useState("Voix disponibles selon ton appareil.");
 function play(){
  if(!("speechSynthesis" in window)){setStatus("La lecture vocale n'est pas disponible sur cet appareil.");return;}
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(title+". "+body.join(" "));
  utterance.lang="fr-FR";utterance.rate=rate;
  const voice=window.speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith("fr"));
  if(voice)utterance.voice=voice;
  utterance.onend=()=>setStatus("Lecture terminée.");
  utterance.onerror=()=>setStatus("La lecture vocale a rencontré une erreur.");
  setStatus("Lecture en cours…");window.speechSynthesis.speak(utterance);
 }
 function pause(){
  if(!("speechSynthesis" in window))return;
  if(window.speechSynthesis.paused){window.speechSynthesis.resume();setStatus("Lecture reprise.");}
  else if(window.speechSynthesis.speaking){window.speechSynthesis.pause();setStatus("Lecture en pause.");}
 }
 function stop(){if("speechSynthesis" in window)window.speechSynthesis.cancel();setStatus("Lecture arrêtée.");}
 return <div className="audio" aria-label="Commandes de lecture audio">
  <button type="button" onClick={play}>▶ Écouter</button>
  <button type="button" onClick={pause}>Ⅱ Pause / reprendre</button>
  <button type="button" onClick={stop}>■ Arrêter</button>
  <label>Vitesse <select value={rate} onChange={e=>setRate(Number(e.target.value))}><option value="0.8">0,8×</option><option value="1">1×</option><option value="1.2">1,2×</option><option value="1.5">1,5×</option></select></label>
  <small role="status">{status}</small>
 </div>;
}