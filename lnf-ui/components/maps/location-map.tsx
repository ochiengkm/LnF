"use client";
import { useEffect, useRef } from "react";

interface LocationMapProps {
  latitude: number;
  longitude: number;
  description?: string;
}

export function LocationMap({ latitude, longitude, description }: LocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: import("mapbox-gl").Map | null = null;

    (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      await import("mapbox-gl/dist/mapbox-gl.css" as string);

      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

      if (!containerRef.current) return;

      map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [longitude, latitude],
        zoom: 14,
      });

      new mapboxgl.Marker({ color: "#16a34a" })
        .setLngLat([longitude, latitude])
        .setPopup(new mapboxgl.Popup().setText(description ?? "Drop-off location"))
        .addTo(map);
    })();

    return () => { map?.remove(); };
  }, [latitude, longitude, description]);

  return (
    <div ref={containerRef} className="w-full h-56 rounded-xl overflow-hidden border border-[var(--border)]" aria-label="Drop-off location map" />
  );
}
