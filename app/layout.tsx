import "./globals.css";

export const metadata = {
  title: "PENGUINPOST — 느린 만남의 지도",
  description:
    "실제 지도 위를 천천히 걷는 펭귄에게 한 줄을 맡겨보세요. 만남은 우연히, 소통은 오래.",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL("https://slow-penguin.gyeummryeong.chatgpt.site"),
  openGraph: {
    title: "PENGUINPOST — 느린 만남의 지도",
    description: "Meet slow. Leave a note.",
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
    title: "PENGUINPOST — 느린 만남의 지도",
    description: "Meet slow. Leave a note.",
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
