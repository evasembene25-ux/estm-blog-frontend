import styles from "./icon.module.css";

const paths = {
  home: "M3 11 12 4l9 7M5 10v10h14V10",
  grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  info: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16 16l4 4",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 20c1-4 4-5 7-5s6 1 7 5",
  pen: "M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3",
  book: "M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14",
  code: "M9 7l-5 5 5 5M15 7l5 5-5 5",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5",
  briefcase: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  megaphone: "M4 10v4h4l9 5V5l-9 5zM8 14l1 5h3",
  rocket: "M12 3c4 3 5 8 3 13H9c-2-5-1-10 3-13zM9 14l-3 4h4M15 14l3 4h-4M12 9h.01",
  chart: "M4 20V4M4 20h16M8 16v-4M13 16V8M18 16v-6",
};

export type IconName = keyof typeof paths;

// Icônes décoratives : le texte voisin porte toujours l’information.
export function Icon({ name, large = false }: { name: IconName; large?: boolean }) {
  return (
    <svg aria-hidden="true" className={large ? styles.large : styles.icon} focusable="false" viewBox="0 0 24 24">
      <path d={paths[name]} />
    </svg>
  );
}

export function categoryIcon(categoryName: string): IconName {
  const name = categoryName.toLowerCase();
  if (name.includes("actualit")) return "megaphone";
  if (name.includes("vie")) return "cap";
  if (name.includes("techno")) return "code";
  if (name.includes("management")) return "chart";
  if (name.includes("projet")) return "rocket";
  if (name.includes("carri")) return "briefcase";
  if (name.includes("nement")) return "calendar";
  return "book";
}
