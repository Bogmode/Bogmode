export default function manifest() {
  return {
    name: "БОГMODE",
    short_name: "БОГMODE",
    description: "Drone Shepherd, a game about running drones. Agents, an app for running AI agents.",
    start_url: "/",
    display: "standalone",
    background_color: "#131317",
    theme_color: "#131317",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
