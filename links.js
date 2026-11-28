/* =====================================================================
   LINKS FOR YOUR SITE  (this is the only file you need to edit)

   name     – your name, shown in the Users column
   github   – your GitHub profile link
   sections – each one is a column on the bar, in order.
              title  : column name           icon   : built-in icon name (list below)
              select : which item starts selected (0 = first, optional)
              items  : the entries in that column

   Each item can have:
     title   – the text in the list                       (required)
     desc    – small line under the title when selected   (optional)
     icon    – built-in icon name OR an image path/URL, e.g. "img/mygame.png"
     url     – link opened with Enter / Space / click     (optional)
     links   – a list of { title, url, desc } shown on the right instead,
               e.g. "Play" and "Source code"               (optional)
     message – text shown in a pop-up if there is no url or links (optional)
     sameTab – true to open the link in the same tab       (optional)
     repo    – a second link opened by right-click (or long-press on phones),
               e.g. the GitHub repo behind a site            (optional)

   Built-in icons: game, disc, wrench, toolbox, code, terminal, repo, folder,
   notepad, search, blocks,
   globe, link, star, user, adduser, chat, mail, info, cube, palette, clock,
   download, display, keyboard, power, speaker, font
   ===================================================================== */
window.SITE = {
  name: 'InsanityStudio',
  github: 'https://github.com/InsanityStudio',
  sections: [
    { title: 'Games', icon: 'game', items: [
      { title: 'Starfield Run', desc: 'Side-scrolling space shooter in the browser', icon: 'disc', links: [
        { title: 'Play', url: 'https://your-username.github.io/starfield-run' },
        { title: 'Source Code', url: 'https://github.com/your-username/starfield-run' } ] },
      { title: 'Block Drop', desc: 'Falling-block puzzle game', icon: 'disc', url: 'https://github.com/your-username/block-drop' },
      { title: 'Pixel Pong', desc: 'Two-player pong for one keyboard', icon: 'game', url: 'https://github.com/your-username/pixel-pong' },
    ]},
    { title: 'Tools', icon: 'wrench', items: [
      { title: 'Online Text Editor', desc: 'Self-explanatory', icon: 'notepad', url: 'https://onlinetxt.pages.dev', repo: 'https://github.com/InsanityStudio/text' },
      { title: 'TOLORS Quoter', desc: 'Search and quote rejected Scratch suggestions', icon: 'search', url: 'https://tolors.pages.dev', repo: 'https://github.com/InsanityStudio/tolors' },
      { title: 'Screleted', desc: 'View any Scratch profile', icon: 'blocks', url: 'https://screleted.pages.dev', repo: 'https://github.com/InsanityStudio/screleted' },
      { title: 'This Website', desc: 'The source code for this website', icon: 'code', url: 'https://github.com/InsanityStudio/InsanityStudio.github.io', repo: 'https://github.com/InsanityStudio/screleted' },
    ]},
    { title: 'Friends', icon: 'chat', items: [
      { title: 'Add a Friend', desc: 'Follow me on GitHub', icon: 'adduser', url: 'https://github.com/InsanityStudio' },
      { title: 'friend-one', desc: 'Game developer', icon: 'user', url: 'https://github.com/friend-one' },
      { title: 'friend-two', desc: 'Makes command-line tools', icon: 'user', url: 'https://github.com/friend-two' },
    ]},
  ]
};
