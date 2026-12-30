# Foodieland. — Front-End Assignment (Even Folder)

Responsive multi-page culinary & recipe website built with semantic **HTML5**, **CSS3**, and **Bootstrap 5.3.3**, faithfully implementing the **Cooking Template by Flowbase.co** Figma design.

## Pages Included

1. **`index.html` (Home Page)** — Sticky navigation bar, *Spicy delicious chicken wings* Featured Recipe hero with circular *Handpicked Recipes* seal, interactive 6-category filter strip, 3×3 *Simple and tasty recipes* grid (including promotional healthy food card), *Everyone can be a chef* banner, 4-card `@foodieland` Instagram feed, 8-card *Try this delicious recipe* grid, newsletter subscription card, and footer.
2. **`recipe-details.html` (Recipe Details Page)** — *Health Japanese Fried Rice* header with author/prep/cook metadata, print & share actions, video preview modal (`<dialog>`), *Nutrition Information* card, interactive ingredient & direction checklists, *Other Recipe* sidebar, newsletter subscription card, and recommended recipes.
3. **`blog.html` (Blog & Article List Page)** — Live article search bar (`<search>`), 6 blog article cards with author metadata, *Tasty Recipes* sidebar, promotional card, interactive pagination, and newsletter subscription card.
4. **`blog-post.html` (Blog Post Page)** — *Full Guide to Becoming a Professional Chef* article layout with full-width cover image, Q&A editorial typography, styled pull-quote, sticky social share column, newsletter subscription card, and recommended recipes.
5. **`contact.html` (Contact Page)** — Chef portrait visual alongside a 2-column accessible Bootstrap 5 contact form (`NAME`, `EMAIL ADDRESS`, `SUBJECT`, `ENQUIRY TYPE`, `MESSAGES`) with post-interaction validation, newsletter subscription card, and recommended recipes.

## Project Structure

```text
foodieland/
├── index.html
├── recipe-details.html
├── blog.html
├── blog-post.html
├── contact.html
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   └── main.js
    ├── images/          # Optimized assets extracted from the Figma template
    └── vendor/
        └── bootstrap/   # Local Bootstrap 5.3.3 CSS & JS bundle (works offline)
```

## Running Locally

Open `index.html` directly in any modern browser, or serve the folder over HTTP:

```bash
python3 -m http.server 8080
```
