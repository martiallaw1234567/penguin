import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "app.slowpenguin.mobile",
  appName: "Slow Penguin",
  webDir: "dist/client",
  server: {
    androidScheme: "https",
  },
};

export default config;
