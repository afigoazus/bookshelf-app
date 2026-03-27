# 📚 Bookshelf App

A simple bookshelf management web application built as a final submission for the **Belajar Membuat Front-End Web untuk Pemula** course on [Dicoding](https://www.dicoding.com).

---

## 🛠️ Tech Stack

| Technology | Description |
|---|---|
| HTML5 | Page structure and semantic markup |
| CSS3 | Styling and layout |
| JavaScript (Vanilla) | Application logic and DOM manipulation |
| localStorage | Client-side data persistence |

No frameworks or external libraries were used in this project.

---

## ✨ Features

### Core Features
- **Add Book** — Add a new book with title, author, year, and reading status
- **Two Bookshelves** — Books are separated into two shelves:
  - *Belum selesai dibaca* (Not yet finished reading)
  - *Selesai dibaca* (Finished reading)
- **Move Book** — Move books between shelves based on reading status
- **Delete Book** — Remove a book permanently from the shelf
- **Data Persistence** — All book data is saved to localStorage and persists after page reload

### Optional Features
- **Search Book** — Search books by title in real-time; clears search to show all books again
- **Edit Book** — Edit existing book data (title, author, year, reading status) directly from the shelf

---

## 📁 Project Structure

```
bookshelf-app/
├── index.html    # Main HTML page
├── style.css     # Stylesheet
├── main.js       # Application logic
└── README.md     # Project documentation
```

---

## 📦 Book Data Structure

Each book is stored as a JavaScript object with the following structure:

```js
{
  id: number,         // Auto-generated unique timestamp
  title: string,      // Book title
  author: string,     // Book author
  year: number,       // Publication year
  isComplete: boolean // Reading status
}
```

---

## 🚀 How to Run

Since this project uses only plain HTML, CSS, and JavaScript, no installation or build step is required.

1. Clone or download this repository
2. Open `index.html` in your browser

---

## 📋 Submission Requirements

This project fulfills all mandatory and optional criteria:

| Criteria | Status |
|---|---|
| localStorage as data storage | ✅ |
| Add new book | ✅ |
| Two bookshelves | ✅ |
| Move book between shelves | ✅ |
| Delete book | ✅ |
| Search book by title *(optional)* | ✅ |
| Edit book data *(optional)* | ✅ |
