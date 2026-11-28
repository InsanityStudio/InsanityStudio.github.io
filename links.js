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

   Built-in icons: game, disc, wrench, toolbox, code, terminal, repo, folder,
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
      { title: 'XMB Web', desc: 'This website', icon: 'code', url: 'https://github.com/InsanityStudio/InsanityStudio.github.io' },
      { title: 'JSON Formatter', desc: 'Pretty-prints and checks JSON', icon: 'terminal', url: 'https://github.com/your-username/json-formatter' },
      { title: 'Colour Picker', desc: 'Pick colours and copy hex codes', icon: 'palette', url: 'https://github.com/your-username/colour-picker' },
      { title: 'Dotfiles', desc: 'My editor and shell setup', icon: 'folder', url: 'https://github.com/your-username/dotfiles' },
    ]},
    { title: 'Friends', icon: 'chat', items: [
      { title: 'Add a Friend', desc: 'Follow me on GitHub', icon: 'adduser', url: 'https://github.com/InsanityStudio' },
      { title: 'friend-one', desc: 'Game developer', icon: 'user', url: 'https://github.com/friend-one' },
      { title: 'friend-two', desc: 'Makes command-line tools', icon: 'user', url: 'https://github.com/friend-two' },
    ]},
  ]
};
