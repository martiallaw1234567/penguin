"use client";

import {
  ArrowUpRight,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Compass,
  Crosshair,
  Heart,
  Layers3,
  Map as MapIcon,
  MapPin,
  Menu,
  MessageCircle,
  MoreHorizontal,
  PenLine,
  Plus,
  Radio,
  Send,
  Settings2,
  Share2,
  Sparkles,
  Star,
  Timer,
  Users,
  Wind,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";

type Coordinates = [number, number];

type Penguin = {
  id: string;
  name: string;
  handle: string;
  role: string;
  position: Coordinates;
  message: string;
  when: string;
  location: string;
  avatarColor: string;
  initials: string;
  energy: string;
};

type FeedPost = Penguin & {
  mood: string;
  reactions: number;
};

// King George Island, South Shetland Islands — an Antarctic coastal region
// where the map can show real ice, research stations, and penguin habitat.
const DEFAULT_CENTER: Coordinates = [-62.197, -58.95];

function isAntarcticDropPoint(point: Coordinates) {
  return point[0] <= -61.8 && point[0] >= -62.6 && point[1] >= -60.5 && point[1] <= -57.2;
}

const SEED_PENGUINS: Penguin[] = [
  {
    id: "momo",
    name: "모모",
    handle: "@momo.walks",
    role: "느린 산책가",
    position: [-62.1905, -58.971],
    message: "오늘은 나무 그림자가 길어서, 천천히 걷기 좋은 날.",
    when: "4분 전",
    location: "킹조지섬 빙하 앞",
    avatarColor: "#f8c66d",
    initials: "MO",
    energy: "78%",
  },
  {
    id: "bomi",
    name: "보미",
    handle: "@bomi.blue",
    role: "새벽 우체부",
    position: [-62.204, -58.936],
    message: "누군가의 하루에 작은 쉼표가 되면 좋겠다.",
    when: "11분 전",
    location: "맥스웰만 해안",
    avatarColor: "#a8d9d6",
    initials: "BO",
    energy: "63%",
  },
  {
    id: "toto",
    name: "토토",
    handle: "@toto.notes",
    role: "구름 수집가",
    position: [-62.216, -58.991],
    message: "구름이 잠깐 멈춘 것 같아서 나도 같이 멈췄어.",
    when: "18분 전",
    location: "포터 코브 빙벽",
    avatarColor: "#d7b8ed",
    initials: "TO",
    energy: "54%",
  },
  {
    id: "nabi",
    name: "나비",
    handle: "@nabi.afterrain",
    role: "비 온 뒤의 펭귄",
    position: [-62.184, -58.908],
    message: "비가 그치면 길 위에 다른 색이 생긴다.",
    when: "27분 전",
    location: "필데스 반도 끝",
    avatarColor: "#f2a3ad",
    initials: "NA",
    energy: "86%",
  },
  {
    id: "dodo",
    name: "도도",
    handle: "@dodo.gently",
    role: "조용한 관찰자",
    position: [-62.232, -58.902],
    message: "오늘 만난 고양이는 나보다 더 느긋했어.",
    when: "42분 전",
    location: "어드미럴티만 설원",
    avatarColor: "#f1b493",
    initials: "DO",
    energy: "48%",
  },
  {
    id: "lulu",
    name: "루루",
    handle: "@lulu.post",
    role: "답장 기다리는 중",
    position: [-62.166, -58.954],
    message: "이 편지가 어디까지 걸어갈지 궁금해.",
    when: "1시간 전",
    location: "콜린스 빙하 곁",
    avatarColor: "#a8bfe9",
    initials: "LU",
    energy: "72%",
  },
];

const SEED_POSTS: FeedPost[] = [
  { ...SEED_PENGUINS[0], mood: "나무 그늘", reactions: 18 },
  { ...SEED_PENGUINS[1], mood: "작은 쉼표", reactions: 12 },
  { ...SEED_PENGUINS[2], mood: "구름 한 조각", reactions: 27 },
  { ...SEED_PENGUINS[3], mood: "비 온 뒤", reactions: 9 },
];

const QUICK_MESSAGES = [
  "오늘도 천천히, 잘 지내고 있어.",
  "누군가의 하루에 작은 쉼표가 되길.",
  "지금 보이는 하늘을 같이 보고 싶어.",
];

function getInitialReactions() {
  return Object.fromEntries(SEED_POSTS.map((post) => [post.id, post.reactions])) as Record<string, number>;
}

function styleVars(color: string) {
  return { "--avatar-color": color } as CSSProperties;
}

function distanceInKm(first: Coordinates, second: Coordinates) {
  const latitudeKm = (first[0] - second[0]) * 111;
  const longitudeKm = (first[1] - second[1]) * 111 * Math.cos((first[0] * Math.PI) / 180);
  return Math.sqrt(latitudeKm ** 2 + longitudeKm ** 2);
}

function PenguinAvatar({ penguin, small = false }: { penguin?: Pick<Penguin, "avatarColor" | "initials" | "id">; small?: boolean }) {
  if (penguin?.id === "you") {
    return (
      <span className={`avatar avatar-penguin ${small ? "avatar-small" : ""}`} style={styleVars(penguin.avatarColor)}>
      <img src="/penguin-realistic.png" alt="남극 펭귄" />
      </span>
    );
  }

  return (
    <span className={`avatar avatar-initial ${small ? "avatar-small" : ""}`} style={styleVars(penguin?.avatarColor ?? "#a8d9d6")}>
      <img src="/penguin-realistic.png" alt={`${penguin?.initials ?? "남극"} 펭귄`} />
    </span>
  );
}

export default function Home() {
  const mapNodeRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const markersRef = useRef<Record<string, any>>({});
  const wanderAnchorsRef = useRef<Record<string, Coordinates>>(
    Object.fromEntries(SEED_PENGUINS.map((penguin) => [penguin.id, penguin.position])) as Record<string, Coordinates>,
  );
  const wanderStepRef = useRef(0);
  const greetedPairsRef = useRef(new Set<string>());
  const toastTimerRef = useRef<number | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [penguins, setPenguins] = useState<Penguin[]>(SEED_PENGUINS);
  const [posts, setPosts] = useState<FeedPost[]>(SEED_POSTS);
  const [reactions, setReactions] = useState<Record<string, number>>(getInitialReactions);
  const [selectedId, setSelectedId] = useState("momo");
  const [dropPoint, setDropPoint] = useState<Coordinates>(DEFAULT_CENTER);
  const [composerOpen, setComposerOpen] = useState(false);
  const [storyPost, setStoryPost] = useState<FeedPost | null>(null);
  const [composerText, setComposerText] = useState("");
  const [penguinName, setPenguinName] = useState("라떼");
  const [toast, setToast] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedPenguin = useMemo(
    () => penguins.find((penguin) => penguin.id === selectedId) ?? penguins[0],
    [penguins, selectedId],
  );
  const selectedPost = useMemo(
    () => posts.find((post) => post.id === selectedId) ?? posts[0],
    [posts, selectedId],
  );
  const nearbyPenguin = useMemo(
    () => penguins
      .filter((penguin) => penguin.id !== "you")
      .map((penguin) => ({ penguin, distance: distanceInKm(penguin.position, dropPoint) }))
      .sort((first, second) => first.distance - second.distance)[0],
    [dropPoint, penguins],
  );
  const dateLabel = useMemo(
    () => new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric" }).format(new Date()),
    [],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2800);
  }, []);

  useEffect(() => {
    const savedName = window.localStorage.getItem("slow-penguin-name");
    if (savedName) setPenguinName(savedName);
    if ("serviceWorker" in navigator) void navigator.serviceWorker.register("/sw.js");
  }, []);

  useEffect(() => {
    const wanderTimer = window.setInterval(() => {
      wanderStepRef.current += 1;
      const step = wanderStepRef.current;
      setPenguins((current) => current.map((penguin, index) => {
        if (penguin.id === "you") return penguin;
        const anchor = wanderAnchorsRef.current[penguin.id] ?? penguin.position;
        wanderAnchorsRef.current[penguin.id] = anchor;
        const latShift = Math.sin(step * 0.72 + index) * 0.0024;
        const lngShift = Math.cos(step * 0.58 + index * 0.4) * 0.0032;
        return {
          ...penguin,
          position: [anchor[0] + latShift, anchor[1] + lngShift] as Coordinates,
          when: step % 2 === 0 ? "방금 이동" : penguin.when,
        };
      }));
    }, 12000);

    return () => window.clearInterval(wanderTimer);
  }, []);

  useEffect(() => {
    let disposed = false;

    void import("leaflet").then((L) => {
      if (disposed || !mapNodeRef.current) return;
      leafletRef.current = L;
      const map = L.map(mapNodeRef.current, {
        center: DEFAULT_CENTER,
        zoom: 10,
        zoomControl: false,
        attributionControl: false,
        preferCanvas: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        crossOrigin: true,
      }).addTo(map);

      map.on("click", (event: { latlng: { lat: number; lng: number } }) => {
        const nextPoint: Coordinates = [event.latlng.lat, event.latlng.lng];
        if (!isAntarcticDropPoint(nextPoint)) {
          map.flyTo(DEFAULT_CENTER, 10, { duration: 0.65 });
          showToast("엽서는 남극 킹조지섬 주변에서만 맡길 수 있어요.");
          return;
        }
        setDropPoint(nextPoint);
        showToast("이 남극 자리로 엽서를 보낼 수 있어요.");
      });

      mapRef.current = map;
      setMapReady(true);
      window.setTimeout(() => map.invalidateSize(), 120);
    });

    return () => {
      disposed = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [showToast]);

  useEffect(() => {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (!L || !map || !mapReady) return;

    const visibleIds = new Set<string>();
    penguins.forEach((penguin) => {
      visibleIds.add(penguin.id);
      if (!markersRef.current[penguin.id]) {
        const icon = L.divIcon({
          className: "penguin-leaflet-icon",
          html: `<span class="map-penguin-marker" style="--marker-color:${penguin.avatarColor}"><img src="/penguin-realistic.png" alt="" /><span class="marker-glow"></span></span>`,
          iconSize: [48, 62],
          iconAnchor: [24, 58],
        });
        const marker = L.marker(penguin.position, { icon, keyboard: true }).addTo(map);
        marker.on("click", () => {
          setSelectedId(penguin.id);
          showToast(`${penguin.name}의 엽서를 열었어요.`);
        });
        markersRef.current[penguin.id] = marker;
      } else {
        markersRef.current[penguin.id].setLatLng(penguin.position);
      }
    });

    Object.entries(markersRef.current).forEach(([id, marker]) => {
      if (!visibleIds.has(id)) {
        marker.remove();
        delete markersRef.current[id];
      }
    });
  }, [mapReady, penguins, showToast]);

  useEffect(() => {
    for (let firstIndex = 0; firstIndex < penguins.length; firstIndex += 1) {
      for (let secondIndex = firstIndex + 1; secondIndex < penguins.length; secondIndex += 1) {
        const first = penguins[firstIndex];
        const second = penguins[secondIndex];
        if (distanceInKm(first.position, second.position) > 0.16) continue;
        const pairKey = [first.id, second.id].sort().join(":");
        if (greetedPairsRef.current.has(pairKey)) continue;
        greetedPairsRef.current.add(pairKey);
        showToast(`${first.name}와 ${second.name}가 잠깐 만났어요. 문장이 서로에게 도착했어요.`);
      }
    }
  }, [penguins, showToast]);

  const focusPenguin = useCallback((penguin: Penguin) => {
    setSelectedId(penguin.id);
    if (mapRef.current) mapRef.current.flyTo(penguin.position, 15, { duration: 0.65 });
  }, []);

  const centerOnAntarctica = useCallback(() => {
    if (!mapRef.current) return;
    mapRef.current.flyTo(DEFAULT_CENTER, 10, { duration: 0.65 });
    showToast("남극의 펭귄들 곁으로 돌아왔어요.");
  }, [showToast]);

  const openComposer = useCallback(() => {
    setComposerText("");
    setComposerOpen(true);
  }, []);

  const handlePost = useCallback(() => {
    const message = composerText.trim();
    if (!message) {
      showToast("펭귄에게 맡길 한 줄을 적어주세요.");
      return;
    }

    const id = `you-${Date.now()}`;
    const newPenguin: Penguin = {
      id,
      name: penguinName || "라떼",
      handle: `@${(penguinName || "latte").toLowerCase().replace(/\s+/g, "")}`,
      role: "오늘의 나",
      position: dropPoint,
      message,
      when: "방금 전",
      location: "선택한 남극 지도 위",
      avatarColor: "#f07d56",
      initials: "ME",
      energy: "100%",
    };
    const newPost: FeedPost = { ...newPenguin, mood: "새로운 만남", reactions: 0 };
    setPenguins((current) => [newPenguin, ...current]);
    setPosts((current) => [newPost, ...current]);
    setReactions((current) => ({ ...current, [id]: 0 }));
    setSelectedId(id);
    setComposerOpen(false);
    if (nearbyPenguin && nearbyPenguin.distance < 0.22) {
      showToast(`${nearbyPenguin.penguin.name} 근처에 엽서를 놓았어요. 만남이 시작됐어요.`);
    } else {
      showToast("엽서를 맡겼어요. 누군가의 펭귄이 천천히 발견할 거예요.");
    }
  }, [composerText, dropPoint, nearbyPenguin, penguinName, showToast]);

  const handleComposerKeyDown = useCallback((event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") handlePost();
  }, [handlePost]);

  const toggleReaction = useCallback((post: FeedPost) => {
    setReactions((current) => {
      const next = current[post.id] === post.reactions ? current[post.id] + 1 : Math.max(0, current[post.id] - 1);
      return { ...current, [post.id]: next };
    });
    showToast("따뜻한 반응을 보냈어요.");
  }, [showToast]);

  const copyToClipboard = useCallback(async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
    } catch {
      showToast("공유할 문장을 준비했어요. 브라우저에서 붙여넣어 주세요.");
    }
  }, [showToast]);

  const sharePost = useCallback(async (post: FeedPost) => {
    const shareText = `${post.name}의 펭귄 엽서\n“${post.message}”\n\nPENGUINPOST · #slowpenguin`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "PENGUINPOST", text: shareText, url: window.location.href });
        showToast("공유 시트를 열었어요.");
      } else {
        await copyToClipboard(shareText, "공유 문장을 복사했어요.");
      }
    } catch (error) {
      if ((error as DOMException).name !== "AbortError") showToast("공유를 준비하지 못했어요.");
    }
  }, [copyToClipboard, showToast]);

  const savePenguinName = useCallback(() => {
    const nextName = penguinName.trim().slice(0, 12) || "라떼";
    setPenguinName(nextName);
    window.localStorage.setItem("slow-penguin-name", nextName);
    showToast("펭귄 이름을 기억해둘게요.");
  }, [penguinName, showToast]);

  const storyText = storyPost ? `${storyPost.name}의 오늘\n“${storyPost.message}”` : "";

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="topbar-leading">
          <button className="mobile-menu-button" type="button" aria-label="메뉴 열기" onClick={() => setMobileMenuOpen((current) => !current)}>
            <Menu size={20} />
          </button>
          <a className="brand" href="#map" aria-label="PENGUINPOST 홈">
            <span className="brand-avatar"><img src="/penguin-realistic.png" alt="" /></span>
            <span className="brand-wordmark">PENGUIN<span>POST</span></span>
          </a>
        </div>
        <div className="topbar-center">
          <span className="live-dot" />
            <span>남극 킹조지섬 · 18마리 이동 중</span>
        </div>
        <div className="topbar-actions">
          <button className="icon-button quiet" type="button" aria-label="도움말" onClick={() => showToast("펭귄은 실제 남극 지도 위를 천천히 이동해요.")}><CircleHelp size={18} /></button>
          <button className="icon-button quiet notification-button" type="button" aria-label="알림" onClick={() => showToast("새로운 만남 알림은 아직 조용히 도착하는 중이에요.")}><Bell size={18} /><span /></button>
          <button className="profile-chip" type="button" onClick={() => document.getElementById("penguin-name")?.focus()}>
            <PenguinAvatar penguin={{ id: "you", avatarColor: "#f07d56", initials: "ME" }} small />
            <span>{penguinName}</span>
            <ChevronDown size={14} />
          </button>
        </div>
      </header>

      <div className={`workspace ${mobileMenuOpen ? "menu-open" : ""}`}>
        <aside className="left-rail" aria-label="주 메뉴">
          <div className="rail-section rail-primary">
            <p className="eyebrow">YOUR SLOW SPACE</p>
            <nav className="main-nav">
              <button className="nav-item active" type="button" onClick={() => document.getElementById("map")?.scrollIntoView({ behavior: "smooth" })}>
                <MapIcon size={18} /><span>빙하 지도</span><span className="nav-count">18</span>
              </button>
              <button className="nav-item" type="button" onClick={() => document.getElementById("relay")?.scrollIntoView({ behavior: "smooth" })}>
                <MessageCircle size={18} /><span>오늘의 릴레이</span><span className="nav-count soft">4</span>
              </button>
              <button className="nav-item" type="button" onClick={openComposer}>
                <PenLine size={18} /><span>엽서 맡기기</span>
              </button>
            </nav>
          </div>
          <div className="rail-section">
            <p className="eyebrow">MY PENGUIN</p>
            <nav className="main-nav">
              <button className="nav-item" type="button" onClick={() => document.getElementById("my-penguin")?.scrollIntoView({ behavior: "smooth" })}>
                <Bookmark size={18} /><span>보관한 문장</span>
              </button>
              <button className="nav-item" type="button" onClick={() => showToast("느린 알림 설정은 다음 업데이트에서 열려요.")}>
                <Settings2 size={18} /><span>느린 설정</span>
              </button>
            </nav>
          </div>
          <div className="rail-spacer" />
          <div className="relay-mini-card">
            <span className="relay-mini-icon"><Radio size={17} /></span>
            <div><strong>조용한 릴레이</strong><span>이번 주 6번 이어짐</span></div>
            <ArrowUpRight size={16} />
          </div>
          <p className="rail-footer">PENGUINPOST · 0.1 beta</p>
        </aside>

        <section className="map-column" id="map">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">LIVE MAP · {dateLabel}</p>
              <h1>오늘의 느린 만남</h1>
            </div>
            <div className="map-mode-pill"><Wind size={15} /> 느린 모드 <span>ON</span></div>
          </div>

          <div className="map-card">
            <div ref={mapNodeRef} className="real-map" aria-label="남극 킹조지섬 주변 펭귄 이동 지도" />
            <div className="map-surface-overlay" />
            <div className="map-headline-card">
              <div className="map-headline-top"><span className="live-label"><span className="live-dot" /> LIVE</span><span>12초마다 한 걸음 · 데모</span></div>
              <strong>지금, <em>남극</em> 위에<br />작은 만남이 쌓이고 있어요.</strong>
              <p>펭귄을 누르면 그들이 남긴 한 줄을 볼 수 있어요.</p>
            </div>
            <div className="map-control-stack">
              <button className="map-control" type="button" aria-label="남극 펭귄 지도 중심으로 이동" onClick={centerOnAntarctica}><Crosshair size={18} /></button>
              <button className="map-control" type="button" aria-label="지도 레이어" onClick={() => showToast("산책로 레이어를 준비 중이에요.")}><Layers3 size={18} /></button>
            </div>
            <div className="map-bottom-tools">
              <div className="map-legend"><span className="legend-pulse" /> 빙하 위를 걷고 있어요 <span className="legend-divider" /> <MapPin size={14} /> 클릭해서 엽서 위치 선택</div>
              <button className="map-cta" type="button" onClick={openComposer}><Plus size={17} /> 엽서 맡기기</button>
            </div>
            {!mapReady && <div className="map-loading"><span className="loading-spinner" /> 실제 지도를 불러오는 중…</div>}
            <div className="map-attribution">© OpenStreetMap contributors</div>
          </div>

          <div className="map-underbar">
            <div className="map-underbar-stat"><span className="stat-orb blue" /><span><strong>18</strong>마리 이동 중</span></div>
            <div className="map-underbar-stat"><span className="stat-orb coral" /><span><strong>42</strong>개의 문장</span></div>
            <div className="map-underbar-stat"><span className="stat-orb lilac" /><span><strong>6</strong>번 이어진 릴레이</span></div>
            <button className="text-button" type="button" onClick={() => showToast("남극반도의 다른 빙하도 천천히 열릴 예정이에요.")}>지역 더 보기 <ChevronRight size={15} /></button>
          </div>
        </section>

        <aside className="right-rail">
          <section className="field-note-card">
            <div className="field-note-image"><img src="/antarctica-penguin-hero.png" alt="남극 해빙 위를 걷는 실사풍 펭귄" /></div>
            <div className="field-note-copy"><p className="eyebrow">FIELD NOTE · 01</p><strong>King George Island</strong><span>남극반도 · 오늘의 이동 기록</span></div>
          </section>
          <section className="panel-card my-penguin-card" id="my-penguin">
            <div className="panel-card-header"><div><p className="eyebrow">MY PENGUIN</p><h2>내 펭귄</h2></div><button className="icon-button" type="button" aria-label="내 펭귄 설정" onClick={() => document.getElementById("penguin-name")?.focus()}><MoreHorizontal size={18} /></button></div>
            <div className="my-penguin-body">
              <div className="large-avatar-wrap"><span className="avatar-aura" /><img src="/penguin-realistic.png" alt={`내 펭귄 ${penguinName}`} /></div>
              <div className="identity-block"><div className="identity-name-row"><input id="penguin-name" aria-label="펭귄 이름" value={penguinName} maxLength={12} onChange={(event) => setPenguinName(event.target.value)} onBlur={savePenguinName} /><button className="tiny-save" type="button" onClick={savePenguinName}><Check size={13} /></button></div><span>@{penguinName.toLowerCase().replace(/\s+/g, "") || "latte"} · 오늘의 산책가</span></div>
            </div>
            <div className="energy-row"><div className="energy-label"><span>오늘의 걸음</span><strong>38%</strong></div><div className="energy-track"><span style={{ width: "38%" }} /></div><p>조금 쉬었다가 2시간 뒤 다시 걸어요.</p></div>
            <div className="mini-stat-grid"><div><strong>14</strong><span>맡긴 엽서</span></div><div><strong>06</strong><span>만난 펭귄</span></div><div><strong>03</strong><span>이어진 날</span></div></div>
          </section>

          <section className="mission-card">
            <div className="mission-glow" />
            <div className="mission-top"><span className="mission-icon"><Sparkles size={15} /></span><span>오늘의 작은 미션</span><span className="mission-streak"><Star size={13} fill="currentColor" /> 3일</span></div>
            <h3>낯선 펭귄에게<br /><em>따뜻한 반응</em> 하나 보내기</h3>
            <div className="mission-progress"><span style={{ width: "66%" }} /></div><div className="mission-bottom"><span>2 / 3 완료</span><button type="button" onClick={() => showToast("지도에서 마음에 드는 문장을 찾아보세요.")}>찾아보기 <ArrowUpRight size={14} /></button></div>
          </section>

          <section className="relay-card" id="relay">
            <div className="panel-card-header"><div><p className="eyebrow">SLOW RELAY</p><h2>오늘의 릴레이</h2></div><button className="icon-button" type="button" aria-label="릴레이 더보기" onClick={() => showToast("릴레이는 하루에 한 번씩 천천히 갱신돼요.")}><MoreHorizontal size={18} /></button></div>
            <div className="relay-route"><span className="route-node active" /><span className="route-line" /><span className="route-node" /><span className="route-line short" /><span className="route-node" /><span className="route-label">6명이 이어가는 중</span></div>
            <p className="relay-copy">“조용한 곳에도 이야기는<br />도착한다.”</p>
            <div className="relay-people"><div className="people-stack"><PenguinAvatar penguin={SEED_PENGUINS[0]} small /><PenguinAvatar penguin={SEED_PENGUINS[1]} small /><PenguinAvatar penguin={SEED_PENGUINS[2]} small /><span className="avatar avatar-more">+3</span></div><button className="relay-link" type="button" onClick={() => copyToClipboard("PENGUINPOST · 오늘의 릴레이에 초대해요. #slowpenguin", "릴레이 초대 문장을 복사했어요.")}>친구 초대 <ArrowUpRight size={14} /></button></div>
          </section>
        </aside>
      </div>

      <section className="feed-section" id="feed">
        <div className="feed-heading"><div><p className="eyebrow">POSTCARDS IN MOTION</p><h2>지금 도착한 문장</h2></div><div className="feed-heading-actions"><span className="feed-filter"><Compass size={15} /> 내 주변 <ChevronDown size={14} /></span><button className="text-button" type="button" onClick={() => showToast("새 문장은 펭귄이 발견하는 순서대로 도착해요.")}>전체 보기 <ArrowUpRight size={15} /></button></div></div>
        <div className="feed-grid">
          {posts.slice(0, 4).map((post) => (
            <article className={`feed-post ${selectedId === post.id ? "selected" : ""}`} key={post.id} onClick={() => focusPenguin(post)}>
              <div className="feed-post-top"><div className="feed-author"><PenguinAvatar penguin={post} small /><div><strong>{post.name}</strong><span>{post.handle}</span></div></div><button className="icon-button quiet" type="button" aria-label={`${post.name}의 엽서 더보기`} onClick={(event) => { event.stopPropagation(); showToast("이 문장은 잠시 보관할 수 있어요."); }}><MoreHorizontal size={16} /></button></div>
              <p className="feed-message">{post.message}</p>
              <div className="feed-post-meta"><span><MapPin size={13} /> {post.location}</span><span>{post.when}</span></div>
              <div className="feed-post-actions"><button className={`reaction-button ${reactions[post.id] > post.reactions ? "reacted" : ""}`} type="button" onClick={(event) => { event.stopPropagation(); toggleReaction(post); }}><Heart size={15} fill={reactions[post.id] > post.reactions ? "currentColor" : "none"} /> {reactions[post.id]}</button><button className="post-action" type="button" onClick={(event) => { event.stopPropagation(); setComposerText(`${post.name}에게, `); setComposerOpen(true); }}><MessageCircle size={15} /> 답장</button><button className="post-action share-action" type="button" onClick={(event) => { event.stopPropagation(); setStoryPost(post); }}><Share2 size={15} /> 스토리</button></div>
            </article>
          ))}
        </div>
        <div className="feed-note"><span className="note-line" /><span><Timer size={15} /> 문장은 서두르지 않아요. 펭귄이 만나는 순간까지 잠시 맡겨두세요.</span><span className="note-line" /></div>
      </section>

      <nav className="mobile-tabs" aria-label="모바일 메뉴">
        <button className="mobile-tab active" type="button" onClick={() => document.getElementById("map")?.scrollIntoView({ behavior: "smooth" })}><MapIcon size={18} /><span>지도</span></button>
        <button className="mobile-tab" type="button" onClick={() => document.getElementById("feed")?.scrollIntoView({ behavior: "smooth" })}><MessageCircle size={18} /><span>문장</span></button>
        <button className="mobile-tab create" type="button" onClick={openComposer}><span><Plus size={20} /></span><span>엽서</span></button>
        <button className="mobile-tab" type="button" onClick={() => document.getElementById("my-penguin")?.scrollIntoView({ behavior: "smooth" })}><span className="tab-avatar"><img src="/penguin-realistic.png" alt="" /></span><span>내 펭귄</span></button>
      </nav>

      {composerOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setComposerOpen(false)}>
          <section className="composer-modal" role="dialog" aria-modal="true" aria-labelledby="composer-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-top"><div><p className="eyebrow">LEAVE A NOTE</p><h2 id="composer-title">펭귄에게 한 줄 맡기기</h2></div><button className="icon-button" type="button" aria-label="닫기" onClick={() => setComposerOpen(false)}><X size={20} /></button></div>
            <p className="modal-description">이 문장은 지도 위를 천천히 걸어요. 누군가의 펭귄이 우연히 발견하면 작은 만남이 시작돼요.</p>
            <div className="composer-location"><MapPin size={16} /><span>선택한 남극 위치</span><strong>{dropPoint[0].toFixed(3)}, {dropPoint[1].toFixed(3)}</strong>{nearbyPenguin && nearbyPenguin.distance < 0.7 && <span className="nearby-hint">{nearbyPenguin.penguin.name}와 {Math.max(40, Math.round(nearbyPenguin.distance * 1000))}m</span>}<button type="button" onClick={() => { setComposerOpen(false); showToast("남극 지도에서 엽서 위치를 눌러 골라보세요."); }}>지도에서 고르기</button></div>
            <textarea autoFocus value={composerText} maxLength={120} onChange={(event) => setComposerText(event.target.value)} onKeyDown={handleComposerKeyDown} placeholder="지금 마음에 남아 있는 짧은 문장…" aria-label="맡길 문장" />
            <div className="quick-message-row">{QUICK_MESSAGES.map((message) => <button key={message} type="button" onClick={() => setComposerText(message)}>{message}</button>)}</div>
            <div className="composer-bottom"><span>{composerText.length} / 120 · Ctrl + Enter로 보내기</span><button className="primary-button" type="button" onClick={handlePost}><Send size={16} /> 천천히 보내기</button></div>
          </section>
        </div>
      )}

      {storyPost && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setStoryPost(null)}>
          <section className="story-modal" role="dialog" aria-modal="true" aria-labelledby="story-title" onMouseDown={(event) => event.stopPropagation()}>
            <div className="modal-top"><div><p className="eyebrow">SHARE A SLOW MOMENT</p><h2 id="story-title">오늘의 만남을 건네기</h2></div><button className="icon-button" type="button" aria-label="닫기" onClick={() => setStoryPost(null)}><X size={20} /></button></div>
            <div className="story-card"><div className="story-card-top"><span className="brand-wordmark">PENGUIN<span>POST</span></span><span>오늘의 빙하 일지</span></div><div className="story-card-art"><img src="/antarctica-penguin-hero.png" alt="" /><span className="story-spark">✦</span></div><div className="story-card-quote">“{storyPost.message}”</div><div className="story-card-footer"><span>{storyPost.name} · {storyPost.location}</span><strong>#slowpenguin</strong></div></div>
            <p className="modal-description">느린 만남은 스크린샷 한 장으로도 충분히 이어져요. 인스타그램 스토리나 레딧에 공유해보세요.</p>
            <div className="story-actions"><button className="secondary-button" type="button" onClick={() => copyToClipboard(storyText + "\n\nPENGUINPOST · #slowpenguin", "스토리 문장을 복사했어요.")}><Bookmark size={16} /> 문장 복사</button><button className="primary-button" type="button" onClick={() => void sharePost(storyPost)}><Share2 size={16} /> 스토리로 공유</button></div>
          </section>
        </div>
      )}

      {toast && <div className="toast" role="status"><Check size={16} /> {toast}</div>}
    </main>
  );
}
