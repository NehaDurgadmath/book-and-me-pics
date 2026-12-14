# Book and me (with your pictures)

One book a day, ten minutes at a time. A cozy reading app made by Nia.

50 books on a shelf. Tap a book and it opens like a real paper book. Turn the pages, bookmark a page, change the text size, play music, and pull the thread to change the light.

## Put it on GitHub (free, about 10 minutes)

You need a free GitHub account. Do this on a laptop, it is easiest.

1. Go to github.com and sign in.
2. Click the **+** at the top right, then **New repository**.
3. Name it `book-and-me-pics` (small letters, no spaces). Choose **Public**. Click **Create repository**.
4. On the next page click **uploading an existing file**.
5. GitHub only takes about 100 files at a time, so upload in **2 rounds**.
   - **Round 1:** open the unzipped `book-and-me-pics` folder. Select everything inside it **except the `img` folder** (all the files, plus the `fonts` and `music` folders) and drag it into GitHub. Wait until it finishes, then click **Commit changes**.
   - **Round 2:** on the repo page click **Add file**, then **Upload files** again. Drag in the `img` folder (the whole folder, with the pictures inside). Click **Commit changes**.
   - Check: the repo page should list `index.html`, `music`, `img` and `fonts` side by side.
6. Click **Settings**, then **Pages** on the left.
7. Under **Branch**, choose `main` and `/ (root)`. Click **Save**.
8. Wait 1 to 2 minutes and refresh. GitHub shows your address:

   `https://YOUR-USER-NAME.github.io/book-and-me-pics/`

That is your app. Send the link to anyone. It works on phone, iPad and laptop.

## Add it to the home screen (so it opens like an app)

- **iPad or iPhone (Safari):** open your link, tap the Share button, then **Add to Home Screen**.
- **Android (Chrome):** open your link, tap the three dots, then **Add to Home screen** or **Install app**.
- **Laptop (Chrome or Edge):** click the small install icon in the address bar.

After the first visit the books open even with no internet. Music needs internet.

## Make it yours

Open `config.js` and change the words between the quotes:

- `owner` is the name at the bottom of the shelf. Right now it says Nia.
- `footer` is the small sentence above it.
- `cover` is the picture on the first screen. Replace `cover.jpg` with your own picture and keep the same name.

To change colours, open `style.css`. All colours are at the top.

## Add a new book every weekend

1. Make a new file called `books-11.js` (next weekend `books-12.js`, and so on). The app finds them by itself.
2. Copy this and fill it in:

```js
(window.BOOKS=window.BOOKS||[]).push(
{id:'my-new-book',title:'My New Book',author:'Author Name',color:'#8a5a44',mins:10,pages:[
`@ Start here
# What this book is about

Write in simple words.

KEY: One big idea to remember.`,

`@ Idea 1
# First idea

A paragraph.

- a short point
- another point

EX: An example from real life.
TRY: Something small to try today.`
]}
);
```

   Page notes: `@` is the small top line, `#` is the big heading, a blank line starts a new paragraph, `- ` makes a bullet, `**bold**` is bold, and the lines starting with `EX:`, `TRY:`, `KEY:` and `SCI:` make coloured boxes.
3. Open `meta.js` and add the book to a group, for example:
   `'my-new-book':['Mystery & suspense'],`
   Groups you can use: Motivational, Habits & focus, Mind & calm, Money & career, Love & relationships, Emotional, Novels, Spiritual, ADHD & brain, Health & body, Mystery & suspense.
4. Upload the new files to GitHub (open the repository, **Add file**, **Upload files**) and commit. The shelf updates in about a minute.

For each new book you can add a picture summary: save it as `img/my-new-book.jpg` (same name as the book id) and add `pics:1,` in the book entry after `mins:10,`. A second picture is `img/my-new-book-2.jpg` with `pics:2,`. With no picture, the book simply starts at its text pages.

## Music

The 15 songs are in the `music` folder. The names, stickers and artist credits are in `stickers.js`. Please keep the artist credits shown in the Music box.

## Good to know

- Your progress, bookmarks, text size, light and "read" marks are saved on that phone or browser only. They do not move to another device.
- A free GitHub Pages site must be in a **Public** repository, so anyone with the link can open it.
- If a page looks old after you upload changes, close the app and open it again (or refresh once).
- The picture pages come from Pinterest and Instagram and belong to their creators. This repo is Public, so anyone with the link can see them.
- The summaries are written in simple words to help you learn the ideas. Read the real books too.

Made with love by Nia.
