"use client";
import { useEffect, useRef, useState } from "react";

interface PinPickerProps {
  onPick: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

export function MapPinPicker({ onPick, initialLat = -1.2921, initialLng = 36.8219 }: PinPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    let map: import("mapbox-gl").Map | null = null;
    let marker: import("mapbox-gl").Marker | null = null;

    (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      await import("mapbox-gl/dist/mapbox-gl.css" as string);
      mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";

      if (!containerRef.current) return;

      map = new mapboxgl.Map({
        container: containerRef.current,
        style: "mapbox://styles/mapbox/streets-v12",
        center: [initialLng, initialLat],
        zoom: 13,
      });

      map.on("click", (e) => {
        const { lat, lng } = e.lngLat;
        if (marker) marker.setLngLat([lng, lat]);
        else {
          marker = new mapboxgl.Marker({ color: "#16a34a", draggable: true })
            .setLngLat([lng, lat])
            .addTo(map!);
          marker.on("dragend", () => {
            const pos = marker!.getLngLat();
            setPicked({ lat: pos.lat, lng: pos.lng });
            onPick(pos.lat, pos.lng);
          });
        }
        setPicked({ lat, lng });
        onPick(lat, lng);
      });
    })();

    return () => { map?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <div
        ref={containerRef}
        className="w-full h-56 rounded-xl overflow-hidden border border-[var(--border)]"
        aria-label="Click on the map to set drop-off location"
      />
      {picked ? (
        <p className="text-xs text-[var(--muted-fg)]">
          📍 {picked.lat.toFixed(5)}, {picked.lng.toFixed(5)} — drag the pin to adjust
        </p>
      ) : (
        <p className="text-xs text-[var(--muted-fg)]">Click on the map to place a drop-off pin</p>
      )}
    </div>
  );
}
