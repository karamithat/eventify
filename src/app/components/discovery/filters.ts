export const categories = new Map([
  ["Music", "Müzik"], ["Sport", "Spor"], ["Conference", "Konferans"],
  ["Workshop", "Atölye"], ["Networking", "Tanışma"],
  ["Art & Culture", "Kültür ve sanat"], ["Food & Drink", "Yeme içme"], ["Other", "Diğer"],
]);

export function normalize(value: string) {
  return value.trim().toLocaleLowerCase("tr-TR").replaceAll("ı", "i")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function localDay(date: Date) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(date);
}

export type Listing = {
  id: string;
  title: string;
  category: string;
  day: string;
  startTime: string;
  location: string;
  venueName: string | null;
  venueCity: string | null;
  venueAddress: string | null;
  imageUrl: string | null;
  eventType: string;
  ticketPrice: number | null;
  registrations: number;
};

export function matches(event: Listing, params: URLSearchParams, today: string) {
  const city = params.get("city");
  const category = params.get("category");
  const price = params.get("price");
  const date = params.get("date");
  const online = event.location === "Online";
  if (city && (city === "online" ? !online : online || normalize(event.venueCity || "") !== city)) return false;
  if (category && category !== event.category) return false;
  if (price && price !== event.eventType) return false;
  if (date === "today" && today !== event.day) return false;
  if (date === "weekend") {
    const start = Date.parse(today);
    const sunday = start + ((7 - new Date(start).getUTCDay()) % 7) * 86400000;
    const day = Date.parse(event.day);
    if (day < Math.max(start, sunday - 86400000) || day > sunday) return false;
  }
  const words = normalize(params.get("q") || "").split(/\s+/);
  const haystack = normalize([event.title, categories.get(event.category) || event.category,
    online ? "Çevrim içi online" : [event.venueCity, event.venueName, event.venueAddress].join(" ")].join(" "));
  return words.every(word => haystack.includes(word));
}

// The creation route saves a server-local Date and a separate wall-clock time.
// Production can run in UTC while local development uses Istanbul time.
export function eventDay(start: Date, time: string) {
  const iso = start.toISOString();
  return iso.slice(11, 16) === time.slice(0, 5) ? iso.slice(0, 10) : localDay(start);
}
