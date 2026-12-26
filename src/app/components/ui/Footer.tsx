import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-primary py-10 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5">
        <Logo />
        <nav aria-label="Hızlı bağlantılar" className="flex flex-wrap gap-5 text-sm">
          <Link href="/events">Keşfet</Link>
          <Link href="/events?price=free">Ücretsiz etkinlikler</Link>
          <Link href="/events?city=online">Çevrim içi</Link>
          <Link href="/create-event">Etkinlik oluştur</Link>
        </nav>
      </div>
    </footer>
  );
}
