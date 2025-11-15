# BookScanner

BookScanner is a tiny web app that lets you paste an ISBN and instantly see key info about the book – title, authors, cover, description, and rating (when available) – plus quick links to buy or explore reviews.

## Features

- 🔍 Look up books by ISBN using the Google Books API
- 📚 Shows title, authors, publication date, categories, and cover
- ⭐ Displays average rating & rating count when available
- 📝 Description with “Show more / Show less” toggle
- 🔗 One-click links to:

  - Google Books
  - Amazon
  - Goodreads
  - Bookshop

## Tech Stack

- React + TypeScript
- Vite (or CRA, depending on setup)
- Tailwind CSS
- Google Books API

## Getting Started

1. **Clone the repo**

   `git clone https://github.com/prachibhadauria/book-scanner.git`
   `cd book-scanner`

2. **Install dependencies**

   `npm install`
   or
   `yarn`

3. **Run the dev server**

   `npm run dev`
   or
   `yarn dev`

4. Open your browser at the URL printed in the terminal (e.g. `http://localhost:5173`).

## Usage

1. Grab the ISBN from the back cover of a book (or from an online listing).
2. Paste the ISBN into the input field.
3. Click **Lookup** to fetch details and rating (if available).
4. Use the quick links to visit Google Books, Amazon, Goodreads, or Bookshop.

## Notes

- Ratings depend on data provided by the APIs and may not exist for every ISBN.
- This project is intended for learning and experimentation; respect API usage limits and terms.

## License

MIT – feel free to fork, modify, and experiment.
