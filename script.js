const DATA_FILES = [
  "profile",
  "news",
  "research",
  "publications",
  "projects",
  "education",
  "experience",
  "awards",
  "skills"
];

const $ = (selector, root = document) => root.querySelector(selector);
const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};
const svgElement = (name, attributes = {}) => {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
};

function makeSocialIcon(label) {
  const icon = svgElement("svg", {
    class: `social-icon social-icon-${label.toLowerCase().replaceAll(" ", "-")}`,
    viewBox: "0 0 24 24",
    "aria-hidden": "true",
    focusable: "false"
  });

  if (label === "Google Scholar") {
    icon.append(svgElement("path", {
      d: "M2 9 12 3l10 6-10 6L2 9Zm4 3.3v4.1c3.6 2.4 8.4 2.4 12 0v-4.1l-6 3.6-6-3.6Z",
      fill: "#4285f4"
    }));
  } else if (label === "ORCID") {
    icon.append(svgElement("circle", { cx: "12", cy: "12", r: "11", fill: "#a6ce39" }));
    const text = svgElement("text", {
      x: "12",
      y: "16",
      "text-anchor": "middle",
      "font-family": "Arial, sans-serif",
      "font-size": "11",
      "font-weight": "700",
      fill: "#fff"
    });
    text.textContent = "iD";
    icon.append(text);
  } else if (label === "GitHub") {
    icon.append(svgElement("path", {
      d: "M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.52-3.8-1.52-.5-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.64 1.23 3.28.94.1-.73.39-1.23.71-1.51-2.5-.28-5.13-1.25-5.13-5.57 0-1.23.44-2.24 1.16-3.03-.12-.28-.5-1.43.1-2.98 0 0 .95-.3 3.1 1.16a10.7 10.7 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.55.23 2.7.11 2.98.72.79 1.15 1.8 1.15 3.03 0 4.33-2.63 5.29-5.14 5.56.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.78.54A11.2 11.2 0 0 0 12 .8Z",
      fill: "#24292f"
    }));
  } else if (label === "LinkedIn") {
    icon.append(svgElement("rect", { width: "24", height: "24", rx: "3", fill: "#0a66c2" }));
    const text = svgElement("text", {
      x: "12",
      y: "18",
      "text-anchor": "middle",
      "font-family": "Arial, sans-serif",
      "font-size": "17",
      "font-weight": "700",
      fill: "#fff"
    });
    text.textContent = "in";
    icon.append(text);
  }

  return icon;
}

async function loadData() {
  const pairs = await Promise.all(DATA_FILES.map(async (name) => {
    const response = await fetch(`data/${name}.json`);
    if (!response.ok) throw new Error(`Could not load data/${name}.json (${response.status}).`);
    return [name, await response.json()];
  }));
  return Object.fromEntries(pairs);
}

function renderProfile(profile) {
  $("#profile-name").textContent = profile.name;
  $("#footer-name").textContent = profile.name;
  $("#position-line").textContent = `${profile.position} · ${profile.university}`;
  $("#hero-bio").textContent = profile.biography;
  $("#hero-location").textContent = `${profile.department} · ${profile.location}`;
  const photo = $("#profile-photo");
  photo.src = profile.photo;
  photo.alt = profile.photoAlt;
  $("#interest-tags").replaceChildren(...profile.interests.map((interest) => make("span", "interest-tag", interest)));
  const email = $("#email-link");
  email.href = `mailto:${profile.email}`;
  email.textContent = profile.email;
  const makeSocialLink = (social) => {
    if (social.url) {
      const link = make("a", "social-link");
      link.append(makeSocialIcon(social.label), document.createTextNode(social.label));
      link.href = social.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      return link;
    }
    const placeholder = make("span", "social-link is-placeholder", `${social.label} · add link`);
    placeholder.setAttribute("aria-label", `${social.label} link not provided`);
    return placeholder;
  };
  $("#hero-profile-links").replaceChildren(...profile.social.map(makeSocialLink));
  const schema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.position,
    affiliation: { "@type": "Organization", name: profile.university },
    email: profile.email,
    address: { "@type": "PostalAddress", addressLocality: profile.location },
    url: "https://khanhha1005.github.io/",
    sameAs: profile.social.filter((social) => social.url).map((social) => social.url)
  };
  $("#person-schema").textContent = JSON.stringify(schema);
}

function renderNews(items) {
  $("#news-list").replaceChildren(...items.map((item) => {
    const row = make("div", "news-item");
    row.append(make("span", "news-date", item.date), make("span", "news-text", item.text));
    return row;
  }));
}

function renderResearch(research) {
  $("#research-intro").textContent = research.intro;
  $("#research-grid").replaceChildren(...research.topics.map((topic, index) => {
    const card = make("article", "research-card");
    card.append(make("span", "research-number", String(index + 1).padStart(2, "0")));
    card.append(make("h3", "", topic.title), make("p", "", topic.description));
    return card;
  }));
}

function publicationBibtex(item) {
  const lines = [
    `@${item.bibtexType}{${item.bibtexKey},`,
    `  title = {${item.title}},`,
    `  author = {${item.authors.join(" and ")}},`,
    `  year = {${item.year}},`,
    `  ${item.venueField} = {${item.venue}}${item.doi ? "," : ""}`
  ];
  if (item.doi) lines.push(`  doi = {${item.doi}}`);
  lines.push("}");
  return lines.join("\n");
}

function publicationMatches(item, query) {
  const text = [item.title, item.authors.join(" "), item.venue, item.year].join(" ").toLowerCase();
  const type = $("#type-filter").value;
  const year = $("#year-filter").value;
  return text.includes(query) && (type === "all" || item.type === type) && (year === "all" || String(item.year) === year);
}

function renderPublications(publications) {
  const yearFilter = $("#year-filter");
  const years = [...new Set(publications.map((item) => item.year))].sort((a, b) => b - a);
  yearFilter.replaceChildren(new Option("All years", "all"), ...years.map((year) => new Option(String(year), String(year))));

  const render = () => {
    const query = $("#publication-search").value.trim().toLowerCase();
    const matches = publications.filter((item) => publicationMatches(item, query));
    $("#publication-count").textContent = `${matches.length} ${matches.length === 1 ? "publication" : "publications"}`;
    const list = $("#publication-list");
    if (matches.length === 0) {
      list.replaceChildren(make("p", "empty-state", "No publications match these filters."));
      return;
    }
    list.replaceChildren(...matches.map((item) => {
      const card = make("article", "publication-card");
      const figure = make("img", "publication-figure");
      figure.src = item.image;
      figure.alt = item.imageAlt;
      figure.loading = "lazy";
      const year = make("div", "publication-year");
      year.append(document.createTextNode(item.year), make("span", "publication-kind", item.type));
      const body = make("div");
      body.append(make("h3", "publication-title", item.title));
      const authors = make("p", "publication-authors");
      item.authors.forEach((author, index) => {
        if (index) authors.append(document.createTextNode(", "));
        const name = make(author === "Cat Khanh Tran" ? "strong" : "span", "", author);
        authors.append(name);
      });
      body.append(authors, make("p", "publication-venue", item.venue));
      if (item.note) body.append(make("p", "content-note", item.note));
      const actions = make("div", "publication-actions");
      if (item.doi) {
        const doi = make("a", "small-action", "DOI");
        doi.href = `https://doi.org/${item.doi}`;
        doi.target = "_blank";
        doi.rel = "noopener noreferrer";
        actions.append(doi);
      }
      if (item.pdf) {
        const pdf = make("a", "small-action", "PDF");
        pdf.href = item.pdf;
        pdf.target = "_blank";
        pdf.rel = "noopener noreferrer";
        actions.append(pdf);
      }
      const bibtex = make("button", "small-action", "BibTeX");
      bibtex.type = "button";
      bibtex.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(publicationBibtex(item));
          bibtex.textContent = "Copied";
          window.setTimeout(() => { bibtex.textContent = "BibTeX"; }, 1400);
        } catch (error) {
          const text = publicationBibtex(item);
          window.prompt("Copy this BibTeX citation:", text);
        }
      });
      actions.append(bibtex);
      card.append(figure, year, body, actions);
      return card;
    }));
  };
  $("#publication-search").addEventListener("input", render);
  $("#type-filter").addEventListener("change", render);
  yearFilter.addEventListener("change", render);
  render();
}

function renderProjects(projects) {
  $("#project-grid").replaceChildren(...projects.map((project) => {
    const card = make("article", "project-card");
    const image = make("img", "project-image");
    image.src = project.image;
    image.alt = project.imageAlt;
    image.loading = "lazy";
    const content = make("div", "project-content");
    const meta = make("div", "project-meta");
    meta.append(make("span", "", project.category), make("span", "", project.year));
    content.append(meta, make("h3", "", project.title), make("p", "", project.description));
    if (project.github) {
      const link = make("a", "project-link", `${project.githubLabel} ↗`);
      link.href = project.github;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      content.append(link);
    }
    card.append(image, content);
    return card;
  }));
}

function renderTimeline(target, items, isExperience = false) {
  $(target).replaceChildren(...items.map((item) => {
    const entry = make("article", "timeline-item");
    entry.append(make("p", "timeline-date", item.dates), make("h3", "", isExperience ? item.role : item.degree));
    const organization = make("p", "timeline-org");
    if (isExperience && item.organizationUrl) {
      const link = make("a", "", item.organization);
      link.href = item.organizationUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      organization.append(link);
    } else {
      organization.append(document.createTextNode(isExperience ? item.organization : item.institution));
    }
    const organizationDetails = [item.employmentType, item.advisor].filter(Boolean);
    if (organizationDetails.length) {
      organization.append(document.createTextNode(` · ${organizationDetails.join(" · ")}`));
    }
    entry.append(organization);
    if (item.location) entry.append(make("p", "timeline-location", item.location));
    const details = isExperience ? item.highlights : item.details;
    if (details && details.length) {
      const list = make("ul");
      details.forEach((detail) => list.append(make("li", "", detail)));
      entry.append(list);
    }
    if (isExperience && item.links?.length) {
      const links = make("div", "timeline-links");
      item.links.forEach((itemLink) => {
        const link = make("a", "", itemLink.label);
        link.href = itemLink.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        links.append(link);
      });
      entry.append(links);
    }
    return entry;
  }));
}

function renderAwards(awards) {
  $("#awards-list").replaceChildren(...awards.map((award) => {
    const card = make("article", "award-card");
    card.append(make("span", "award-icon", "✦"));
    const content = make("div");
    content.append(make("h3", "", award.title), make("p", "", `${award.organization} · ${award.year}`));
    card.append(content);
    return card;
  }));
}

function renderSkills(groups) {
  $("#skills-grid").replaceChildren(...groups.map((group) => {
    const card = make("article", "skill-group");
    card.append(make("h3", "", group.category));
    const chips = make("div", "skill-chips");
    group.items.forEach((item) => chips.append(make("span", "skill-chip", item)));
    card.append(chips);
    return card;
  }));
}

function setupTheme() {
  const button = $(".theme-toggle");
  let saved = null;
  try { saved = localStorage.getItem("portfolio-theme"); } catch (error) { /* Storage is optional. */ }
  const preferred = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const setTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    button.title = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
    button.innerHTML = theme === "dark"
      ? '<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
      : '<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.3 8.3 0 0 1 8.9 3.8 8.4 8.4 0 1 0 20.2 15.1Z"/></svg>';
  };
  setTheme(saved || preferred);
  button.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("portfolio-theme", next); } catch (error) { /* Theme still works for this page. */ }
  });
}

function setupNavigation() {
  const toggle = $(".menu-toggle");
  const nav = $("#primary-nav");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav.classList.toggle("is-open", open);
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
  }));
}

function setupReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  elements.forEach((element) => observer.observe(element));
}

async function init() {
  setupTheme();
  setupNavigation();
  $("#current-year").textContent = String(new Date().getFullYear());
  try {
    const data = await loadData();
    renderProfile(data.profile);
    renderNews(data.news);
    renderResearch(data.research);
    renderPublications(data.publications);
    renderProjects(data.projects);
    renderTimeline("#education-list", data.education);
    renderTimeline("#experience-list", data.experience, true);
    renderAwards(data.awards);
    renderSkills(data.skills);
    setupReveal();
  } catch (error) {
    console.error("Portfolio content failed to load:", error);
    const message = make("p", "noscript-note", "Some portfolio content could not be loaded. Please try again later.");
    $("main").prepend(message);
  }
}

init();
