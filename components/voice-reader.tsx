"use client";

import { useEffect, useState } from "react";

export default function VoiceReader({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  if (!text.trim()) return null;

  function toggle() {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "fr-FR";
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  return <button className="button button-outline" type="button" onClick={toggle}>{speaking ? "Arrêter la lecture" : "Écouter ce contenu"}</button>;
}