"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import type { Listing } from "./filters";

const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

export default function VenueMap({ events }: { events: Listing[] }) {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const venues = events.filter(event => event.location !== "Online");

  useEffect(() => {
    if (!ready || !container.current || !window.google?.maps) return;
    const bounds = new google.maps.LatLngBounds();
    const map = new google.maps.Map(container.current, { center: { lat: 38.42, lng: 27.14 }, zoom: 11 });
    const geocoder = new google.maps.Geocoder();
    const info = new google.maps.InfoWindow();
    let cancelled = false;
    const markers: google.maps.Marker[] = [];
    setCount(null);
    Promise.all(events.map(async event => {
      if (event.location === "Online") return;
      const address = [event.venueAddress || event.venueName, event.venueCity].filter(Boolean).join(", ");
      if (!address) return;
      try {
        const { results } = await geocoder.geocode({ address });
        const position = results[0]?.geometry.location;
        if (!position || cancelled) return;
        const marker = new google.maps.Marker({ map, position, title: event.title });
        markers.push(marker);
        bounds.extend(position);
        marker.addListener("click", () => {
          const link = document.createElement("a");
          link.href = "/events/" + encodeURIComponent(event.id);
          link.textContent = event.title + " →";
          info.setContent(link);
          info.open({ map, anchor: marker });
        });
      } catch {
        // Keep events without a geocode in the list.
      }
    })).then(() => {
      if (cancelled) return;
      setCount(markers.length);
      if (markers.length) map.fitBounds(bounds, 60);
      google.maps.event.addListenerOnce(map, "idle", () => {
        if ((map.getZoom() || 0) > 16) map.setZoom(16);
      });
    });
    return () => {
      cancelled = true;
      info.close();
      markers.forEach(marker => marker.setMap(null));
    };
  }, [ready, events]);

  if (!venues.length) return <p className="mb-6">Bu listede haritada gösterilecek fiziksel etkinlik yok.</p>;
  return (
    <div className="mb-8">
      {!key || failed ? <p>Harita yüklenemedi. Mekânları aşağıdaki listede görebilirsin.</p> : <>
        <Script src={`https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`}
          onReady={() => setReady(true)} onError={() => setFailed(true)} />
        <div ref={container} className="h-80 rounded-2xl" />
        <p className="mt-2 text-sm" role="status">{count === null ? "Konumlar aranıyor…" :
          `Listelenen ${venues.length} fiziksel etkinliğin ${count} tanesi haritada gösteriliyor.`}</p>
      </>}
      <div className="mt-3 flex flex-wrap gap-3 text-sm underline">
        {venues.map(e => <a key={e.id} target="_blank" rel="noopener noreferrer"
          href={"https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent([e.venueName, e.venueAddress, e.venueCity].filter(Boolean).join(", "))}>
          {e.title} · Yol tarifi
        </a>)}
      </div>
    </div>
  );
}
