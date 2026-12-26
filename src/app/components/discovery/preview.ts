import { localDay, type Listing } from "./filters";

export function previewListings(now: Date): Listing[] {
  const examples: [string, string, string, string, number, string][] = [
    ["Kordon’da gün batımı yürüyüşü", "Sport", "Alsancak", "İzmir", 0, "camping"],
    ["Akustik müzik akşamı", "Music", "Bostanlı", "İzmir", 250, "hero"],
    ["İlk seramik atölyem", "Workshop", "Urla", "İzmir", 450, "2"],
    ["Kahve ve tanışma", "Networking", "Bornova", "İzmir", 0, "1"],
    ["Fotoğraf buluşması", "Art & Culture", "Kadıköy", "İstanbul", 0, "hero"],
    ["Yaratıcı yazarlık", "Workshop", "", "", 100, "2"],
  ];
  return examples.map(([title, category, venueName, venueCity, price, image], i) => ({
    id: "preview-" + i, title, category, venueCity, venueName, venueAddress: null,
    day: localDay(new Date(now.getTime() + 86400000 * (i + 1))),
    location: venueCity ? "Venue" : "Online", startTime: "18:00",
    imageUrl: "/images/events/" + image + ".png",
    registrations: 0, ticketPrice: price, eventType: price ? "ticketed" : "free",
  }));
}
