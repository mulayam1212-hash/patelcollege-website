# Patel College website: ready-to-host copy

Built on 25 December 2026 from the preview "Patel College website".

This folder is the whole site. It is plain HTML, CSS and JavaScript with no build step,
so it runs on any web host: upload the folder's contents as they are, with index.html at the top.

- index.html, style.css, app.js: the page, its styles and its interactions
- assets/: the building photograph (a large copy and a lighter copy for phones), the share image and the icons
- fonts/: Khand, Hanken Grotesk, Kalam and Work Sans, served from the site itself
- about.html, academics.html, admissions.html, contact.html: one-line pages that send visitors of the
  four old Wix pages to the matching part of the new page
- 404.html: shown for any other address that does not exist
- robots.txt and .nojekyll: small files some hosts look for

The address https://www.patelcollege.org is written into index.html in five places (the canonical link, og:url, og:image
and twice in the JSON-LD block). If the site goes live at a different address, change those five.

Nothing here collects or stores visitor data. The document checklist is remembered in the visitor's
own browser, and the admission letter is sent from the visitor's own email or messages app.
