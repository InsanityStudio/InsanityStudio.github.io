/* =====================================================================
   LINKS FOR YOUR SITE  (this is the only file you need to edit)

   name     – your name, shown in System Information
   sections – the COLUMNS on the bar, left to right. Add, remove or
              reorder them freely. Each column has:
              title  : column name
              icon   : built-in icon name (list below) or an image path/URL
              select : which item starts selected (0 = first, optional)
              items  : the ROWS in that column (see below)
              The line { settings: true } marks where the Settings column
              goes; move it to reorder, or give it a title/icon to rename it.

   To add a column, copy this and change it:
     { title: 'Music', icon: 'speaker', items: [
       { title: 'My Song', desc: 'A short tune', icon: 'disc', url: 'https://...', repo: 'https://...' },
     ]},

   Every ROW (item) works the same way, in every column:
     title   – the text in the list                                (required)
     desc    – small line under the title when selected            (optional)
     icon    – built-in icon name OR an image path/URL, e.g. "img/mygame.png"
               (.svg images are shown whole in a square tile, good for logos)
     fallbackIcon – built-in icon used if the image file is missing (optional)
     iconLight    – image used instead on the White theme, e.g. a dark logo (optional)
     iconPlain    – true to show an image on its own, without the glass tile (optional)
     url     – LEFT-CLICK link: opened by click, tap, Enter or Space (optional)
     repo    – RIGHT-CLICK link: opened by right-click, long-press on
               phones, or Shift+Enter on a keyboard                 (optional)
     sameTab – true to open the links in the same tab               (optional)
     message – pop-up text shown instead, if there is no url        (optional)
     action  – 'off' makes the item turn the system off             (optional)
     background – image that fades in behind the menu after the item has
               been selected or hovered for 1 second, e.g. 'astronomicalv.png' (optional)
     music   – song that fades in at the same time and loops, e.g. 'astronomicalv.mp3' (optional)

   Built-in icons: game, disc, wrench, toolbox, code, terminal, repo, folder,
   notepad, search, blocks, photo, upload, branch (GitHub profiles), puzzle (Scratch profiles),
   astro (Astronomical), astro5 (Astronomical V), agent (The Agent), globe, link, star, user, adduser, chat, mail,
   info, cube, palette, clock, download, display, keyboard, power, speaker, font
   ===================================================================== */
window.SITE = {
  name: 'InsanityStudio',
  sections: [
    { title: 'Users', icon: 'user', select: 1, items: [
      { title: 'Turn Off System', desc: 'Turns off the system.', icon: 'power', action: 'off' },
      { title: 'InsanityStudio', desc: 'My GitHub profile', icon: 'img/github.svg', iconLight: 'img/github-dark.svg', fallbackIcon: 'branch', url: 'https://github.com/InsanityStudio' },
      { title: '-InsanityGames-', desc: 'My main Scratch profile for games and stuff', icon: 'img/scratch.svg', iconLight: 'img/scratch-dark.svg', fallbackIcon: 'puzzle', url: 'https://scratch.mit.edu/users/-InsanityGames-' },
      { title: 'InsanityPlus', desc: 'My alt account on Scratch for test and beta projects', icon: 'img/scratch.svg', iconLight: 'img/scratch-dark.svg', fallbackIcon: 'puzzle', url: 'https://scratch.mit.edu/users/InsanityPlus' },
    ]},
    { settings: true },
    { title: 'Tools', icon: 'wrench', items: [
      { title: 's3uploader', desc: 'Upload SB3s and update large projects in seconds!', icon: 'upload', url: 'https://insanitystudio.github.io/s3uploader/', repo: 'https://github.com/InsanityStudio/s3uploader' },
      { title: 'PFP Studio', desc: 'Turn any image into a Scratch profile picture or studio thumbnail', icon: 'photo', url: 'https://insanitystudio.github.io/pfpstudio/', repo: 'https://github.com/InsanityStudio/pfpstudio' },
      { title: 'Screleted', desc: 'View any Scratch profile', icon: 'blocks', url: 'https://screleted.pages.dev', repo: 'https://github.com/InsanityStudio/screleted' },
      { title: 'Online Text Editor', desc: 'Self-explanatory', icon: 'notepad', url: 'https://onlinetxt.pages.dev', repo: 'https://github.com/InsanityStudio/text' },
      { title: 'TOLORS Quoter', desc: 'Search and quote rejected Scratch suggestions', icon: 'search', url: 'https://tolors.pages.dev', repo: 'https://github.com/InsanityStudio/tolors' },
      { title: 'This Website', desc: 'The source code for this website', icon: 'code', url: 'https://github.com/InsanityStudio/InsanityStudio.github.io', repo: 'https://github.com/InsanityStudio/screleted' },
    ]},
    { title: 'Game Ports', icon: 'disc', items: [
      { title: 'Infinifrag', desc: 'Play in browser', icon: 'disc', url: 'https://InsanityStudio.github.io/infinifrag', repo: 'https://github.com/InsanityStudio/infinifrag' },
      { title: 'Crazy Cattle 3D', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/1445563021/' },
      { title: 'Krillion', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/1445574769/' },
      { title: 'Run 3', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/1445750651/' },
    ]},
    { title: 'Astronomical', icon: 'astro', items: [
      { title: 'Astronomical V', desc: 'Play on itch.io or Scratch', icon: 'img/astronomical-v.svg', iconPlain: true, fallbackIcon: 'astro5', url: 'https://itsenderium.itch.io/astronomical-v', repo: 'https://scratch.mit.edu/projects/863738897', background: 'astronomicalv.png', music: 'astronomicalv.mp3' },
      { title: 'Astronomical the Third', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/470794921' },
      { title: 'Astronomical the Sequel', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/406633235' },
      { title: 'Astronomical', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/971366506' },
      { title: 'Astronomical FOUR (april fools)', desc: 'Play on Scratch', icon: 'game', url: 'https://scratch.mit.edu/projects/483436498' },
      { title: 'Astronomical IV (demo)', desc: 'Play on Scratch', icon: 'game', url: 'https://scratch.mit.edu/projects/736683945' },
    ]},
    { title: 'The Agent', icon: 'agent', items: [
      { title: 'The Agent 3', desc: 'Play on itch.io or Scratch', icon: 'img/the-agent-3.svg', iconPlain: true, fallbackIcon: 'disc', url: 'https://itsenderium.itch.io/the-agent-3', repo: 'https://scratch.mit.edu/projects/790498978', music: 'agent3.mp3' },
      { title: 'The Agent 2', desc: 'Play on Scratch', icon: 'img/the-agent-2.svg', iconPlain: true, fallbackIcon: 'disc', url: 'https://scratch.mit.edu/projects/546022269', music: 'agent2.mp3' },
      { title: 'The Agent', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/417601862', music: 'agent.wav' },
    ]},
    { title: 'More Games', icon: 'game', items: [
      { title: 'Crazy Cattle 2D', desc: 'Play on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/1162638731', music: 'cc2d.wav' },
      { title: 'Absolute Gibberish generator', desc: 'Try on Scratch', icon: 'disc', url: 'https://scratch.mit.edu/projects/711775921' },
    ]},
  ]
};
