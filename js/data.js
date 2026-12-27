// All menu content. Change anything here.
//
// Item fields:
//   id, title, subtitle, icon (a name in manifest.js), badge (true = small wrench badge)
//   open: what Enter does
//     { type: 'submenu', items: [...] }
//     { type: 'choice', setting: 'key', options: [{ value, label }] }
//     { type: 'dialog', text, yes: 'action' }
//     { type: 'screen', title, body: [...], art: 'iconName' }
//     { type: 'url', href }
//   value: (submenu rows) fixed text shown on the right
//   options: extra entries for the options menu (T)
//   card: large promo panel shown beside the selected item
(function () {
  const screen = (title, body, art) => ({ type: 'screen', title, body: [].concat(body), art });
  const info = (title, body) => ({ type: 'dialog', text: body, ok: true });

  // A settings group: a few rows that open a choice list or a placeholder.
  const group = (rows) => ({ type: 'submenu', items: rows });
  const row = (id, title, subtitle, value, open) =>
    ({ id, title, subtitle, icon: 'wrench', value, open: open || screen(title, [subtitle, 'This is a simulated setting. Nothing on your computer changes.'], 'wrench') });
  const pick = (id, title, subtitle, setting, options) =>
    ({ id, title, subtitle, icon: 'wrench', setting, open: { type: 'choice', setting, options } });
  const onOff = [{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }];
  const LISTS = window.K.lists;
  // the word Original, then twelve squares without names (stills/theme/colour-00.png)
  function colours() {
    const c = LISTS.colour;
    const squares = ['#b4bdc6', '#cab619', '#6fa726', '#da6d7e', '#1a7a1b', '#906dbc',
      '#22b5a8', '#0635a4', '#8a3399', '#c08f0f', '#614214', '#b53321'];
    return [{ value: 'original', label: 'Original', y: c.original }].concat(squares.map((swatch, i) =>
      ({ value: String(i + 1), label: `Colour ${i + 1}`, swatch, y: c.first + i * c.step })), window.INSANITY.colourOptions(c.first + squares.length * c.step, c.step));
  }
  const setting = (id, title, subtitle, icon, rows) =>
    ({ id, title, subtitle, icon, badge: true, open: group(rows) });

  const playlists = (kind) => ({
    id: 'playlists', title: 'Playlists', icon: 'playlist',
    open: screen('Playlists', ['No ' + kind + ' playlists yet.'], 'playlist')
  });
  const servers = {
    id: 'servers', title: 'Search for Media Servers', icon: 'server',
    open: screen('Search for Media Servers', ['No media servers were found.', 'This search is simulated.'], 'server')
  };

  window.MENU = [
    { id: 'users', title: 'Users', icon: 'cat-users', selected: 2, items: [
      { id: 'power', title: 'Turn Off System', icon: 'power',
        open: { type: 'dialog', text: 'Do you want to turn off the system?', yes: 'poweroff' } },
      { id: 'newuser', title: 'Create New User', icon: 'userplus',
        open: screen('Create New User', ['User accounts are simulated here.', 'No sign-in details are ever requested.'], 'userplus') },
      { id: 'user', title: '*User', icon: 'avatar', marker: true,
        open: screen('*User', ['You are signed in as the local demo user.'], 'avatar') }
    ] },

    { id: 'settings', title: 'Settings', icon: 'cat-settings', selected: 6, items: [
      { id: 'update', title: 'System Update', subtitle: 'Updates the system software on this system.', icon: 'update',
        open: screen('System Update', ['The system is up to date.', 'This check is simulated.'], 'update') },
      setting('s-game', 'Game Settings', 'Choose how games behave.', 'sm-game', [
        row('autostart', 'Game Auto-Start', 'Start a disc game when it is inserted.', 'Off') ]),
      setting('s-video', 'Video Settings', 'Choose how films and clips play.', 'sm-video', [
        row('resume', 'Resume Playback', 'Continue a video where you left it.', 'On') ]),
      setting('s-music', 'Music Settings', 'Choose how music plays.', 'sm-music', [
        row('bitrate', 'Import Quality', 'Quality used when copying a disc.', 'High') ]),
      setting('s-chat', 'Chat Settings', 'Choose how chat behaves.', 'sm-chat', [
        row('chat', 'Text Chat', 'Allow messages from friends.', 'On') ]),
      setting('s-system', 'System Settings', 'General settings for this system.', 'sm-system', [
        row('name', 'System Name', 'The name other devices see.', window.SITE.name),
        { id: 'keys', title: 'Keyboard Controls', subtitle: 'Shows what each key does.', icon: 'wrench', open: { type: 'screen', title: 'Keyboard Controls', body: window.INSANITY.keys } },
        { id: 'restore', title: 'Restore Default Settings', subtitle: 'Sets every setting back to its default.', icon: 'wrench',
          open: { type: 'dialog', text: 'Restore all settings to their defaults?', yes: 'restore' } },
        row('about', 'About This System', 'Version and storage details.', '', screen('About This System', ['Insanity Hub', 'Free space: 212 GB (simulated)'], 'sm-system')) ]),
      setting('s-theme', 'Theme Settings', 'Adjusts settings related to the appearance of the menu screen.', 'sm-theme', [
        pick('theme', 'Theme', 'Sets the colour, background and icons together.', 'theme', [
          { value: 'original', label: 'Original', y: LISTS.theme.original, preview: 'preview-original' },
          { value: 'classic', label: 'Classic', y: LISTS.theme.classic, preview: 'preview-classic' },
          // a made-up theme of our own
          { value: 'glow', label: 'Glow Lines', y: LISTS.theme.third, preview: 'preview-glow', icon: 'theme-glow' } ]),
        // the Colour row shows no value
        Object.assign(pick('colour', 'Colour', 'Sets the colour of the background and options menu.', 'colour', colours()), { value: '' }),
        pick('background', 'Background', 'Sets the background of the menu screen.', 'background', [
          { label: 'Brightness', y: LISTS.background.brightness, arrow: true, levels: 'brightness' },
          { value: 'original', label: 'Original', y: LISTS.background.original },
          { value: 'classic', label: 'Classic', y: LISTS.background.classic },
          // no picture can be saved as a wallpaper here, so this only says so
          { label: 'Wallpaper', y: LISTS.background.wallpaper,
            open: { type: 'screen', message: true, title: 'Wallpaper', art: 'sm-theme', body: [
              'No wallpaper has been saved.',
              'To save one, you would open a picture under Photo and choose Set as Wallpaper. This demo has no pictures.' ] } },
          // the third theme's own wallpaper, offered while that theme is in use
          { value: 'glow', label: 'Glow Lines', y: LISTS.background.theme, when: 'glow' } ]),
        pick('font', 'Font', 'Sets the font displayed on the menu screen.', 'font', [
          { value: 'original', label: 'Original', y: LISTS.font.original },
          { value: 'rounded', label: 'Rounded', y: LISTS.font.rounded },
          { value: 'pop', label: 'Pop', y: LISTS.font.pop } ]),
        pick('icons', 'Icons', 'Sets the look of the icons.', 'icons', [
          { value: 'classic', label: 'Classic', y: LISTS.font.original },
          { value: 'modern', label: 'Modern', y: LISTS.font.rounded } ]) ]),
      setting('s-date', 'Date and Time Settings', 'Sets how the date and time appear.', 'sm-date', [
        pick('clockformat', 'Clock Format', 'Chooses a 24-hour or 12-hour clock.', 'clock',
          [{ value: '24', label: '24-Hour' }, { value: '12', label: '12-Hour' }]),
        pick('dateformat', 'Date Format', 'Chooses the order of day and month.', 'dateorder',
          [{ value: 'dm', label: 'Day/Month' }, { value: 'md', label: 'Month/Day' }]) ]),
      setting('s-power', 'Power Save Settings', 'Settings that lower power use.', 'sm-power', [
        row('autooff', 'System Auto-Off', 'Turn off after a long idle time.', 'Off'),
        { id: 'blank', title: 'Turn Off Display Now', subtitle: 'Press any key to turn it back on.', icon: 'wrench', open: { type: 'run', run: () => window.INSANITY.blank() } } ]),
      setting('s-acc', 'Accessory Settings', 'Settings for connected accessories.', 'sm-acc', [
        row('pad', 'Controllers', 'Press a button on a gamepad to use it here.', '') ]),
      setting('s-print', 'Printer Settings', 'Choose and set up a printer.', 'sm-print', [
        row('printer', 'Printer Selection', 'No printer is connected.', 'None') ]),
      setting('s-display', 'Display Settings', 'Settings for the screen.', 'sm-display', [
        row('video-out', 'Video Output', 'Output is chosen by your browser.', 'Automatic'),
        pick('waves', 'Background Animation', 'Lets the waves move or holds them still.', 'waves',
          [{ value: 'on', label: 'Animated Waves' }, { value: 'off', label: 'Still Waves' }]) ]),
      setting('s-sound', 'Sound Settings', 'Settings for sound output.', 'sm-sound', [
        pick('music', 'Game Preview Music', 'Plays a game\'s music after a moment on its name.', 'music', onOff),
        pick('keytone', 'Menu Sounds', 'Turns the menu sounds on or off.', 'sound', onOff),
        pick('startsound', 'Start-up Sound', 'Chooses the sound heard as the menu starts.', 'startup',
          [{ value: 'original', label: 'Original' }, { value: 'later', label: 'Later' }]) ]),
      setting('s-security', 'Security Settings', 'Limits for content and access.', 'sm-security', [
        row('parental', 'Parental Controls', 'Simulated. No passcode is requested.', 'Off') ]),
      setting('s-remote', 'Remote Play Settings', 'Settings for playing from another device.', 'sm-remote', [
        row('remoteon', 'Remote Start', 'Allow another device to wake this one.', 'Off') ]),
      setting('s-network', 'Network Settings', 'Adjusts settings for the Internet connection.', 'sm-network', [
        row('netstatus', 'Connection Status', 'Shows the state of the connection.', '', screen('Connection Status', ['Connected (simulated).'], 'sm-network')) ])
    ] },

    { id: 'photo', title: 'Photo', icon: 'cat-photo', selected: 2, items: [
      servers,
      { id: 'gallery', title: 'Photo Gallery', icon: 'gallery',
        open: screen('Photo Gallery', ['No photos yet.'], 'gallery') },
      playlists('photo')
    ] },

    { id: 'music', title: 'Music', icon: 'cat-music', selected: 1, items: [ servers, playlists('music') ] },

    { id: 'video', title: 'Video', icon: 'cat-video', selected: 2, items: [
      { id: 'discdata', title: 'BD Data Utility', icon: 'folder',
        open: screen('BD Data Utility', ['No disc data is stored.'], 'folder') },
      servers,
      { id: 'editor', title: 'Video Editor & Uploader', icon: 'editor',
        open: screen('Video Editor & Uploader', ['No videos to edit.', 'Uploading is not available in this demo.'], 'editor') }
    ] },

    { id: 'game', title: 'Game', icon: 'cat-game', selected: 2, items: [
      { id: 'saves', title: 'Saved Data Utility', subtitle: '*User', icon: 'savefolder', alwaysSub: true,
        open: screen('Saved Data Utility', ['There is no saved data.'], 'savefolder') },
      { id: 'gstore', title: 'Online Store', icon: 'store',
        options: ['Start', 'Delete', 'Information'],
        open: screen('Online Store', ['The store is simulated.', 'Nothing can be bought here and no account is needed.'], 'store') },
      // a made-up entry that shows how a game with a wide picture is laid out
      { id: 'sample', title: 'Sample Game', thumb: 'thumb-sample',
        options: ['Start', 'Delete', 'Information'],
        open: screen('Sample Game', ['This is a stand-in entry.', 'There is no game to play.'], 'cat-game') }
    ] },

    { id: 'network', title: 'Network', icon: 'cat-network', selected: 2, items: [
      { id: 'remote', title: 'Remote Play', icon: 'remote',
        open: screen('Remote Play', ['No other device is waiting to connect.'], 'remote') },
      { id: 'browser', title: 'Internet Browser', icon: 'www',
        open: { type: 'url', href: 'https://www.example.com/' } },
      { id: 'search', title: 'Internet Search', icon: 'search',
        open: { type: 'url', href: 'https://duckduckgo.com/' } }
    ] },

    { id: 'online', title: 'Online Network', icon: 'cat-online', selected: 2, items: [
      { id: 'trophies', title: 'Trophy Collection', icon: 'trophy',
        open: screen('Trophy Collection', ['0 trophies earned.', 'Trophies are simulated.'], 'trophy') },
      { id: 'plus', title: 'Member Benefits', icon: 'plus',
        open: screen('Member Benefits', ['Membership is simulated. No payment details are ever requested.'], 'plus') },
      { id: 'store', title: 'Online Store', icon: 'store',
        card: { title: 'Online Store', lines: [
          'A pretend shop for this demo menu. Browse sample games,',
          'trial versions and extra packs without spending anything.',
          '',
          'Open it whenever you like to look around.',
          '',
          'No account or payment is needed.' ] },
        open: screen('Online Store', ['The store is simulated.', 'Nothing can be bought here and no account is needed.'], 'store') }
    ] },

    { id: 'friends', title: 'Friends', icon: 'cat-friends', selected: 0, items: [] }
  ];
  // the columns come from links.js; only Settings is kept from above
  window.MENU = window.INSANITY.menu(window.MENU.find((c) => c.id === 'settings'));
})();
