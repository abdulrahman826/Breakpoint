import { runtime } from "./runtime";
import { el, esc } from "../ui";
import { user } from "../history";
async function launch() {
  const catalog = window.catalog;
  if (catalog.length > 1) {
    const selected = catalog.find(
      (m) => m.id === new URLSearchParams(location.search).get("machine"),
    );
    if (!selected) {
      document.title = "Learning library · Breakpoint";
      document.body.className = "library";
      el("bar").innerHTML =
        '<b class="brand">BREAKPOINT</b><div class="right"><a href="guide.html" target="_blank" rel="noopener">How to use</a><a href="index.html?classic">Classic workbench</a></div>';
      const p = user();
      el("workspace").innerHTML =
        '<div class="shelf"><div class="eyebrow">LEARNING LIBRARY · ' +
        esc(p.name) +
        '</div><h1>Choose a machine</h1><p>Learn the principles, practise with help, investigate a fault or take a ten-question assessment.</p><div class="tiles">' +
        catalog
          .map((m) => {
            const l = p.lessons?.[m.id];
            const status =
              p.current?.machine === m.id
                ? "Resume diagnosis"
                : l?.draft
                  ? "Resume assessment"
                  : l?.assignment !== undefined
                    ? "Assigned activity"
                    : l?.completed
                      ? "Lesson complete"
                      : l?.page
                        ? "Continue lesson"
                        : "Start learning";
            return (
              '<a href="study.html?machine=' +
              m.id +
              '"><img src="views/' +
              (m.id === "motor" ? "study-motor" : m.id) +
              '.png" alt="" loading="lazy"><small>' +
              esc(m.domain) +
              "</small><h3>" +
              esc(m.name) +
              "</h3><b>" +
              status +
              " →</b></a>"
            );
          })
          .join("") +
        "</div></div>";
      return;
    }
    catalog.splice(catalog.indexOf(selected), 1);
    catalog.unshift(selected);
    document.title = selected.name + " · Breakpoint";
    el("stage").setAttribute("aria-label", selected.name + " workbench");
    el("model").setAttribute(
      "aria-label",
      selected.name + ". Drag to rotate. Use the zoom controls to inspect.",
    );
  }
  runtime.scene =
    catalog[0].id === "gearbox"
      ? await import("../gearbox/scene")
      : await (await import("./viewer")).createScene(catalog[0]);
  await import("../gearbox/app");
}
launch().catch((e) => {
  console.error(e);
  el("home").textContent =
    "Course unavailable. Extract the complete application and reopen it.";
});
