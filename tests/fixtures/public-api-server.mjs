import { createServer } from "node:http";

const categories = [
  ["actualites", "Actualités ESTM", "#1D4ED8"],
  ["vie", "Vie étudiante", "#BE123C"],
  ["tech", "Technologie", "#0F766E"],
  ["management", "Management & entrepreneuriat", "#7C3AED"],
  ["projets", "Projets étudiants", "#B45309"],
  ["carrieres", "Carrières & stages", "#0369A1"],
  ["evenements", "Événements", "#C2410C"],
  ["ressources", "Ressources & conseils", "#4D7C0F"],
].map(([code, name, color_hex], index) => ({
  id: index + 1,
  code,
  name,
  color_hex,
  sort_order: index + 1,
}));

function topic(id) {
  return {
    id,
    title: `Fixture E2E sujet ${id}`,
    body: "Contenu fictif fourni uniquement par le serveur de test local.",
    category: categories[0],
    author: { id: 99, username: "test-author", display_name: "Auteur fixture E2E" },
    created_at: "2026-12-01T10:00:00Z",
    updated_at: "2026-12-02T10:00:00Z",
  };
}

function send(response, status, value) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(value));
}

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", "http://127.0.0.1:3999");
  if (request.method !== "GET") return send(response, 405, {});
  if (url.pathname === "/") return send(response, 200, { fixture: "e2e-only" });
  if (url.pathname === "/api/v1/categories") return send(response, 200, categories);
  if (url.pathname === "/api/v1/topics") {
    const offset = Number(url.searchParams.get("offset") ?? 0);
    if (offset === 60) return send(response, 503, { detail: "fixture internal failure" });
    const items = offset === 40
      ? []
      : Array.from({ length: 21 }, (_, index) => topic(offset + index + 1));
    const payload = {
      items,
      offset,
      limit: Number(url.searchParams.get("limit") ?? 0),
    };
    if (offset === 80) {
      return setTimeout(() => send(response, 200, payload), 350);
    }
    return send(response, 200, payload);
  }
  const detail = url.pathname.match(/^\/api\/v1\/topics\/(\d+)$/);
  if (detail) {
    const id = Number(detail[1]);
    if (id === 999) return send(response, 404, { detail: "not found fixture" });
    if (id === 998) return send(response, 503, { detail: "fixture internal failure" });
    if (id === 996) {
      return setTimeout(() => send(response, 200, topic(id)), 500);
    }
    return send(response, 200, topic(id));
  }
  const comments = url.pathname.match(/^\/api\/v1\/topics\/(\d+)\/comments$/);
  if (comments) {
    if (Number(comments[1]) === 997) {
      return send(response, 503, { detail: "fixture internal failure" });
    }
    return send(response, 200, Number(comments[1]) === 1 ? [] : [{
      id: 501,
      topic_id: Number(comments[1]),
      parent_id: null,
      body: "Commentaire fictif fourni par la fixture E2E.",
      author: { id: 100, username: "test-commenter", display_name: "Commentateur fixture E2E" },
      created_at: "2026-12-03T10:00:00Z",
    }]);
  }
  return send(response, 404, { detail: "unknown fixture endpoint" });
});

server.listen(3999, "127.0.0.1");
