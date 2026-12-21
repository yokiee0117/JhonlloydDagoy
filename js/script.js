// Loads data/portfolio.json and fills the page placeholders in index.html from it.
// All text goes in with textContent (never innerHTML), so nothing in the JSON can run as script.

const DATA_URL = "data/portfolio.json";
const THEME_KEY = "portfolio-theme";

const $ = (id) => document.getElementById(id);
const pad2 = (n) => String(n).padStart(2, "0");

/** Create an element. opts: { cls, text, attrs }. children: nodes or null. */
function el(tag, opts = {}, children = []) {
  const node = document.createElement(tag);
  if (opts.cls) node.className = opts.cls;
  if (opts.text !== undefined) node.textContent = opts.text;
  if (opts.attrs) {
    for (const [key, value] of Object.entries(opts.attrs)) node.setAttribute(key, value);
  }
  for (const child of children) if (child) node.append(child);
  return node;
}

/** Only allow in-page hashes and http, https or mailto links. Returns null for anything else. */
function safeUrl(url) {
  if (typeof url !== "string") return null;
  if (url.startsWith("#")) return url;
  try {
    const parsed = new URL(url, window.location.href);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

function link(label, url) {
  const href = safeUrl(url);
  if (!href) return null;
  const a = el("a", { text: label, attrs: { href } });
  if (href.startsWith("http")) {
    a.setAttribute("target", "_blank");
    a.setAttribute("rel", "noopener noreferrer");
  }
  return a;
}

function tagList(items) {
  return el("ul", { cls: "tags" }, items.map((item) => el("li", { text: item })));
}

/** Give every panel in a container its window-bar label and a stagger index. */
function panelize(container, id) {
  [...container.children].forEach((panel, i) => {
    panel.dataset.label = `${id}_${pad2(i + 1)}`;
    panel.style.setProperty("--i", i);
  });
}

/* ---------- Feature 1: dark and light mode ---------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme-toggle").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    // Storage can be blocked; fall back to the system setting.
  }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (prefersDark ? "dark" : "light"));

  $("theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Ignore: the choice just won't be remembered.
    }
  });
}

/* ---------- Feature 2: mobile menu ---------- */

function closeMenu() {
  $("site-nav").classList.remove("open");
  $("menu-toggle").setAttribute("aria-expanded", "false");
}

function initMenu() {
  $("menu-toggle").addEventListener("click", () => {
    const open = $("site-nav").classList.toggle("open");
    $("menu-toggle").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

/* ---------- Section renderers ---------- */

function renderHero(info) {
  $("hero-name").textContent = info.name;
  $("hero-role").textContent = info.role;
  $("hero-tagline").textContent = info.tagline;
  $("hero-summary").textContent = info.summary;

  const photo = $("hero-photo");
  photo.src = info.photo;
  photo.alt = info.photoAlt || "";

  const cta = $("hero-cta");
  const target = info.cta && safeUrl(info.cta.target);
  if (target) {
    cta.textContent = info.cta.label;
    cta.href = target;
  } else {
    cta.hidden = true;
  }
}

function renderTicker(skillGroups) {
  const items = skillGroups.flatMap((g) => g.items);
  $("ticker-track").replaceChildren(...[...items, ...items].map((t) => el("span", { text: t })));
}

function renderAbout(about) {
  const body = $("about-body");
  body.replaceChildren(
    el("article", {}, [el("h3", { text: "Introduction" }), el("p", { text: about.intro })]),
    el("article", {}, [el("h3", { text: "Background" }), el("p", { text: about.background })]),
    el("article", {}, [el("h3", { text: "Interests" }), tagList(about.interests)]),
    el("article", {}, [el("h3", { text: "Goals" }), el("p", { text: about.goals })])
  );
  panelize(body, "about");
}

function renderSkills(groups) {
  const body = $("skills-body");
  body.replaceChildren(
    ...groups.map((group) =>
      el("article", { cls: "skill-group" }, [el("h3", { text: group.category }), tagList(group.items)])
    )
  );
  panelize(body, "skills");
}

function renderFindings(findings) {
  if (!findings || findings.length === 0) return null;
  const total = findings.reduce((sum, f) => sum + f.count, 0);

  const bar = el("div", { cls: "bar", attrs: { "aria-hidden": "true" } });
  const legend = el("ul", { cls: "legend" });

  for (const f of findings) {
    const sev = f.severity.toLowerCase();
    bar.append(el("span", { cls: `seg sev-${sev}`, attrs: { style: `flex: ${f.count} 1 0` } }));
    legend.append(
      el("li", {}, [
        el("span", { cls: `swatch sev-${sev}`, attrs: { "aria-hidden": "true" } }),
        el("span", { text: `${f.count} ${f.severity}` }),
      ])
    );
  }

  return el("figure", { cls: "findings", attrs: { style: "margin-inline: 0" } }, [
    bar,
    legend,
    el("figcaption", { text: `${total} findings, grouped by severity.` }),
  ]);
}

function renderProject(project) {
  const meta = el("p", { cls: "meta" }, [
    project.category ? el("span", { text: project.category }) : null,
    project.year ? el("span", { text: project.year }) : null,
  ]);

  const highlights = project.highlights?.length
    ? el("ul", { cls: "highlights" }, project.highlights.map((text) => el("li", { text })))
    : null;

  const projectLink = link("View project", project.link);

  const image = el("img", {
    cls: "project-image",
    attrs: { src: project.image, alt: project.imageAlt || "", width: "960", height: "600", loading: "lazy" },
  });

  const text = el("div", { cls: "project-text" }, [
    el("h3", { text: project.title }),
    meta,
    el("p", { text: project.description }),
    renderFindings(project.findings),
    highlights,
    project.technologies?.length ? tagList(project.technologies) : null,
    projectLink ? el("p", { cls: "links" }, [projectLink]) : null,
  ]);

  return el("article", { cls: "project" }, [image, text]);
}

/** Renders the project panels and builds the filter buttons from the categories found in the JSON. */
function renderProjects(projects) {
  const list = $("projects-body");
  const filters = $("project-filters");
  const categories = ["All", ...new Set(projects.map((p) => p.category || "Other"))];
  let active = "All";

  function draw() {
    const shown = projects.filter((p) => active === "All" || (p.category || "Other") === active);
    list.replaceChildren(...shown.map(renderProject));
    panelize(list, "projects");
    filters.querySelectorAll("button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.category === active));
    });
  }

  // Feature 3: project filter
  filters.replaceChildren(
    ...categories.map((category) => {
      const button = el("button", {
        cls: "filter",
        text: category,
        attrs: { type: "button", "data-category": category, "aria-pressed": "false" },
      });
      button.addEventListener("click", () => {
        active = category;
        draw();
      });
      return button;
    })
  );

  draw();
}

function renderEducation(records) {
  const body = $("education-body");
  body.replaceChildren(
    ...records.map((r) =>
      el("article", { cls: "school" }, [
        el("h3", { text: r.institution }),
        el("p", { cls: "program", text: r.program }),
        el("p", { cls: "unit", text: r.years }),
        el("p", { text: r.description }),
      ])
    )
  );
  panelize(body, "education");
}

function renderContact(contact, email, socialLinks) {
  const body = $("contact-body");
  const emailHref = safeUrl(`mailto:${email}`);
  const links = socialLinks.map((l) => link(l.label, l.url)).filter(Boolean);

  body.replaceChildren(
    el("article", {}, [el("h3", { text: "Say hello" }), el("p", { text: contact.intro })]),
    el("article", {}, [
      el("h3", { text: "Email" }),
      emailHref ? el("a", { cls: "contact-email", text: email, attrs: { href: emailHref } }) : null,
    ]),
    el("article", {}, [
      el("h3", { text: "Find me online" }),
      el("ul", { cls: "contact-links" }, links.map((a) => el("li", {}, [a]))),
    ])
  );
  panelize(body, "contact");
}

/* ---------- Navigation ---------- */

function renderNavigation(navigation) {
  $("nav-list").replaceChildren(
    ...navigation.map((n) => el("li", {}, [el("a", { text: n.label, attrs: { href: `#${n.id}`, "data-nav": n.id } })]))
  );

  $("door-list").replaceChildren(
    ...navigation.map((n, i) =>
      el("li", { attrs: { style: `--i:${i}` } }, [
        el("a", { cls: "door", attrs: { href: `#${n.id}`, "data-num": pad2(i + 1) } }, [
          el("span", { cls: "door-label", text: n.label }),
          el("span", { cls: "door-blurb", text: n.blurb }),
        ]),
      ])
    )
  );

  // Section headings, section numbers and the Back / Next buttons
  navigation.forEach((n, i) => {
    const heading = $(`${n.id}-title`);
    heading.textContent = n.label;
    heading.dataset.num = pad2(i + 1);

    const prev = navigation[i - 1];
    const next = navigation[i + 1];
    $(n.id).querySelector(".pager").replaceChildren(
      el("a", {
        cls: "pager-link",
        text: prev ? `Back: ${prev.label}` : "Back to start",
        attrs: { href: prev ? `#${prev.id}` : "#home" },
      }),
      el("a", {
        cls: "pager-link",
        text: next ? `Next: ${next.label}` : "Back to start",
        attrs: { href: next ? `#${next.id}` : "#home" },
      })
    );
  });
}

/** Shows one section at a time based on the URL hash. Features 4 and 5: active navigation, arrow keys. */
function setupRouter(meta, name, navigation) {
  const ids = ["home", ...navigation.map((n) => n.id)];
  const labels = Object.fromEntries(navigation.map((n) => [n.id, n.label]));
  let firstShow = true;

  function show(id) {
    const target = $(id);

    document.querySelectorAll(".scene").forEach((section) => {
      section.hidden = section !== target;
      section.classList.remove("enter");
    });

    document.body.dataset.scene = id;
    closeMenu();
    document.querySelectorAll("[data-nav]").forEach((a) => {
      if (a.dataset.nav === id) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    document.title = id === "home" ? meta.title : `${labels[id]} | ${name}`;
    window.scrollTo(0, 0);

    // Replay the entrance animation, and move keyboard focus to the new section's heading.
    void target.offsetWidth;
    target.classList.add("enter");
    if (!firstShow) target.querySelector("h1, h2")?.focus({ preventScroll: true });
    firstShow = false;
  }

  function route() {
    const id = window.location.hash.slice(1);
    show(ids.includes(id) ? id : "home");
  }

  window.addEventListener("hashchange", route);

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    if (event.target.closest("input, textarea, select")) return;
    const current = ids.indexOf(document.body.dataset.scene);
    const nextIndex = event.key === "ArrowRight" ? current + 1 : current - 1;
    if (nextIndex >= 0 && nextIndex < ids.length) window.location.hash = ids[nextIndex];
  });

  route();
}

/* ---------- Boot ---------- */

function showError(message) {
  const status = $("loading") || el("p", { cls: "status", attrs: { id: "loading" } });
  if (!status.isConnected) $("main").prepend(status);
  status.textContent = message;
  status.classList.add("error");
  status.setAttribute("role", "alert");
}

function build(data) {
  const info = data.personalInfo;
  document.querySelector('meta[name="description"]').setAttribute("content", data.meta.description);

  // Each navigation id is matched to the function that fills its section.
  const builders = {
    about: () => renderAbout(data.about),
    skills: () => renderSkills(data.skills),
    projects: () => renderProjects(data.projects),
    education: () => renderEducation(data.education),
    contact: () => renderContact(data.contact, info.email, data.socialLinks),
  };
  const navigation = data.navigation.filter((n) => builders[n.id]);

  renderHero(info);
  renderTicker(data.skills);
  renderNavigation(navigation);
  navigation.forEach((n) => builders[n.id]());

  $("brand").textContent = info.name;
  $("footer-text").textContent = `\u00A9 ${new Date().getFullYear()} ${info.name}. All rights reserved.`;

  $("loading").remove();
  setupRouter(data.meta, info.name, navigation);
}

async function init() {
  initTheme();
  initMenu();

  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
  } catch (err) {
    showError(
      "Could not load data/portfolio.json. Check that the file exists and that the page is served over http (for example VS Code Live Server or GitHub Pages)."
    );
    console.error(err);
    return;
  }

  try {
    build(data);
  } catch (err) {
    showError("The portfolio data loaded, but part of it is missing or misspelled. Check data/portfolio.json.");
    console.error(err);
  }
}

init();
