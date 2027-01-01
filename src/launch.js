/* global URLSearchParams, location, document */
// Keep the classic file URL for saved profiles and older studio return links.
const query = new URLSearchParams(location.search);
if (query.has("classic") || ["#ac", "#gearbox"].includes(location.hash)) {
  for (const file of ["catalog.js", "app.js"]) {
    const script = document.createElement("script");
    script.async = false;
    script.src = file;
    document.head.append(script);
  }
} else {
  location.replace("study.html" + location.search + location.hash);
}
