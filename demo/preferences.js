"use strict";

(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "management-panel.";
  function read(name) {
    try { return localStorage.getItem(key + name); } catch { return null; }
  }
  function write(name, value) {
    try { localStorage.setItem(key + name, value); } catch {}
  }
  const validLanguage = value => ["pt-BR", "en"].includes(value);
  const requested = new URL(location.href).searchParams.get("lang");
  const saved = read("language");
  const initial = navigator.language.startsWith("pt") ? "pt-BR" : "en";
  root.lang = validLanguage(requested) ? requested : validLanguage(saved) ? saved : initial;
  if (validLanguage(requested)) {
    const clean = new URL(location.href);
    clean.searchParams.delete("lang");
    history.replaceState(null, "", clean);
    write("language", requested);
  }
  const theme = read("theme");
  root.dataset.theme = ["light", "dark"].includes(theme) ? theme : system.matches ? "dark" : "light";

  function render() {
    const pt = root.lang === "pt-BR";
    const dark = root.dataset.theme === "dark";
    const pick = (br, en) => pt ? br : en;
    for (const node of document.querySelectorAll("[data-pt]")) {
      node.dataset.en ??= node.textContent;
      node.textContent = pick(node.dataset.pt, node.dataset.en);
    }
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = pick(description.dataset.br, description.dataset.us);
    const group = document.querySelector(".preferences");
    group.setAttribute("aria-label", pick("Idioma e aparência", "Language and appearance"));
    for (const button of group.querySelectorAll("[lang]")) {
      button.setAttribute("aria-pressed", String(button.lang === root.lang));
    }
    const toggle = group.querySelector("#theme");
    toggle.querySelector("span").textContent = dark ? pick("Modo claro", "Light mode") : pick("Modo escuro", "Dark mode");
    const video = document.querySelector("video");
    if (video) {
      video.setAttribute("aria-label", pick("Demonstração de uma venda", "Sales walkthrough"));
      video.poster = "docs/media/" + pick("poster-pt.svg", "poster.jpg");
      for (const track of video.textTracks) track.mode = track.language === root.lang ? "showing" : "disabled";
    }
    const demo = document.querySelector('#try-demo');
    if (demo) demo.href = "./demo/?lang=" + root.lang;
  }

  function mount() {
    const group = document.querySelector(".preferences");
    group.innerHTML = '<button lang="pt-BR" aria-label="Português do Brasil">PT-BR</button><button lang="en" aria-label="English">EN</button><button id="theme"><svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" stroke-width="1.6"/><path fill="currentColor" d="M10 2a8 8 0 0 1 0 16Z"/></svg><span></span></button>';
    group.onclick = event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.id === "theme") {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        write("theme", root.dataset.theme);
      } else {
        write("language", button.lang);
        if (button.lang === root.lang) return;
        const url = new URL(location.href);
        url.searchParams.set("lang", button.lang);
        if (document.querySelector("#account")) {
          url.hash = "tab-" + (window.Opal?.top?.$current?.() ?? 0);
          location.replace(url);
          return;
        }

        root.lang = button.lang;
      }
      render();
    };
    render();
  }
  document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    if (validLanguage(read("language")) && root.lang !== read("language")) {
      if (document.querySelector("#account")) {
        location.reload();
        return;
      }
      root.lang = read("language");
    }
    if (read("theme")) root.dataset.theme = read("theme");
    render();
  });

})();
