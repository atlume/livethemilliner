# livethemilliner.com

Static splash / priority-list page for The Milliner (410 Main Street, Orange NJ). Source: Claude artifact PWDeGPKydeNHM4dpPpVaXL.
- index.html (= priority.html), explore.html, story.html ("What is a milliner?" / Orange hat history), privacy.html (DRAFT for counsel), wl.js, form.css, img/
- Form storage: Google Apps Script (apps-script/apps-script.gs) -> Sheet "The Milliner - Priority List signups". Deployed Dec 2 2026 as a web app (execute as owner, access Anyone); its /exec URL is set in `window.WL_ENDPOINT` in index.html and priority.html. To change the script, update the existing deployment so the URL stays the same.
- TEST PHASE: pages carry `noindex` and robots.txt disallows all. Remove both at launch.
