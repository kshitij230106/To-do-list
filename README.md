# To-do-list
A user-friendly web application that allows users to create, view, update, and delete to-do tasks. Users can add new tasks, mark them as completed, and remove them when done. The app saves tasks so they remain even after refreshing the page, providing an easy and efficient way to manage daily activities.

# To-Do List

A minimal, responsive to-do list web app with dark mode and filters.

## How to run

Open `index.html` in your browser (double-click the file or use **File → Open**). No server required.

## Features

- **Add tasks** — Type in the input and press Enter or click **Add**
- **Complete** — Use the checkbox or click the task to mark it done (strike-through)
- **Edit** — Click the pencil icon, change the text, then press Enter or click away
- **Delete** — Click the trash icon on a task
- **Filter** — **All** / **Pending** / **Completed** tabs
- **Dark mode** — Toggle with the sun/moon button in the header
- **Stats** — Total, pending, and completed counts at the bottom
- **Persistence** — Tasks are saved in `localStorage` and survive refresh

## Files

- `index.html` — Structure and semantics
- `styles.css` — Layout, theme, animations
- `app.js` — Logic, storage, filters

## Browser support

Works in modern browsers that support ES5+, `localStorage`, and CSS custom properties.

