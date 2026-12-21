# JSON-Driven Personal Portfolio

**Author:** Jhon Lloyd S. Dagoy, Section DTLM1, Caraga State University
**Course project:** IT 110 Final Project

- **Repository:** https://github.com/your-username/your-repo-name
- **Live site:** https://your-username.github.io/your-repo-name/

## Description

A personal portfolio website whose content comes entirely from one JSON file. `data/portfolio.json` holds my profile, skills, education, projects and social links. `js/script.js` fetches the file and builds every section in the page, so adding a project or skill only means editing the JSON. The site is hosted on GitHub Pages.

## Technologies

- HTML5 (semantic structure: header, nav, main, section, article, footer)
- CSS3 (custom properties, Flexbox, Grid, media queries)
- Vanilla JavaScript (fetch, DOM manipulation, array methods, error handling)
- JSON (static data source)
- GitHub and GitHub Pages (version control and hosting)

No frameworks or libraries are used. Fonts (Instrument Serif, Hanken Grotesk, JetBrains Mono) are loaded from Google Fonts.

## Features

- All portfolio content loaded from `data/portfolio.json` with `fetch()`, with a response check, `response.json()` parsing and `try/catch` error handling
- Loading message while the data loads and a visible error message if it fails
- Sections for Home, About, Skills, Projects, Education and Contact, each rendered from JSON arrays and objects, plus a generated footer
- Interactive features beyond JSON loading:
  1. Dark and light mode toggle (remembers the choice)
  2. Project filter built from the categories found in the JSON
  3. Mobile menu button for small screens
  4. Active navigation highlight for the current section
  5. Left and right arrow keys move between sections
- Responsive layout for desktop, tablet and mobile, with visible keyboard focus styles and descriptive image alt text

## Project structure

```
Dagoy_JhonLloyd_DTLM1/
├── index.html
├── README.md
├── data/portfolio.json
├── css/style.css
├── js/script.js
├── images/ (profile.jpg, project1.jpg, project2.jpg, project3.jpg)
└── screenshots/ (desktop.png, mobile.png)
```

## Run it locally

The page uses `fetch()`, so it must be opened through a web server, not by double-clicking `index.html`. Use the VS Code Live Server extension, or run `python3 -m http.server 5500` inside the project folder and open `http://localhost:5500`.

## Add a project (the JSON test)

Open `data/portfolio.json`, add an object to the `projects` array with `title`, `description`, `image`, `technologies` (array) and `link` (and optionally `category`, `year`, `imageAlt`), save, and refresh. The new project appears without changing `index.html` or `script.js`. Skills, education and social links work the same way.

## Screenshots

Desktop view:

![Desktop view of the deployed portfolio](screenshots/desktop.png)

Mobile view:

![Mobile view of the deployed portfolio](screenshots/mobile.png)

## Acknowledgments

- Fonts from Google Fonts.
- I built this project with AI assistance (Claude, by Anthropic) and reviewed the code so that I can explain how it works.
