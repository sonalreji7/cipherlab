import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CipherLab: Can You Break It?",
    short_name: "CipherLab",
    description:
      "Interactive MCA-level cryptography laboratory connecting number theory, algorithms, and cybersecurity.",
    start_url: "/",
    display: "standalone",
    background_color: "#060a10",
    theme_color: "#060a10",
    icons: [
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
