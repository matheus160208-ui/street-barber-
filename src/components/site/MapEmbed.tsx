"use client";

import { useState } from "react";

/** Mapa carregado sob demanda: não baixa scripts do Google até o visitante pedir. */
export function MapEmbed({ src }: { src: string }) {
  const [load, setLoad] = useState(false);
  if (!load) {
    return (
      <button type="button" className="map-placeholder" onClick={() => setLoad(true)}>
        <span>Carregar mapa</span>
        <small>Conteúdo do Google Maps</small>
      </button>
    );
  }
  return (
    <iframe
      className="map-frame"
      src={src}
      title="Mapa com a localização da Street Company Barbearia"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
