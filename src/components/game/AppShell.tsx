import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import {
  Award,
  Bell,
  ClipboardList,
  Coins,
  HelpCircle,
  House,
  Orbit,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Swords,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";

import { useApp } from "@/lib/app-context";
import { settlePending } from "@/lib/engine";
import { cn } from "@/lib/utils";
import { BrandMark, BrandName } from "./Brand";
import { CosmeticAvatar } from "./CosmeticPreview";
import { useCosmetics } from "@/lib/cosmetics-store";
import { ClanWarInviteListener } from "./ClanWarInviteListener";

export const NAV = [
  { to: "/home", label: "Home", icon: House },
  { to: "/battle", label: "Battle", icon: Swords },
  { to: "/entity", label: "Entity", icon: Orbit },
  { to: "/clans", label: "Clans", icon: Shield },
  { to: "/cbt", label: "CBT", icon: ClipboardList },
  { to: "/tournaments", label: "Cups", icon: Award },
  { to: "/rankings", label: "Rankings", icon: Trophy },
  { to: "/friends", label: "Friends", icon: Users },
  { to: "/profile", label: "Profile", icon: UserRound },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/help", label: "Help", icon: HelpCircle },
] as const;

const TITLES: Record<string, string> = {
  "/home": "Home",
  "/battle": "Battle Arena",
  "/entity": "Entity Studio",
  "/speed-demon": "Speed Demon",
  "/clans": "Clans & War Arena",
  "/tournaments": "Tournaments",
  "/cbt": "CBT Practice",
  "/courses": "Course Directory",
  "/rankings": "Rankings",
  "/friends": "Friends",
  "/profile": "Profile",
  "/settings": "Settings",
  "/notifications": "Notifications",
  "/admin": "Admin Centre",
  "/help": "Help",
  "/shop": "Cosmetics Shop",
  "/clan-war": "Clan War Waiting Room",
};

export function AppShell({ children }: { children: ReactNode }) {
  const { profile, isAdmin, fb, user } = useApp();
  const { wallet } = useCosmetics();
  const { pathname } = useLocation();
  const inMatch = pathname.startsWith("/match") || /^\/cbt\/.+/.test(pathname);
  const [unread, setUnread] = useState(0);
  const activeNavRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (!fb || !user) return;
    return onSnapshot(
      query(collection(fb.db, "users", user.uid, "notifications"), where("read", "==", false)),
      (snapshot) => setUnread(snapshot.size),
      () => {},
    );
  }, [fb, user]);

  useEffect(() => {
    if (!fb || !user || inMatch) return;
    void settlePending(fb.db, user.uid);
  }, [fb, user, pathname, inMatch]);

  // Smoothly center the active tab in the scroll view when navigating
  useEffect(() => {
    if (activeNavRef.current) {
      activeNavRef.current.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [pathname]);

  const title =
    TITLES[pathname] ??
    (pathname.startsWith("/tournaments")
      ? "Tournament"
      : pathname.startsWith("/cbt")
        ? "CBT Exam"
        : pathname.startsWith("/clan-war")
          ? "Clan War Waiting Room"
          : "Battle");

  return (
    <div className="relative isolate min-h-screen">
      <div aria-hidden="true" className="motion-field">
        {Array.from({ length: 10 }, (_, index) => (
          <span key={index} className="motion-field__shard" />
        ))}
      </div>

      <div className="relative z-10 min-h-screen lg:flex">
        <ClanWarInviteListener />

        {/* Desktop Sidebar */}
        <aside className="glass sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r p-4 lg:flex">
          <Link to="/home" className="mb-8 flex items-center gap-3 px-2">
            <BrandMark size={38} />
            <BrandName className="text-lg" />
          </Link>

          <nav className="flex flex-col gap-1 overflow-y-auto">
            {NAV.map((item) => (
              <RailLink
                key={item.to}
                to={item.to}
                label={item.label}
                icon={item.icon}
                active={pathname.startsWith(item.to)}
              />
            ))}
            <RailLink to="/settings" label="Settings" icon={Settings} active={pathname === "/settings"} />
            {isAdmin && (
              <RailLink to="/admin" label="Admin" icon={ShieldCheck} active={pathname === "/admin"} />
            )}
          </nav>

          {profile && (
            <Link to="/profile" className="surface-card mt-auto flex items-center gap-3 p-3">
              <CosmeticAvatar name={profile.username} wallet={wallet} size={32} />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{profile.username}</div>
                <div className="text-muted-foreground text-xs">
                  Level {profile.level} · {profile.rating} SR
                </div>
              </div>
            </Link>
          )}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {!inMatch && (
            <header className="motion-topbar glass sticky top-0 z-30 flex h-14 items-center gap-3 border-b px-4">
              <Link to="/home" className="lg:hidden">
                <BrandMark size={32} />
              </Link>

              <h1 className="flex-1 truncate text-lg font-bold">{title}</h1>

              {profile && (
                <Link
                  to="/shop"
                  aria-label="Juvora coin shop"
                  className="motion-coin-pill bg-muted flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold"
                >
                  <Coins className="motion-coin-mark text-warning size-4" />
                  <span className="tabular">{wallet.balance}</span>
                </Link>
              )}

              <Link
                to="/notifications"
                aria-label="Notifications"
                className="motion-header-action hover:bg-muted relative grid size-9 place-items-center rounded-full"
              >
                <Bell className="size-5" />
                {unread > 0 && (
                  <span className="motion-notification-badge bg-destructive text-destructive-foreground absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full px-1 text-[10px] font-bold">
                    {unread}
                  </span>
                )}
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  aria-label="Admin"
                  className="motion-header-action hover:bg-muted grid size-9 place-items-center rounded-full lg:hidden"
                >
                  <ShieldCheck className="size-5 text-primary" />
                </Link>
              )}

              <Link
                to="/settings"
                aria-label="Settings"
                className="motion-header-action hover:bg-muted grid size-9 place-items-center rounded-full lg:hidden"
              >
                <Settings className="size-5" />
              </Link>
            </header>
          )}

          <main
            key={pathname}
            className={cn(
              "animate-page motion-route-content mx-auto w-full max-w-5xl flex-1 px-4 py-5",
              !inMatch && "pb-20 lg:pb-8",
            )}
          >
            {children}
          </main>

          {/* Mobile Bottom Navigation: Single-tier Horizontally Scrollable Bar */}
          {!inMatch && (
            <nav
              aria-label="Main Navigation"
              className="glass pb-safe fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md lg:hidden"
            >
              <div className="flex w-full items-center gap-1.5 overflow-x-auto px-2 py-1.5 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {NAV.map((item) => {
                  const active = pathname.startsWith(item.to);
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      ref={active ? activeNavRef : undefined}
                      data-active={active}
                      className="motion-nav-link pressable flex shrink-0 flex-col items-center justify-center gap-0.5 px-3 py-1 text-center"
                    >
                      <span
                        className={cn(
                          "motion-nav-icon grid h-7 w-11 place-items-center rounded-full transition-all duration-200",
                          active
                            ? "bg-primary text-primary-foreground shadow-glow scale-105"
                            : "text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span
                        className={cn(
                          "text-[10px] font-medium tracking-tight whitespace-nowrap transition-colors",
                          active ? "font-bold text-foreground" : "text-muted-foreground",
                        )}
                      >
                        {item.label}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}

type AppPath = (typeof NAV)[number]["to"] | "/settings" | "/admin";

function RailLink({
  to,
  label,
  icon: Icon,
  active,
}: {
  to: AppPath;
  label: string;
  icon: typeof House;
  active: boolean;
}) {
  return (
    <Link
      to={to}
      data-active={active}
      className={cn(
        "motion-rail-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
        active
          ? "bg-primary text-primary-foreground shadow-glow"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <span className="motion-rail-icon grid size-6 shrink-0 place-items-center">
        <Icon className="size-5" />
      </span>
      {label}
    </Link>
  );
}
