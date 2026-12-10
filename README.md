# Recall — Flashcard Study

**Live demo:** https://ariful1slamarif.github.io/recall-flashcards/

A small, responsive flashcard quiz app for focused study. It starts with a sample deck about design basics and lets you create your own decks and cards.

## Run it

Open `index.html` in a modern browser. There is no build step or package installation.

## Features

- Reveal and hide card answers, and move through cards with Previous and Next.
- Mark cards as mastered or add them to your review list.
- Add, edit, and delete flashcards. Use the Edit control on a card.
- Create decks and shuffle a deck.
- See session progress at a glance.
- Keep decks and progress in browser local storage.
- Use the Space key to reveal an answer and the arrow keys to navigate.
- Adapt to mobile screens and respect reduced-motion preferences.

All content is stored in this browser on this device. Clearing browser site data removes saved decks and progress.

## Project files

- `index.html`: page structure
- `styles.css`: layout, card flip animation and responsive styles
- `app.js`: decks, cards, progress tracking, keyboard shortcuts and local storage

## Deployment

Every push to `main` publishes the site to GitHub Pages through `.github/workflows/static.yml`. The repository is configured to publish with GitHub Actions. Push changes to `main` to trigger a new deployment.
