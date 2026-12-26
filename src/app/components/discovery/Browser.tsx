"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CalendarDays, MapPin, Map as MapIcon, Search, Users, LayoutGrid, Plus, Compass } from "lucide-react";
import { categories, matches, normalize, type Listing } from "./filters";
import VenueMap from "./VenueMap";

const currency = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 2, minimumFractionDigits: 0 });
const dateLabel = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", weekday: "short", timeZone: "UTC" });

function EventCard({ event, preview }: { event: Listing; preview: boolean }) {
  const [broken, setBroken] = useState(false);
  const cover = event.imageUrl;
  const valid = /^(\/[^/]|https:\/\/res\.cloudinary\.com\/)/.test(cover || "");
  const className ="group block overflow-hidden rounded-3xl border border-black/10 bg-white transition hover:-translate-y-1 hover:shadow-lg";
  const content = <>
      <div className="relative aspect-[16/9] overflow-hidden bg-primary">
        <Image src={cover && valid && !broken ? cover : "/images/events/hero.png"} alt="" fill
          sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 380px"
          onError={() => setBroken(true)} className="object-cover transition duration-500 group-hover:scale-105" />
        <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold">
          {categories.get(event.category) || event.category}
        </span>
      </div>
      <div className="p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-dark-blue"><CalendarDays size={16} />
          {dateLabel.format(new Date(event.day))} · {event.startTime}
        </p>
        <h3 className="my-2 line-clamp-2 text-lg font-bold tracking-tight">{event.title}</h3>
        <p className="flex items-center gap-2 text-sm text-slate-600"><MapPin size={16} className="shrink-0" />
          <span className="truncate">{event.location === "Online" ? "Çevrim içi" :
            [event.venueName, event.venueCity].filter(Boolean).join(", ") || event.venueAddress || "Mekân belirtilmedi"}</span>
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-black/10 pt-4 text-sm">
          <strong>{event.eventType === "free" ? "Ücretsiz" : event.ticketPrice == null ? "Biletli" : currency.format(event.ticketPrice)}</strong>
          {event.registrations > 0 ? <span className="flex items-center gap-2"><Users size={16} />{event.registrations} kayıt</span> : preview ? "Örnek" : <ArrowRight size={18} />}
        </div>
      </div>
  </>;
  return preview ? <article className={className}>{content}</article>
    : <Link href={`/events/${event.id}`} className={className}>{content}</Link>;
}

type Props = { events: Listing[]; today: string; home: boolean; preview: boolean };

export default function Browser({ events, today, home, preview }: Props) {
  const search = useSearchParams();
  const params = new URLSearchParams(home ? "" : search.toString());
  const cities = new Map([["izmir", "İzmir"]]);
  for (const item of events) {
    if (item.location !== "Online" && item.venueCity?.trim()) {
      const key = normalize(item.venueCity);
      if (!cities.has(key)) cities.set(key, item.venueCity.trim());
    }
  }
  if (home && events.some(e => e.location !== "Online" && normalize(e.venueCity || "") === "izmir")) params.set("city", "izmir");
  const city = params.get("city") || "";
  const map = params.get("view") === "map";
  const results = events.filter(event => matches(event, params, today));
  if (params.get("sort") === "price") results.sort((a,b) => (a.ticketPrice || 0) - (b.ticketPrice || 0));
  if (params.get("sort") === "popular") results.sort((a,b) => b.registrations - a.registrations);
  const limit = home ? 6 : Math.max(1, Number.parseInt(params.get("page") || "") || 1) * 12;
  const change = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    return "/events?" + next.toString();
  };
  const control = "h-11 min-w-0 rounded-xl bg-white px-3 text-sm font-medium text-primary ring-1 ring-black/10";
  const pill = "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium ";
  const active = "bg-primary text-white";
  const idle = "bg-white ring-1 ring-black/10 hover:bg-secondary/30";
  return <div className="bg-[#faf9f6] text-primary">
    {preview && <p className="bg-secondary px-4 py-2 text-center text-sm">Önizleme · Etkinlikler örnektir. Veritabanı bağlı olmadığı için kayıt ve bilet işlemleri kapalıdır.</p>}
    <header className="relative isolate overflow-hidden bg-primary text-white">
      {home && <>
        <Image src="/images/events/hero.png" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-primary via-primary/80 to-primary/30" />
      </>}
      <div className={`mx-auto max-w-6xl px-5 ${home ? "py-14 sm:py-24" : "py-9"}`}>
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          {home ? <>Keşfet. Katıl. <span className="text-secondary">Tanış.</span></> : "Etkinlikleri keşfet"}
        </h1>
        {home && <p className="mt-4 max-w-md text-lg">Bir konser, bir atölye, belki yeni bir arkadaş.</p>}
        <form key={params.toString()} action="/events" role="search" className="mt-8 max-w-4xl">
          <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-2 text-primary">
            <label className="flex w-full items-center gap-3 px-3 sm:w-auto sm:flex-1">
              <Search size={20} />
              <input name="q" defaultValue={params.get("q") || ""} aria-label="Etkinlik veya mekân" placeholder="Etkinlik veya mekân ara" className="h-12 w-full min-w-0" />
            </label>
            <label className="flex min-w-0 flex-1 items-center gap-1 px-2 sm:flex-none">
              <MapPin size={18} />
              <select name="city" aria-label="Şehir" defaultValue={city} className="h-12 min-w-0 max-w-44">
                <option value="">Tüm şehirler</option>
                {[...cities].map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                <option value="online">Çevrim içi</option>
              </select>
            </label>
            <button className="rounded-xl bg-secondary px-6 font-bold hover:bg-secondary-dark">Ara</button>
          </div>
          {!home && <div className="mt-4 flex flex-wrap items-center gap-3">
            <select name="date" aria-label="Tarih" className={control} defaultValue={params.get("date") || ""}>
              <option value="">Tüm tarihler</option><option value="today">Bugün</option><option value="weekend">Bu hafta sonu</option>
            </select>
            <select name="price" aria-label="Ücret" className={control} defaultValue={params.get("price") || ""}>
              <option value="">Tüm fiyatlar</option><option value="free">Ücretsiz</option><option value="ticketed">Ücretli</option>
            </select>
            <select name="sort" aria-label="Sıralama" className={control} defaultValue={params.get("sort") || ""}>
              <option value="">En yakın tarih</option><option value="price">En düşük fiyat</option><option value="popular">En çok kayıt</option>
            </select>
            <input type="hidden" name="category" value={params.get("category") || ""} />
            {map && <input type="hidden" name="view" value="map" />}
            <button className="h-11 rounded-xl border border-white/50 px-4 text-sm">Uygula</button>
            <Link href="/events" className="text-sm underline">Temizle</Link>
          </div>}
        </form>
      </div>
    </header>
    <section className="mx-auto max-w-6xl px-5 py-8">
      <nav aria-label="Kategoriler" className="flex gap-2 overflow-x-auto p-1 pb-4 lg:flex-wrap">
        {[["", "Tümü"], ...categories].map(([key, label]) => {
          const selected = (params.get("category") || "") === key;
          return <Link key={key} href={change("category", key)} scroll={false} aria-current={selected ? "true" : undefined}
            className={pill + (selected ? active : idle)}>{label}</Link>;
        })}
      </nav>
      <div className="my-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight">{home ? city ? "İzmir’de yakında" : "Yaklaşan etkinlikler" : results.length + " etkinlik"}</h2>
        {home ? <Link href={change("category", "")} className="flex items-center gap-2 text-sm font-semibold text-dark-blue">Tümünü gör <ArrowRight size={17} /></Link>
          : <Link href={change("view", map ? "" : "map")} scroll={false} className={pill + idle}>
            {map ? <><LayoutGrid size={16} /> Liste</> : <><MapIcon size={16} /> Harita</>}
          </Link>}
      </div>
      {!results.length ? <div className="rounded-3xl bg-white px-5 py-12 text-center">
        <Compass className="mx-auto mb-4 text-dark-blue" size={36} />
        <h3 className="mb-4 font-semibold">{events.length ? "Bu filtrelere uygun etkinlik bulamadık." : "Henüz yaklaşan bir etkinlik yok."}</h3>
        <Link className="underline" href={events.length ? "/events" : "/create-event"}>{events.length ? "Tüm etkinliklere dön" : "İlk etkinliği sen oluştur"}</Link>
      </div> : <>
        {map && <VenueMap events={results.slice(0, limit)} />}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.slice(0, limit).map(event => <EventCard preview={preview} key={event.id} event={event} />)}
        </div>
        {!home && results.length > limit && <div className="mt-8 text-center"><Link scroll={false} href={change("page", String(limit / 12 + 1))} className={pill + active}>Daha fazla göster</Link></div>}
      </>}
      {home && <aside className="mt-12 flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-secondary p-8">
        <div><h2 className="text-2xl font-bold">Bir planın mı var?</h2><p>İlgi alanlarını paylaşan insanları bir araya getir.</p></div>
        <Link className={pill + active} href="/create-event"><Plus size={18} /> Etkinlik oluştur</Link>
      </aside>}
    </section>
  </div>;
}
