import { Suspense } from "react";
import { prisma } from "../../lib/prisma";
import { previewListings } from "./preview";
import Browser from "./Browser";
import { eventDay, localDay, type Listing } from "./filters";

export default async function Discovery({ home = false }) {
  const now = new Date();
  const today = localDay(now);
  const midnight = new Date(today + "T00:00:00+03:00");
  let events: Listing[];
  const preview = process.env.VERCEL_ENV === "preview" && !process.env.DATABASE_URL;
  if (preview) {
    events = previewListings(now);
  } else {
    try {
      const rows = await prisma.event.findMany({
        where: { isPublished: true, startDate: { gte: midnight } },
        orderBy: [{ startDate: "asc" }, { id: "asc" }],
        select: {
          id: true, title: true, category: true, startDate: true, startTime: true,
          location: true, venueName: true, venueCity: true, venueAddress: true,
          imageUrl: true, eventType: true, ticketPrice: true,
          _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
        },
      });
      events = rows.map(({ startDate, _count, ...item }) => ({
        ...item, day: eventDay(startDate, item.startTime), registrations: _count.registrations,
      })).filter(item => new Date(item.day + "T" + item.startTime + "+03:00") >= now);
    } catch (error) {
      console.error("Etkinlikler yüklenemedi", error);
      return <section className="p-16 text-center">
        <h1 className="mb-4 text-xl font-bold">Etkinlikler şu anda yüklenemiyor.</h1>
        <form><button className="underline">Tekrar dene</button></form>
      </section>;
    }
  }
  return <Suspense fallback={<p className="p-8">Etkinlikler yükleniyor…</p>}>
    <Browser preview={preview} events={events} today={today} home={home} />
  </Suspense>;
}
