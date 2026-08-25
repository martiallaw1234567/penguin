import "ol/ol.css";
import "./globals.css";
import "./polar-map.css";

export const metadata = {
  title: "PENGUINPOST — 남극에서 키우는 느린 만남",
  description:
    "남극 킹조지섬에서 나의 펭귄을 걷게 하고, 우연한 만남과 한 줄의 릴레이를 키워보세요.",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL("https://slow-penguin.gyeummryeong.chatgpt.site"),
  openGraph: {
    title: "PENGUINPOST — 남극에서 키우는 느린 만남",
    description: "Walk your penguin. Leave a note. Meet slowly.",
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 800,
        height: 450,
        alt: "PENGUINPOST — Meet slow. Leave a note.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PENGUINPOST — 남극에서 키우는 느린 만남",
    description: "Walk your penguin. Leave a note. Meet slowly.",
    images: ["/og.png"],
  },
  icons: { icon: "/penguin-realistic.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
