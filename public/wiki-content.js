// Text for wikipage.html. Every entry has an explanation and an example in both languages.
// [[Label]] = a button or field in the app, `text` = something to type. `code` is optional.
const WIKI = [
  {
    id: 'start',
    title: { en: 'Getting started', id: 'Mulai di sini' },
    intro: {
      en: 'The basics: what the parts are called, and how to get a first key working.',
      id: 'Dasar-dasarnya: nama tiap bagian dan cara membuat tombol pertama berfungsi.',
    },
    items: [
      {
        id: 'first-key',
        name: { en: 'Set up your first key', id: 'Mengatur tombol pertama' },
        text: {
          en: 'Connect the USB cable, choose a layer, click a key, choose what it does, then send it to the macropad and save the profile.',
          id: 'Colokkan kabel USB, pilih layer, klik tombol, tentukan fungsinya, lalu kirim ke macropad dan simpan profilnya.',
        },
        ex: {
          en: 'To make K1 copy: [[Layer 1]] → [[K1]] → preset [[Copy]] → [[Send Key]] → [[Save]]. Select some text and press K1.',
          id: 'Agar K1 menyalin teks: [[Layer 1]] → [[K1]] → preset [[Copy]] → [[Send Key]] → [[Save]]. Blok teks, lalu tekan K1.',
        },
      },
      {
        id: 'slots',
        name: { en: 'Slots: 6 keys and 1 knob', id: 'Slot: 6 tombol dan 1 knob' },
        text: {
          en: 'Each layer has 9 slots: keys K1 to K6, turning the knob left (↺), pressing the knob (PRESS) and turning it right (↻). The selected slot turns white.',
          id: 'Tiap layer punya 9 slot: tombol K1 sampai K6, putar knob ke kiri (↺), tekan knob (PRESS), dan putar ke kanan (↻). Slot yang dipilih berwarna putih.',
        },
        ex: {
          en: '↺ = Volume Down, PRESS = Mute, ↻ = Volume Up turns the knob into a volume control.',
          id: '↺ = Volume Down, PRESS = Mute, ↻ = Volume Up menjadikan knob sebagai pengatur volume.',
        },
      },
      {
        id: 'layers',
        name: { en: 'Layers', id: 'Layer' },
        text: {
          en: 'The macropad stores 3 layers, so the 9 slots can hold 27 functions. The tabs [[Layer 1]], [[Layer 2]] and [[Layer 3]] choose which layer you are editing. They do not switch the layer on the macropad; do that on the device itself.',
          id: 'Macropad menyimpan 3 layer, jadi 9 slot bisa memuat 27 fungsi. Tab [[Layer 1]], [[Layer 2]], dan [[Layer 3]] memilih layer yang sedang diedit. Tab ini tidak mengganti layer di macropad; ganti layer langsung di perangkatnya.',
        },
        ex: {
          en: 'Layer 1 for copy and paste, Layer 2 for music and browser tabs, Layer 3 for Smart v2. This is how the Default Studio profile is arranged.',
          id: 'Layer 1 untuk copy dan paste, Layer 2 untuk musik dan tab browser, Layer 3 untuk Smart v2. Begitulah susunan profil Default Studio.',
        },
      },
      {
        id: 'native-or-v2',
        name: { en: 'Native or Smart v2?', id: 'Native atau Smart v2?' },
        text: {
          en: 'Native modes ([[Key]], [[Media]], [[Mouse]]) are stored in the macropad and work on any computer without this app. [[Smart v2]] can do much more, but needs Macromation running. You can mix both on one layer.',
          id: 'Mode native ([[Key]], [[Media]], [[Mouse]]) tersimpan di macropad dan berfungsi di komputer mana pun tanpa aplikasi ini. [[Smart v2]] bisa melakukan jauh lebih banyak, tetapi Macromation harus berjalan. Keduanya bisa dicampur dalam satu layer.',
        },
        ex: {
          en: 'Ctrl+C on a key: use [[Key]]. Changing only the volume of Spotify: use [[Smart v2]].',
          id: 'Ctrl+C di satu tombol: pakai [[Key]]. Mengubah volume Spotify saja: pakai [[Smart v2]].',
        },
      },
      {
        id: 'when-to-send',
        name: { en: 'When do I need to send?', id: 'Kapan perlu klik Send?' },
        text: {
          en: 'Send after every change to a native slot. For Smart v2, send once when the slot first becomes Smart v2. After that, changing its action works immediately.',
          id: 'Klik Send setiap kali slot native berubah. Untuk Smart v2, cukup sekali saat slot pertama kali dijadikan Smart v2. Setelah itu, perubahan aksinya langsung berlaku.',
        },
        ex: {
          en: 'K1 is already Smart v2 and was sent. Changing it from Snippet to Launch needs no USB cable; just click [[Save]].',
          id: 'K1 sudah Smart v2 dan sudah dikirim. Mengubahnya dari Snippet ke Launch tidak perlu kabel USB; cukup klik [[Save]].',
        },
      },
    ],
  },
  {
    id: 'topbar',
    title: { en: 'Top bar', id: 'Bar atas' },
    intro: {
      en: 'Connection, Smart v2, popups, profiles and settings.',
      id: 'Koneksi, Smart v2, popup, profil, dan pengaturan.',
    },
    items: [
      {
        id: 'connection',
        name: { en: 'Connection: USB, Bluetooth, Not connected, Offline', id: 'Koneksi: USB, Bluetooth, Not connected, Offline' },
        text: {
          en: 'Shows how the macropad is connected. It updates by itself every 2 seconds, or click it to check now. On Bluetooth, hover over it to see the battery level. [[Offline]] means the window cannot reach the Macromation engine.',
          id: 'Menampilkan cara macropad tersambung. Diperbarui otomatis tiap 2 detik, atau klik untuk cek sekarang. Saat Bluetooth, arahkan kursor ke sini untuk melihat baterai. [[Offline]] berarti jendela tidak bisa menghubungi mesin Macromation.',
        },
        ex: {
          en: 'It says [[Bluetooth]] and you want to send a layout: plug in the USB cable and wait until it says [[USB]].',
          id: 'Tertulis [[Bluetooth]] dan kamu ingin mengirim layout: colokkan kabel USB dan tunggu sampai tertulis [[USB]].',
        },
      },
      {
        id: 'v2-switch',
        name: 'v2',
        text: {
          en: 'Turns all Smart v2 actions on or off. While it is off, native keys still work. It turns on again the next time Macromation starts.',
          id: 'Menyalakan atau mematikan semua aksi Smart v2. Saat mati, tombol native tetap berfungsi. Akan menyala lagi saat Macromation dijalankan berikutnya.',
        },
        ex: {
          en: 'Turn [[v2]] off before letting someone else use the PC, so a stray press cannot run your scripts.',
          id: 'Matikan [[v2]] sebelum orang lain memakai PC, supaya tombol yang tertekan tidak menjalankan skripmu.',
        },
      },
      {
        id: 'hud-toggle',
        name: 'HUD On / HUD Off',
        text: {
          en: 'Shows or hides the small popup at the bottom right of the main screen after each Smart v2 action. The cheat sheet and the layer overlay still appear when it is off.',
          id: 'Menampilkan atau menyembunyikan popup kecil di kanan bawah layar utama setelah tiap aksi Smart v2. Cheat sheet dan overlay layer tetap muncul walau ini mati.',
        },
        ex: {
          en: 'Recording your screen? Choose [[HUD Off]] so volume popups do not show up in the video.',
          id: 'Sedang merekam layar? Pilih [[HUD Off]] agar popup volume tidak ikut terekam.',
        },
      },
      {
        id: 'profile-list',
        name: { en: 'Profile list', id: 'Daftar profil' },
        text: {
          en: 'A profile holds all 3 layers, the app contexts and the key map. Choosing another one makes its Smart v2 actions active at once. Save first: unsaved changes are lost when you switch. Native keys on the macropad only change after you send.',
          id: 'Satu profil memuat ketiga layer, app context, dan peta tombol. Memilih profil lain langsung mengaktifkan aksi Smart v2-nya. Simpan dulu: perubahan yang belum disimpan hilang saat pindah profil. Tombol native di macropad baru berubah setelah dikirim.',
        },
        ex: {
          en: 'Keep one profile for work and one for streaming, and switch between them here.',
          id: 'Buat satu profil untuk kerja dan satu untuk streaming, lalu pindah lewat daftar ini.',
        },
      },
      {
        id: 'save',
        name: 'Save',
        text: {
          en: 'Saves the profile on this PC. It does not send anything to the macropad.',
          id: 'Menyimpan profil di PC ini. Tidak mengirim apa pun ke macropad.',
        },
        ex: {
          en: 'After changing a snippet, click [[Save]] so it is still there after a restart.',
          id: 'Setelah mengubah snippet, klik [[Save]] agar tetap ada setelah komputer dinyalakan ulang.',
        },
      },
      {
        id: 'new',
        name: 'New',
        text: {
          en: 'Creates a new profile as a copy of the current one. Use letters, numbers, spaces, `-` and `_` in the name. Using an existing name overwrites that profile.',
          id: 'Membuat profil baru sebagai salinan profil saat ini. Gunakan huruf, angka, spasi, `-`, dan `_` untuk namanya. Memakai nama yang sudah ada akan menimpa profil itu.',
        },
        ex: {
          en: '[[New]] → `Video editing` → [[Create]], then change the copy without touching the original.',
          id: '[[New]] → `Video editing` → [[Create]], lalu ubah salinannya tanpa menyentuh profil asli.',
        },
      },
      {
        id: 'export',
        name: { en: 'Out (export)', id: 'Out (ekspor)' },
        text: {
          en: 'Saves the profile as a JSON file wherever you choose, as a backup or to share. Snippets, commands and webhook addresses are included as plain text.',
          id: 'Menyimpan profil sebagai file JSON di lokasi pilihanmu, untuk cadangan atau dibagikan. Snippet, perintah, dan alamat webhook ikut tersimpan sebagai teks biasa.',
        },
        ex: {
          en: 'Click [[Out]] and save `default.json` to a USB stick before reinstalling Windows.',
          id: 'Klik [[Out]] dan simpan `default.json` ke flashdisk sebelum menginstal ulang Windows.',
        },
      },
      {
        id: 'import',
        name: { en: 'In (import)', id: 'In (impor)' },
        text: {
          en: 'Loads a JSON file into the profile that is open now. Click [[Save]] to keep it, which replaces that profile. Only import files you trust, because a profile can contain commands.',
          id: 'Memuat file JSON ke profil yang sedang terbuka. Klik [[Save]] untuk menyimpannya, dan isi profil itu akan tergantikan. Impor hanya file yang kamu percaya, karena profil bisa berisi perintah.',
        },
        ex: {
          en: 'To add a friend’s profile without losing yours: [[New]] → `From Budi` → [[In]] → choose the file → [[Save]].',
          id: 'Menambah profil teman tanpa menghapus milikmu: [[New]] → `Dari Budi` → [[In]] → pilih file → [[Save]].',
        },
      },
      {
        id: 'delete-profile',
        name: { en: 'Delete a profile', id: 'Menghapus profil' },
        text: {
          en: 'There is no delete button. Switch to another profile, then delete the file from the `profiles` folder (`app\\profiles` in the downloaded version). Keep `default.json`.',
          id: 'Tidak ada tombol hapus. Pindah ke profil lain, lalu hapus filenya dari folder `profiles` (`app\\profiles` di versi unduhan). Jangan hapus `default.json`.',
        },
        ex: {
          en: 'The profile “Video editing” is the file `profiles\\Video_editing.json`.',
          id: 'Profil “Video editing” adalah file `profiles\\Video_editing.json`.',
        },
      },
      {
        id: 'help',
        name: { en: 'Guide and Wiki', id: 'Guide dan Wiki' },
        text: {
          en: '[[Guide]] is a short introduction in Indonesian. [[Wiki]] is this page. Save before opening either one, because the editor reloads when you come back.',
          id: '[[Guide]] adalah pengantar singkat. [[Wiki]] adalah halaman ini. Simpan dulu sebelum membukanya, karena editor dimuat ulang saat kamu kembali.',
        },
        ex: {
          en: 'Type `volume` in the search box above to see every entry about volume.',
          id: 'Ketik `volume` di kotak pencarian di atas untuk melihat semua entri tentang volume.',
        },
      },
    ],
  },
  {
    id: 'settings',
    title: { en: 'Settings', id: 'Pengaturan' },
    intro: {
      en: 'Open these with [[Settings]] in the top bar. Changes apply immediately.',
      id: 'Buka lewat [[Settings]] di bar atas. Perubahan langsung berlaku.',
    },
    items: [
      {
        id: 'autostart',
        name: 'Start with Windows',
        text: {
          en: 'Starts Macromation in the tray when you sign in, without opening the window. Off by default. If you move the app folder, turn this on again.',
          id: 'Menjalankan Macromation di tray saat kamu login, tanpa membuka jendela. Mati secara default. Jika folder aplikasi dipindah, nyalakan lagi opsi ini.',
        },
        ex: {
          en: 'You use Smart v2 every day: turn it on, and your keys are ready after you sign in.',
          id: 'Kamu memakai Smart v2 setiap hari: nyalakan, dan tombolmu siap dipakai setelah login.',
        },
      },
      {
        id: 'keep-running',
        name: 'Keep running when closed',
        text: {
          en: 'On (default): the X button hides the window and Smart v2 keeps working. Off: X quits Macromation completely.',
          id: 'Nyala (default): tombol X menyembunyikan jendela dan Smart v2 tetap aktif. Mati: X menutup Macromation sepenuhnya.',
        },
        ex: {
          en: 'If you only use native keys, turn it off so nothing stays in the background.',
          id: 'Jika hanya memakai tombol native, matikan agar tidak ada yang berjalan di latar belakang.',
        },
      },
      {
        id: 'dark-theme',
        name: 'Dark theme',
        text: {
          en: 'Switches the whole app, including the window frame, to dark colors. The setting is remembered.',
          id: 'Mengubah seluruh aplikasi, termasuk bingkai jendela, menjadi gelap. Pengaturan ini diingat.',
        },
        ex: {
          en: '[[Settings]] → [[Dark theme]] → [[Done]]. This page turns dark too.',
          id: '[[Settings]] → [[Dark theme]] → [[Done]]. Halaman ini ikut menjadi gelap.',
        },
      },
    ],
  },
  {
    id: 'pad',
    title: { en: 'Macropad panel', id: 'Panel macropad' },
    intro: {
      en: 'The panel on the left: choose what to edit, and send it to the device.',
      id: 'Panel di sebelah kiri: pilih yang ingin diedit, lalu kirim ke perangkat.',
    },
    items: [
      {
        id: 'rename-layer',
        name: { en: 'Rename a layer', id: 'Mengganti nama layer' },
        text: {
          en: 'Click the large layer name, or double-click its tab. Up to 18 characters. The name appears in popups and on the layer overlay.',
          id: 'Klik nama layer yang besar, atau klik dua kali tabnya. Maksimal 18 karakter. Nama ini muncul di popup dan overlay layer.',
        },
        ex: {
          en: 'Rename Layer 2 to `Music`. Popups then show “L2 · Music”.',
          id: 'Ganti nama Layer 2 menjadi `Musik`. Popup akan menampilkan “L2 · Musik”.',
        },
      },
      {
        id: 'all-v2',
        name: 'All → v2',
        text: {
          en: 'Turns every slot on this layer into Smart v2. Labels are kept, but existing Key, Media and Mouse settings on the layer are removed. Slots that are already Smart v2 stay as they are.',
          id: 'Menjadikan semua slot di layer ini Smart v2. Label tetap ada, tetapi pengaturan Key, Media, dan Mouse di layer itu dihapus. Slot yang sudah Smart v2 tidak berubah.',
        },
        ex: {
          en: 'On an empty Layer 3: [[All → v2]] → [[Send Layer]] once. Now you can change all 9 actions without the cable.',
          id: 'Di Layer 3 yang kosong: [[All → v2]] → [[Send Layer]] satu kali. Kini 9 aksinya bisa diubah tanpa kabel.',
        },
      },
      {
        id: 'hud-button',
        name: 'HUD',
        text: {
          en: 'Shows the cheat sheet for this layer for about 3 seconds, so you can see how it looks.',
          id: 'Menampilkan cheat sheet layer ini selama sekitar 3 detik, untuk melihat tampilannya.',
        },
        ex: {
          en: 'After changing labels on Layer 1, click [[HUD]] to check that they are readable.',
          id: 'Setelah mengubah label di Layer 1, klik [[HUD]] untuk memastikan labelnya terbaca.',
        },
      },
      {
        id: 'send-key',
        name: 'Send Key',
        text: {
          en: 'Sends only the selected slot to the macropad. Needs USB.',
          id: 'Mengirim hanya slot yang dipilih ke macropad. Perlu USB.',
        },
        ex: {
          en: 'You only changed K4: click [[K4]] → [[Send Key]].',
          id: 'Hanya K4 yang berubah: klik [[K4]] → [[Send Key]].',
        },
      },
      {
        id: 'send-layer',
        name: 'Send Layer',
        text: {
          en: 'Sends the 9 slots of the layer you are editing. Needs USB. Slots set to Off are skipped.',
          id: 'Mengirim 9 slot pada layer yang sedang diedit. Perlu USB. Slot yang Off dilewati.',
        },
        ex: {
          en: 'You rearranged all of Layer 2: open [[Layer 2]] → [[Send Layer]].',
          id: 'Seluruh Layer 2 disusun ulang: buka [[Layer 2]] → [[Send Layer]].',
        },
      },
      {
        id: 'send-all',
        name: 'Send All →',
        text: {
          en: 'Sends all 3 layers, up to 27 slots. Needs USB. Slots set to Off are skipped.',
          id: 'Mengirim ketiga layer, hingga 27 slot. Perlu USB. Slot yang Off dilewati.',
        },
        ex: {
          en: 'New macropad, or a different profile: choose the profile → [[Send All →]].',
          id: 'Macropad baru atau ganti profil: pilih profil → [[Send All →]].',
        },
      },
    ],
  },
  {
    id: 'bind',
    title: { en: 'Bind tab', id: 'Tab Bind' },
    intro: {
      en: 'Choose what the selected slot does. The badge at the top right shows the layer, the slot and its hardware number.',
      id: 'Tentukan fungsi slot yang dipilih. Badge di kanan atas menunjukkan layer, slot, dan nomor hardware-nya.',
    },
    items: [
      {
        id: 'label',
        name: 'Label',
        text: {
          en: 'A short name, up to 20 characters. It is shown on the key in the app, on the cheat sheet and on the layer overlay. It does not change what the key does.',
          id: 'Nama singkat, maksimal 20 karakter. Tampil pada tombol di aplikasi, cheat sheet, dan overlay layer. Tidak mengubah fungsi tombol.',
        },
        ex: {
          en: '`Mute mic` is easier to recognize than “Ctrl+Shift+M”.',
          id: '`Mute mic` lebih mudah dikenali daripada “Ctrl+Shift+M”.',
        },
      },
      {
        id: 'mode-v2',
        name: 'Mode: Smart v2',
        text: {
          en: 'Macromation runs the action on your PC. See “Smart v2 gestures” and “Smart v2 actions”.',
          id: 'Macromation menjalankan aksinya di PC. Lihat “Gestur Smart v2” dan “Aksi Smart v2”.',
        },
        ex: {
          en: 'A key that opens a folder, or lowers only the browser volume.',
          id: 'Tombol yang membuka folder, atau mengecilkan volume browser saja.',
        },
      },
      {
        id: 'mode-key',
        name: 'Mode: Key',
        text: {
          en: 'The macropad types keys or shortcuts by itself, up to 5 steps. See “Key mode”.',
          id: 'Macropad mengetik tombol atau shortcut sendiri, maksimal 5 langkah. Lihat “Mode Key”.',
        },
        ex: { en: 'Ctrl+Z to undo.', id: 'Ctrl+Z untuk undo.' },
      },
      {
        id: 'mode-media',
        name: 'Mode: Media',
        text: {
          en: 'One media or system key, such as volume or play. See “Media mode”.',
          id: 'Satu tombol media atau sistem, misalnya volume atau play. Lihat “Mode Media”.',
        },
        ex: { en: 'K2 = Play / Pause.', id: 'K2 = Play / Pause.' },
      },
      {
        id: 'mode-mouse',
        name: 'Mode: Mouse',
        text: {
          en: 'Clicks, scrolls, moves or drags the mouse. See “Mouse mode”.',
          id: 'Klik, scroll, gerakkan, atau drag mouse. Lihat “Mode Mouse”.',
        },
        ex: { en: 'Turn the knob to scroll a long page.', id: 'Putar knob untuk scroll halaman panjang.' },
      },
      {
        id: 'mode-off',
        name: 'Mode: Off',
        text: {
          en: 'The slot is empty and is skipped when sending. The macropad therefore keeps whatever was stored there before. To make a key do nothing, set it to Smart v2 with action [[— Disabled —]] and send it.',
          id: 'Slot kosong dan dilewati saat pengiriman. Karena itu macropad tetap memakai fungsi lama yang tersimpan. Agar tombol tidak melakukan apa pun, jadikan Smart v2 dengan aksi [[— Disabled —]] lalu kirim.',
        },
        ex: {
          en: 'K6 used to be Paste, you set it to [[Off]] and sent the layer: K6 still pastes. Use [[— Disabled —]] instead.',
          id: 'K6 dulunya Paste, lalu dijadikan [[Off]] dan layernya dikirim: K6 tetap paste. Gunakan [[— Disabled —]].',
        },
      },
      {
        id: 'mode-global',
        name: 'Mode: Global',
        text: {
          en: 'Replaces [[Off]] while you edit an app context. The slot keeps its normal function in that app.',
          id: 'Menggantikan [[Off]] saat mengedit app context. Slot tetap memakai fungsi normalnya di aplikasi itu.',
        },
        ex: {
          en: 'In a Spotify context, change only the knob and leave K1 to K6 on [[Global]].',
          id: 'Di context Spotify, ubah knob saja dan biarkan K1 sampai K6 di [[Global]].',
        },
      },
      {
        id: 'presets-v2',
        name: 'Presets: App Vol+, App Vol−, Pin Top, Show Layer, Snippet',
        text: {
          en: 'The orange buttons at the bottom fill the slot with a ready-made Smart v2 action. A preset replaces everything in the slot. In order: raise the volume of the active app by 5%, lower it by 5%, keep a window on top, show the layer overlay, and paste “Halo! ”.',
          id: 'Tombol oranye di bagian bawah mengisi slot dengan aksi Smart v2 siap pakai. Preset menggantikan seluruh isi slot. Berurutan: naikkan volume aplikasi aktif 5%, turunkan 5%, jaga jendela tetap di atas, tampilkan overlay layer, dan paste “Halo! ”.',
        },
        ex: {
          en: 'Select ↻ → [[App Vol+]], select ↺ → [[App Vol−]]. The knob now controls the app you are using.',
          id: 'Pilih ↻ → [[App Vol+]], pilih ↺ → [[App Vol−]]. Knob kini mengatur volume aplikasi yang sedang dipakai.',
        },
      },
      {
        id: 'presets-native',
        name: 'Presets: Copy, Paste, Undo, Mute, Vol+, Vol−',
        text: {
          en: 'The gray buttons fill the slot with a native function: Ctrl+C, Ctrl+V, Ctrl+Z, or a media key. They cannot be used inside an app context.',
          id: 'Tombol abu-abu mengisi slot dengan fungsi native: Ctrl+C, Ctrl+V, Ctrl+Z, atau tombol media. Tidak bisa dipakai di dalam app context.',
        },
        ex: {
          en: '[[K1]] → [[Copy]], [[K2]] → [[Paste]], [[K3]] → [[Undo]], then [[Send Layer]].',
          id: '[[K1]] → [[Copy]], [[K2]] → [[Paste]], [[K3]] → [[Undo]], lalu [[Send Layer]].',
        },
      },
      {
        id: 'status-line',
        name: { en: 'Status line', id: 'Baris status' },
        text: {
          en: 'The bottom line shows the result of your last action on the left, and the active app and its context on the right.',
          id: 'Baris paling bawah menampilkan hasil tindakan terakhir di kiri, serta aplikasi aktif dan context-nya di kanan.',
        },
        ex: {
          en: '“Sent Layer 1 (33 pkt)” means the layer reached the macropad.',
          id: '“Sent Layer 1 (33 pkt)” berarti layer sudah sampai ke macropad.',
        },
      },
    ],
  },
  {
    id: 'key',
    title: { en: 'Key mode', id: 'Mode Key' },
    intro: {
      en: 'Keyboard shortcuts stored in the macropad. They work without Macromation. Send after each change.',
      id: 'Shortcut keyboard yang tersimpan di macropad. Berfungsi tanpa Macromation. Kirim setelah tiap perubahan.',
    },
    items: [
      {
        id: 'modifiers',
        name: 'Ctrl, Shift, Alt, Win',
        text: {
          en: 'Keys held down together with the main key. Click to turn each one on or off; you can combine them.',
          id: 'Tombol yang ditahan bersama tombol utama. Klik untuk menyalakan atau mematikan; bisa digabung.',
        },
        ex: {
          en: '[[Win]] + [[Shift]] + `S` opens the Windows screenshot tool.',
          id: '[[Win]] + [[Shift]] + `S` membuka alat screenshot Windows.',
        },
      },
      {
        id: 'right-modifiers',
        name: 'R… (RCtrl, RShift, RAlt, RWin)',
        text: {
          en: 'Shows the modifiers from the right side of the keyboard. Most programs treat both sides the same.',
          id: 'Menampilkan modifier sisi kanan keyboard. Sebagian besar program menganggap kedua sisi sama.',
        },
        ex: {
          en: '[[R…]] → [[RCtrl]] with the key `(modifier only)` for push-to-talk set to Right Ctrl.',
          id: '[[R…]] → [[RCtrl]] dengan tombol `(modifier only)` untuk push-to-talk yang diatur ke Ctrl kanan.',
        },
      },
      {
        id: 'key-list',
        name: { en: 'Key list', id: 'Daftar tombol' },
        text: {
          en: 'The main key, grouped as Letters, Numbers, Common (Enter, Esc, Tab, Space…), Symbols, Function (F1–F12), Navigation (arrows, Home, Print Screen…), Numpad and Extended (F13–F24). `(modifier only)` sends just Ctrl, Shift, Alt or Win.',
          id: 'Tombol utama, dikelompokkan menjadi Letters, Numbers, Common (Enter, Esc, Tab, Space…), Symbols, Function (F1–F12), Navigation (panah, Home, Print Screen…), Numpad, dan Extended (F13–F24). `(modifier only)` hanya mengirim Ctrl, Shift, Alt, atau Win.',
        },
        ex: {
          en: '`F5` refreshes a web page. [[Win]] with `(modifier only)` opens the Start menu.',
          id: '`F5` memuat ulang halaman web. [[Win]] dengan `(modifier only)` membuka menu Start.',
        },
      },
      {
        id: 'f13-f24',
        name: 'F13–F24',
        text: {
          en: 'Keys that normal keyboards do not have. While Smart v2 is on, F13–F23 are its internal signals, so do not use them for native keys. `F24` is free.',
          id: 'Tombol yang tidak ada di keyboard biasa. Saat Smart v2 menyala, F13–F23 dipakai sebagai sinyal internalnya, jadi jangan dipakai untuk tombol native. `F24` bebas dipakai.',
        },
        ex: {
          en: 'Set K5 to `F24` and assign F24 as a hotkey in OBS. No other shortcut will clash with it.',
          id: 'Atur K5 ke `F24`, lalu pasang F24 sebagai hotkey di OBS. Tidak akan bentrok dengan shortcut lain.',
        },
      },
      {
        id: 'capture',
        name: { en: 'Cap (capture)', id: 'Cap (tangkap)' },
        text: {
          en: 'Click it, then press the shortcut on your keyboard instead of searching the list. Hold the modifiers first. Shortcuts that Windows uses itself, such as Win+L, have to be chosen from the list.',
          id: 'Klik, lalu tekan shortcut di keyboard tanpa perlu mencari di daftar. Tahan modifier lebih dulu. Shortcut yang dipakai Windows sendiri, seperti Win+L, harus dipilih dari daftar.',
        },
        ex: {
          en: '[[Cap]] → press Ctrl+Shift+T. The status line shows “Captured CTRL+SHIFT+T”.',
          id: '[[Cap]] → tekan Ctrl+Shift+T. Baris status menampilkan “Captured CTRL+SHIFT+T”.',
        },
      },
      {
        id: 'steps',
        name: { en: '+ Step (up to 5)', id: '+ Step (maksimal 5)' },
        text: {
          en: 'Adds another key press after the previous one. The macropad stores up to 5 steps and cannot wait between them. For pauses or longer sequences, use a Smart v2 macro. [[×]] removes a step.',
          id: 'Menambah penekanan tombol setelah langkah sebelumnya. Macropad menyimpan maksimal 5 langkah dan tidak bisa memberi jeda. Untuk jeda atau urutan lebih panjang, pakai macro Smart v2. [[×]] menghapus langkah.',
        },
        ex: {
          en: 'Copy a whole page: step 1 Ctrl+A, step 2 Ctrl+C.',
          id: 'Menyalin seluruh halaman: langkah 1 Ctrl+A, langkah 2 Ctrl+C.',
        },
      },
    ],
  },
  {
    id: 'media',
    title: { en: 'Media mode', id: 'Mode Media' },
    intro: {
      en: 'One media or system key per slot, stored in the macropad. What some of them do depends on Windows and the program in use.',
      id: 'Satu tombol media atau sistem per slot, tersimpan di macropad. Efek sebagian tombol bergantung pada Windows dan program yang dipakai.',
    },
    items: [
      {
        id: 'volume',
        name: 'Volume Up, Volume Down, Mute',
        text: {
          en: 'Changes or mutes the volume of the whole PC.',
          id: 'Mengubah atau membisukan volume seluruh PC.',
        },
        ex: {
          en: '↺ = Volume Down, PRESS = Mute, ↻ = Volume Up.',
          id: '↺ = Volume Down, PRESS = Mute, ↻ = Volume Up.',
        },
      },
      {
        id: 'playback',
        name: 'Play / Pause, Next Track, Previous Track, Stop Media',
        text: {
          en: 'Controls the player that Windows considers active, even when it is in the background.',
          id: 'Mengontrol pemutar yang dianggap aktif oleh Windows, bahkan saat di latar belakang.',
        },
        ex: {
          en: 'K1 = Previous Track, K2 = Play / Pause, K3 = Next Track to control Spotify while you work.',
          id: 'K1 = Previous Track, K2 = Play / Pause, K3 = Next Track untuk mengontrol Spotify sambil bekerja.',
        },
      },
      {
        id: 'brightness',
        name: 'Brightness Up, Brightness Down',
        text: {
          en: 'Changes the screen brightness. Usually works on laptop screens, not on external monitors.',
          id: 'Mengubah kecerahan layar. Umumnya berfungsi di layar laptop, bukan monitor eksternal.',
        },
        ex: {
          en: 'On a laptop: ↺ = Brightness Down, ↻ = Brightness Up on Layer 2.',
          id: 'Di laptop: ↺ = Brightness Down, ↻ = Brightness Up di Layer 2.',
        },
      },
      {
        id: 'calculator',
        name: 'Calculator',
        text: { en: 'Opens the Windows calculator.', id: 'Membuka kalkulator Windows.' },
        ex: {
          en: 'K6 = Calculator for quick sums while filling in a spreadsheet.',
          id: 'K6 = Calculator untuk hitungan cepat saat mengisi spreadsheet.',
        },
      },
      {
        id: 'screen-lock',
        name: 'Screen Lock',
        text: {
          en: 'Sends the lock-screen key. If your PC ignores it, use [[Key]] with [[Win]] + `L`.',
          id: 'Mengirim tombol kunci layar. Jika PC mengabaikannya, pakai [[Key]] dengan [[Win]] + `L`.',
        },
        ex: {
          en: 'Press it as you leave your desk.',
          id: 'Tekan saat meninggalkan meja.',
        },
      },
      {
        id: 'browser',
        name: 'Browser Home, Browser Back, Browser Forward, Favorites',
        text: {
          en: 'Browser keys: home page, previous page, next page and favorites. Support differs between browsers.',
          id: 'Tombol browser: beranda, halaman sebelumnya, halaman berikutnya, dan favorit. Dukungannya berbeda di tiap browser.',
        },
        ex: {
          en: '↺ = Browser Back, ↻ = Browser Forward to move through pages with the knob.',
          id: '↺ = Browser Back, ↻ = Browser Forward untuk berpindah halaman dengan knob.',
        },
      },
    ],
  },
  {
    id: 'mouse',
    title: { en: 'Mouse mode', id: 'Mode Mouse' },
    intro: {
      en: 'Mouse actions stored in the macropad. Send after each change.',
      id: 'Aksi mouse yang tersimpan di macropad. Kirim setelah tiap perubahan.',
    },
    items: [
      {
        id: 'click',
        name: 'Click',
        text: {
          en: 'Clicks at the current pointer position. In [[Btn]], choose `left`, `right` or `middle`; you can choose more than one.',
          id: 'Klik di posisi pointer saat ini. Di [[Btn]], pilih `left`, `right`, atau `middle`; boleh lebih dari satu.',
        },
        ex: {
          en: 'PRESS = Click, `middle`: point at a link and press the knob to open it in a new tab.',
          id: 'PRESS = Click, `middle`: arahkan ke link, lalu tekan knob untuk membukanya di tab baru.',
        },
      },
      {
        id: 'wheel',
        name: 'Scroll Wheel',
        text: {
          en: '[[Delta]] is how far to scroll, from -128 to 127. Positive scrolls up, negative scrolls down.',
          id: '[[Delta]] adalah jarak scroll, dari -128 sampai 127. Positif ke atas, negatif ke bawah.',
        },
        ex: {
          en: '↺ = Delta `2`, ↻ = Delta `-2` to scroll with the knob.',
          id: '↺ = Delta `2`, ↻ = Delta `-2` untuk scroll dengan knob.',
        },
      },
      {
        id: 'move',
        name: 'Move',
        text: {
          en: 'Moves the pointer from where it is. [[DX/DY]] go from -128 to 127: positive DX is right, positive DY is down.',
          id: 'Menggerakkan pointer dari posisinya sekarang. [[DX/DY]] dari -128 sampai 127: DX positif ke kanan, DY positif ke bawah.',
        },
        ex: {
          en: 'DX `10`, DY `0` moves the pointer slightly to the right each time.',
          id: 'DX `10`, DY `0` menggeser pointer sedikit ke kanan setiap kali.',
        },
      },
      {
        id: 'drag',
        name: 'Drag',
        text: {
          en: 'Moves the pointer while holding the buttons chosen in [[Btn]]. Uses the same [[DX/DY]] as Move.',
          id: 'Menggerakkan pointer sambil menahan tombol yang dipilih di [[Btn]]. Memakai [[DX/DY]] yang sama dengan Move.',
        },
        ex: {
          en: '`middle`, DX `0`, DY `20` drags the view downward a little in many 3D programs.',
          id: '`middle`, DX `0`, DY `20` menggeser tampilan sedikit ke bawah di banyak program 3D.',
        },
      },
      {
        id: 'mod',
        name: 'Mod (None, Ctrl, Shift, Alt)',
        text: {
          en: 'Holds one keyboard key during the mouse action.',
          id: 'Menahan satu tombol keyboard selama aksi mouse.',
        },
        ex: {
          en: 'Scroll Wheel with Mod = `Ctrl` zooms in and out in browsers.',
          id: 'Scroll Wheel dengan Mod = `Ctrl` memperbesar dan memperkecil tampilan di browser.',
        },
      },
    ],
  },
  {
    id: 'gestures',
    title: { en: 'Smart v2 gestures', id: 'Gestur Smart v2' },
    intro: {
      en: 'One Smart v2 key can hold up to three actions. A dot on a tab means it already has one.',
      id: 'Satu tombol Smart v2 bisa memuat hingga tiga aksi. Titik pada tab berarti aksinya sudah diisi.',
    },
    items: [
      {
        id: 'tap',
        name: 'Tap',
        text: {
          en: 'A single press. With only Tap set, the action runs as soon as the key goes down, which is best for the knob.',
          id: 'Satu kali tekan. Jika hanya Tap yang diisi, aksi langsung berjalan saat tombol ditekan. Paling cocok untuk knob.',
        },
        ex: { en: 'Tap K1 = paste your email address.', id: 'Tap K1 = paste alamat email.' },
      },
      {
        id: 'double',
        name: '2× Tap',
        text: {
          en: 'Two quick presses. Works on all layers. When it is set, a single Tap waits 0.22 seconds to see whether a second press follows.',
          id: 'Dua kali tekan dengan cepat. Berfungsi di semua layer. Jika diisi, Tap tunggal menunggu 0,22 detik untuk memastikan tidak ada tekanan kedua.',
        },
        ex: {
          en: 'Tap = Snap Left, 2× Tap = Snap Right on the same key.',
          id: 'Tap = Snap Left, 2× Tap = Snap Right di tombol yang sama.',
        },
      },
      {
        id: 'hold',
        name: 'Hold',
        text: {
          en: 'Hold the key for 0.36 seconds. Layer 1 only, because the macropad does not report holds on Layers 2 and 3. When it is set, Tap runs as you release the key.',
          id: 'Tahan tombol selama 0,36 detik. Hanya di Layer 1, karena macropad tidak melaporkan tombol yang ditahan di Layer 2 dan 3. Jika diisi, Tap berjalan saat tombol dilepas.',
        },
        ex: {
          en: 'Tap = Minimize, Hold = Close Window. A quick press can no longer close it by accident.',
          id: 'Tap = Minimize, Hold = Close Window. Tekanan singkat tidak akan menutup jendela tanpa sengaja.',
        },
      },
      {
        id: 'test',
        name: '▶ Test',
        text: {
          en: 'Runs the action now, without pressing the macropad. It acts on the active window, and that is Macromation itself while you click. Actions such as Close Window, Snippet and Focused volume are better tested with the real key.',
          id: 'Menjalankan aksi sekarang tanpa menekan macropad. Aksi mengenai jendela aktif, yaitu Macromation sendiri saat kamu mengklik. Aksi seperti Close Window, Snippet, dan volume Focused lebih baik dites dengan tombol aslinya.',
        },
        ex: {
          en: 'Launch with `https://github.com` → [[▶ Test]] opens your browser.',
          id: 'Launch dengan `https://github.com` → [[▶ Test]] membuka browser.',
        },
      },
      {
        id: 'trigger',
        name: { en: 'Trigger chip (F13–F23)', id: 'Trigger chip (F13–F23)' },
        text: {
          en: 'The hidden signal the macropad sends for this slot. Macromation catches it, so other programs never see it. You only need it for troubleshooting.',
          id: 'Sinyal tersembunyi yang dikirim macropad untuk slot ini. Macromation menangkapnya, jadi program lain tidak melihatnya. Hanya perlu untuk mencari masalah.',
        },
        ex: {
          en: 'K1 is `F13` on Layer 1, `F22 → F13` on Layer 2 and `F23 → F13` on Layer 3.',
          id: 'K1 adalah `F13` di Layer 1, `F22 → F13` di Layer 2, dan `F23 → F13` di Layer 3.',
        },
      },
    ],
  },
  {
    id: 'actions',
    title: { en: 'Smart v2 actions', id: 'Aksi Smart v2' },
    intro: {
      en: 'The choices in the [[Action]] list, with all their options.',
      id: 'Pilihan di daftar [[Action]], lengkap dengan semua opsinya.',
    },
    items: [
      {
        id: 'disabled',
        name: '— Disabled —',
        text: {
          en: 'This gesture does nothing.',
          id: 'Gestur ini tidak melakukan apa pun.',
        },
        ex: {
          en: 'Choose it for [[2× Tap]] to remove that action and make Tap instant again.',
          id: 'Pilih untuk [[2× Tap]] agar aksi itu terhapus dan Tap kembali instan.',
        },
      },
      {
        id: 'volume',
        name: 'Per-App / Master Volume',
        text: {
          en: 'Changes the volume of one app or of the whole PC. The app must have played sound since it was opened.',
          id: 'Mengubah volume satu aplikasi atau seluruh PC. Aplikasi harus sudah pernah mengeluarkan suara sejak dibuka.',
        },
        ex: {
          en: 'Turn Spotify down while gaming, without leaving the game.',
          id: 'Kecilkan Spotify saat bermain game, tanpa keluar dari game.',
        },
      },
      {
        id: 'volume-target',
        name: { en: 'Volume: Target', id: 'Volume: Target' },
        text: {
          en: '[[Focused]] is the app you are using, [[Master]] is the whole PC. You can also choose an app that is playing sound from [[Pick…]] or type part of its process name.',
          id: '[[Focused]] adalah aplikasi yang sedang dipakai, [[Master]] adalah seluruh PC. Bisa juga memilih aplikasi yang sedang bersuara dari [[Pick…]] atau mengetik sebagian nama prosesnya.',
        },
        ex: {
          en: 'Type `chrome` to control Google Chrome wherever you are.',
          id: 'Ketik `chrome` untuk mengatur Google Chrome dari mana pun.',
        },
      },
      {
        id: 'volume-step',
        name: 'Volume: Adjust +/− %, Toggle Mute, Set Exact %',
        text: {
          en: '[[Adjust +/− %]] adds or subtracts the number (use a minus sign to lower). [[Toggle Mute]] mutes and unmutes. [[Set Exact %]] jumps to that volume.',
          id: '[[Adjust +/− %]] menambah atau mengurangi sebesar angkanya (pakai tanda minus untuk menurunkan). [[Toggle Mute]] membisukan dan membunyikan lagi. [[Set Exact %]] langsung ke volume tersebut.',
        },
        ex: {
          en: '↺ = Adjust `-5`, PRESS = Toggle Mute, ↻ = Adjust `5`. Or K1 = Master, Set Exact `30` for late evenings.',
          id: '↺ = Adjust `-5`, PRESS = Toggle Mute, ↻ = Adjust `5`. Atau K1 = Master, Set Exact `30` untuk malam hari.',
        },
      },
      {
        id: 'snippet',
        name: 'Text Snippet / Paste',
        text: {
          en: 'Pastes saved text at the cursor. It can have several lines. Your clipboard is put back afterward. Do not store passwords here, because profiles are plain text.',
          id: 'Menempelkan teks tersimpan di posisi kursor. Boleh beberapa baris. Isi clipboard dikembalikan setelahnya. Jangan simpan kata sandi di sini, karena profil berupa teks biasa.',
        },
        ex: {
          en: 'A standard email reply:',
          id: 'Balasan email standar:',
        },
        code: {
          en: 'Thank you, I have received it.\nI will check it today.',
          id: 'Terima kasih, sudah saya terima.\nAkan saya cek hari ini.',
        },
      },
      {
        id: 'snippet-enter',
        name: { en: 'Snippet: press Enter after pasting', id: 'Snippet: Tekan Enter setelah paste' },
        text: {
          en: 'The checkbox [[Tekan Enter setelah paste]] presses Enter right after pasting, which sends the message in most chat apps.',
          id: 'Kotak [[Tekan Enter setelah paste]] menekan Enter tepat setelah paste, sehingga pesan langsung terkirim di sebagian besar aplikasi chat.',
        },
        ex: {
          en: 'Text `/mute` with the box checked runs the command in chat right away.',
          id: 'Teks `/mute` dengan kotak dicentang langsung menjalankan perintah di chat.',
        },
      },
      {
        id: 'macro',
        name: 'Unlimited Macro + Delay',
        text: {
          en: 'Runs any number of steps in order. Add them with [[+ Key]], [[+ Delay]] and [[+ Text]], and remove one with [[×]].',
          id: 'Menjalankan langkah sebanyak apa pun secara berurutan. Tambahkan dengan [[+ Key]], [[+ Delay]], dan [[+ Text]], dan hapus dengan [[×]].',
        },
        ex: {
          en: 'Open Notepad and write a title:',
          id: 'Membuka Notepad dan menulis judul:',
        },
        code: '+ Key    Win+R\n+ Delay  300 ms\n+ Text   notepad\n+ Key    Enter\n+ Delay  800 ms\n+ Text   Meeting notes',
      },
      {
        id: 'macro-key',
        name: 'Macro: + Key',
        text: {
          en: 'One key press or shortcut, with the same modifiers, list and [[Cap]] as Key mode. `Power`, `Num =`, `Non-US #` and `Non-US \\` do nothing in macros. Windows also blocks a few shortcuts from macros, such as Win+L and Ctrl+Alt+Del.',
          id: 'Satu tombol atau shortcut, dengan modifier, daftar, dan [[Cap]] yang sama seperti mode Key. `Power`, `Num =`, `Non-US #`, dan `Non-US \\` tidak berfungsi di macro. Windows juga memblokir beberapa shortcut dari macro, seperti Win+L dan Ctrl+Alt+Del.',
        },
        ex: {
          en: 'Ctrl+S, then Alt+F4: save and close.',
          id: 'Ctrl+S, lalu Alt+F4: simpan dan tutup.',
        },
      },
      {
        id: 'macro-delay',
        name: 'Macro: + Delay',
        text: {
          en: 'Waits before the next step, up to 15000 ms (1000 ms = 1 second). Use it when a window needs time to open.',
          id: 'Menunggu sebelum langkah berikutnya, maksimal 15000 ms (1000 ms = 1 detik). Gunakan saat jendela butuh waktu untuk terbuka.',
        },
        ex: {
          en: 'If the first letters go missing in the Notepad example, raise 800 to `1500`.',
          id: 'Jika huruf pertama hilang di contoh Notepad, naikkan 800 menjadi `1500`.',
        },
      },
      {
        id: 'macro-text',
        name: 'Macro: + Text',
        text: {
          en: 'Types one line of text without using the clipboard. For long text, Snippet is faster.',
          id: 'Mengetik satu baris teks tanpa memakai clipboard. Untuk teks panjang, Snippet lebih cepat.',
        },
        ex: {
          en: 'Fill in a form: Text `Budi` → Key `Tab` → Text `Jakarta`.',
          id: 'Mengisi formulir: Text `Budi` → Key `Tab` → Text `Jakarta`.',
        },
      },
      {
        id: 'window',
        name: 'Window Control',
        text: {
          en: 'Controls the window you are using. Choose the operation in [[Op]]; each one is listed below.',
          id: 'Mengontrol jendela yang sedang dipakai. Pilih operasinya di [[Op]]; semuanya dijelaskan di bawah.',
        },
        ex: {
          en: '[[Window Control]] → [[Op]] → [[Maximize]].',
          id: '[[Window Control]] → [[Op]] → [[Maximize]].',
        },
      },
      {
        id: 'window-pin',
        name: 'Window: Pin Always-on-Top',
        text: {
          en: 'Keeps the window above all others. Press again to undo.',
          id: 'Menjaga jendela tetap di atas yang lain. Tekan lagi untuk membatalkan.',
        },
        ex: {
          en: 'Pin a calculator or a small video over your document.',
          id: 'Pin kalkulator atau video kecil di atas dokumen.',
        },
      },
      {
        id: 'window-snap',
        name: 'Window: Snap Left, Snap Right',
        text: {
          en: 'Moves the window to the left or right half of the screen, like Win+← and Win+→.',
          id: 'Memindahkan jendela ke separuh kiri atau kanan layar, seperti Win+← dan Win+→.',
        },
        ex: {
          en: 'Browser on the left, notes on the right, with two key presses.',
          id: 'Browser di kiri, catatan di kanan, cukup dengan dua tombol.',
        },
      },
      {
        id: 'window-size',
        name: 'Window: Maximize, Minimize, Restore',
        text: {
          en: '[[Maximize]] fills the screen, [[Minimize]] hides the window in the taskbar, and [[Restore]] returns it to its normal size.',
          id: '[[Maximize]] memenuhi layar, [[Minimize]] menyembunyikan jendela ke taskbar, dan [[Restore]] mengembalikan ukuran normal.',
        },
        ex: {
          en: 'Tap = Maximize, 2× Tap = Restore.',
          id: 'Tap = Maximize, 2× Tap = Restore.',
        },
      },
      {
        id: 'window-close',
        name: 'Window: Close Window',
        text: {
          en: 'Closes the window as if you clicked X. Programs can still ask you to save.',
          id: 'Menutup jendela seperti mengklik X. Program tetap bisa menanyakan penyimpanan.',
        },
        ex: {
          en: 'Put it on Hold in Layer 1 to avoid closing things by accident.',
          id: 'Pasang di Hold pada Layer 1 agar tidak menutup sesuatu tanpa sengaja.',
        },
      },
      {
        id: 'window-desktop',
        name: 'Window: Desktop ←, Desktop →',
        text: {
          en: 'Switches to the previous or next Windows virtual desktop. Create desktops with Win+Ctrl+D.',
          id: 'Pindah ke virtual desktop Windows sebelumnya atau berikutnya. Buat desktop dengan Win+Ctrl+D.',
        },
        ex: {
          en: '↺ = Desktop ←, ↻ = Desktop → to move between work and personal desktops.',
          id: '↺ = Desktop ←, ↻ = Desktop → untuk berpindah antara desktop kerja dan pribadi.',
        },
      },
      {
        id: 'launch',
        name: 'Launch App / URL',
        text: {
          en: 'Opens a program, file, folder or web address written in [[Path]].',
          id: 'Membuka program, file, folder, atau alamat web yang ditulis di [[Path]].',
        },
        ex: {
          en: 'Any one of these works:',
          id: 'Salah satu dari ini bisa dipakai:',
        },
        code: 'notepad.exe\nC:\\Projects\nhttps://github.com\nms-settings:display',
      },
      {
        id: 'command',
        name: 'PowerShell Command',
        text: {
          en: 'Runs a PowerShell command in the background and shows the first line of its result in the popup. It is stopped after 15 seconds. Only use commands you understand.',
          id: 'Menjalankan perintah PowerShell di latar belakang dan menampilkan baris pertama hasilnya di popup. Dihentikan setelah 15 detik. Gunakan hanya perintah yang kamu pahami.',
        },
        ex: {
          en: 'The first line below shows the date and time in the popup. The second is a separate example that locks the PC:',
          id: 'Baris pertama menampilkan tanggal dan jam di popup. Baris kedua adalah contoh lain yang mengunci PC:',
        },
        code: 'Get-Date -Format "dddd, HH:mm"\nrundll32.exe user32.dll,LockWorkStation',
      },
      {
        id: 'webhook',
        name: 'HTTP Webhook',
        text: {
          en: 'Sends a request to a web address, for example for smart-home devices. Choose `POST` or `GET` depending on what the service asks for. The popup shows the reply; HTTP 200 means it worked.',
          id: 'Mengirim permintaan ke alamat web, misalnya untuk perangkat smart home. Pilih `POST` atau `GET` sesuai permintaan layanannya. Popup menampilkan balasannya; HTTP 200 berarti berhasil.',
        },
        ex: {
          en: 'Switch a lamp through a Home Assistant automation with the webhook ID “desk-lamp”:',
          id: 'Menyalakan lampu lewat automasi Home Assistant dengan webhook ID “desk-lamp”:',
        },
        code: 'POST  http://homeassistant.local:8123/api/webhook/desk-lamp',
      },
      {
        id: 'show-layer',
        name: 'Show Layer on Screen',
        text: {
          en: 'Shows every key of this layer and its settings in the center of the screen. It closes when you press any key, click or scroll; the key you press still does its job. Pressing the same key again only closes it. Add it to each layer you want to be able to show.',
          id: 'Menampilkan semua tombol layer ini beserta pengaturannya di tengah layar. Tertutup saat kamu menekan tombol apa pun, mengklik, atau scroll; tombol yang ditekan tetap menjalankan fungsinya. Menekan tombol yang sama hanya menutupnya. Pasang di tiap layer yang ingin bisa ditampilkan.',
        },
        ex: {
          en: 'Put it on K6 of all 3 layers. Forgot what a layer does? Press K6.',
          id: 'Pasang di K6 pada ketiga layer. Lupa isi layer? Tekan K6.',
        },
      },
      {
        id: 'cheatsheet',
        name: 'Show Cheat Sheet HUD',
        text: {
          en: 'Shows only the labels of this layer at the bottom right for about 3 seconds. It is smaller than the layer overlay and disappears by itself.',
          id: 'Hanya menampilkan label layer ini di kanan bawah selama sekitar 3 detik. Lebih kecil dari overlay layer dan hilang sendiri.',
        },
        ex: {
          en: 'Tap = Show Cheat Sheet HUD, 2× Tap = Show Layer on Screen for the details.',
          id: 'Tap = Show Cheat Sheet HUD, 2× Tap = Show Layer on Screen untuk detailnya.',
        },
      },
    ],
  },
  {
    id: 'context',
    title: { en: 'App contexts', id: 'App context' },
    intro: {
      en: 'Give the same key a different Smart v2 action in each app. It switches by itself when you change windows.',
      id: 'Beri tombol yang sama aksi Smart v2 berbeda di tiap aplikasi. Berganti otomatis saat kamu pindah jendela.',
    },
    items: [
      {
        id: 'select',
        name: 'Context · Global',
        text: {
          en: 'Chooses what you are editing: [[Context · Global]] applies everywhere, [[App · …]] only in that app.',
          id: 'Memilih yang sedang diedit: [[Context · Global]] berlaku di mana saja, [[App · …]] hanya di aplikasi itu.',
        },
        ex: {
          en: 'Choose [[App · VS Code (Code)]] on Layer 3 to see the example that comes with the default profile.',
          id: 'Pilih [[App · VS Code (Code)]] di Layer 3 untuk melihat contoh bawaan profil default.',
        },
      },
      {
        id: 'add',
        name: '+ App',
        text: {
          en: 'Creates a context. The key must already be Smart v2 in Global and sent to the macropad once. Only Smart v2 can be used in a context.',
          id: 'Membuat context. Tombolnya harus sudah Smart v2 di Global dan pernah dikirim ke macropad. Hanya Smart v2 yang bisa dipakai di context.',
        },
        ex: {
          en: 'Open Spotify → [[+ App]] → Running: `Spotify` → [[Create]] → [[K1]] → [[Smart v2]] → choose an action → [[Save]].',
          id: 'Buka Spotify → [[+ App]] → Running: `Spotify` → [[Create]] → [[K1]] → [[Smart v2]] → pilih aksi → [[Save]].',
        },
      },
      {
        id: 'running',
        name: 'Running',
        text: {
          en: 'Apps you used recently or that are playing sound. Choosing one fills in Name and Process.',
          id: 'Aplikasi yang baru dipakai atau sedang bersuara. Memilih salah satu akan mengisi Name dan Process.',
        },
        ex: {
          en: 'App not listed? Switch to it once, come back and click [[+ App]] again.',
          id: 'Aplikasi tidak ada? Buka sebentar, kembali ke sini, lalu klik [[+ App]] lagi.',
        },
      },
      {
        id: 'name',
        name: 'Name',
        text: {
          en: 'The name shown in the list and in popups. You can choose anything.',
          id: 'Nama yang tampil di daftar dan popup. Bebas.',
        },
        ex: { en: '`Browser`', id: '`Browser`' },
      },
      {
        id: 'process',
        name: 'Process',
        text: {
          en: 'The program’s process name, without `.exe`. Part of the name is enough, and commas separate several apps. If two contexts match, the first one in the list is used.',
          id: 'Nama proses program, tanpa `.exe`. Sebagian nama sudah cukup, dan koma memisahkan beberapa aplikasi. Jika dua context cocok, yang pertama di daftar yang dipakai.',
        },
        ex: {
          en: '`chrome, msedge, firefox` makes one context for three browsers.',
          id: '`chrome, msedge, firefox` membuat satu context untuk tiga browser.',
        },
      },
      {
        id: 'delete',
        name: { en: '× (delete context)', id: '× (hapus context)' },
        text: {
          en: 'Deletes the chosen context after asking you to confirm. Global keys are not affected.',
          id: 'Menghapus context yang dipilih setelah konfirmasi. Tombol Global tidak terpengaruh.',
        },
        ex: {
          en: 'Choose [[App · Spotify]] → [[×]] → [[Hapus]] → [[Save]].',
          id: 'Pilih [[App · Spotify]] → [[×]] → [[Hapus]] → [[Save]].',
        },
      },
    ],
  },
  {
    id: 'tabs',
    title: { en: 'Live, Map and Hex tabs', id: 'Tab Live, Map, dan Hex' },
    intro: {
      en: 'Tools for checking what is happening and for fixing a macropad whose keys are in a different order.',
      id: 'Alat untuk memeriksa apa yang terjadi dan memperbaiki macropad yang urutan tombolnya berbeda.',
    },
    items: [
      {
        id: 'live',
        name: 'Live',
        text: {
          en: '[[Focus]] is the active app, [[Context]] is the matching context, and the list shows the last 8 Smart v2 presses. Native keys do not appear here.',
          id: '[[Focus]] adalah aplikasi aktif, [[Context]] adalah context yang cocok, dan daftarnya menampilkan 8 tekanan Smart v2 terakhir. Tombol native tidak muncul di sini.',
        },
        ex: {
          en: 'Press a key and look for a line like this. No line means the slot has not been sent as Smart v2 yet:',
          id: 'Tekan tombol dan cari baris seperti ini. Jika tidak ada, slot belum dikirim sebagai Smart v2:',
        },
        code: '14:05:12 · L1 K1 (tap) → Snippet',
      },
      {
        id: 'map',
        name: 'Map',
        text: {
          en: 'Use this if pressing K1 triggers another key’s function. For each key K1 to K6, enter the hardware number it should use (0 to 11). The knob is fixed.',
          id: 'Gunakan jika menekan K1 menjalankan fungsi tombol lain. Untuk tiap tombol K1 sampai K6, isi nomor hardware yang dipakai (0 sampai 11). Knob tidak bisa diubah.',
        },
        ex: {
          en: 'K1 and K4 are swapped on your device: enter `3` for K1 and `0` for K4, then [[Apply]] → [[Send All →]] → [[Save]].',
          id: 'K1 dan K4 tertukar di perangkatmu: isi `3` untuk K1 dan `0` untuk K4, lalu [[Apply]] → [[Send All →]] → [[Save]].',
        },
      },
      {
        id: 'map-buttons',
        name: 'Map: Reset, Apply',
        text: {
          en: '[[Reset]] fills in the normal order 0 to 5. [[Apply]] uses the numbers shown. Reset only takes effect after Apply.',
          id: '[[Reset]] mengisi urutan normal 0 sampai 5. [[Apply]] memakai angka yang tampil. Reset baru berlaku setelah Apply.',
        },
        ex: {
          en: 'Back to normal: [[Reset]] → [[Apply]] → [[Send All →]].',
          id: 'Kembali ke normal: [[Reset]] → [[Apply]] → [[Send All →]].',
        },
      },
      {
        id: 'hex',
        name: 'Hex: Key, Layer, All 3 Layers',
        text: {
          en: 'Shows the raw data that would be sent for the slot, the layer or everything. Nothing is sent, so it works without a macropad.',
          id: 'Menampilkan data mentah yang akan dikirim untuk slot, layer, atau semuanya. Tidak ada yang dikirim, jadi bisa dipakai tanpa macropad.',
        },
        ex: {
          en: 'Click [[Key]] and copy the text into a bug report if a key behaves strangely.',
          id: 'Klik [[Key]] dan salin teksnya ke laporan bug jika tombol berperilaku aneh.',
        },
      },
    ],
  },
  {
    id: 'tray',
    title: { en: 'Tray icon', id: 'Ikon tray' },
    intro: {
      en: 'Macromation stays next to the Windows clock while it runs. Look behind the ^ arrow if you do not see it.',
      id: 'Macromation berada di dekat jam Windows selama berjalan. Cek di balik panah ^ jika tidak terlihat.',
    },
    items: [
      {
        id: 'badge',
        name: { en: 'Icon: 1, 2, 3 or II', id: 'Ikon: 1, 2, 3, atau II' },
        text: {
          en: 'The number is the layer of the last Smart v2 key you pressed. The macropad does not report layer changes, so the number changes only after a press. [[II]] means Smart v2 is paused.',
          id: 'Angkanya adalah layer dari tombol Smart v2 terakhir yang ditekan. Macropad tidak melaporkan pergantian layer, jadi angka baru berubah setelah tombol ditekan. [[II]] berarti Smart v2 dijeda.',
        },
        ex: {
          en: 'You switched to Layer 2 but the icon still shows 1: press any Smart v2 key on Layer 2.',
          id: 'Sudah pindah ke Layer 2 tetapi ikon masih 1: tekan tombol Smart v2 mana pun di Layer 2.',
        },
      },
      {
        id: 'open',
        name: 'Open Macromation Studio',
        text: {
          en: 'Opens the window. Double-clicking the icon does the same.',
          id: 'Membuka jendela. Klik dua kali pada ikon juga bisa.',
        },
        ex: {
          en: 'You closed the window with X and want to edit a key: double-click the icon.',
          id: 'Jendela sudah ditutup dengan X dan kamu ingin mengedit tombol: klik dua kali ikonnya.',
        },
      },
      {
        id: 'cheat',
        name: 'Show Layer Cheat Sheet',
        text: {
          en: 'Shows the labels of the layer in the icon for about 3 seconds.',
          id: 'Menampilkan label layer yang tertera di ikon selama sekitar 3 detik.',
        },
        ex: {
          en: 'A quick look at your keys without opening the window.',
          id: 'Melihat isi tombol sekilas tanpa membuka jendela.',
        },
      },
      {
        id: 'pause',
        name: 'Pause v2 Triggers / Resume v2 Triggers',
        text: {
          en: 'The same as the [[v2]] switch in the top bar.',
          id: 'Sama dengan saklar [[v2]] di bar atas.',
        },
        ex: {
          en: 'Pause before a presentation, resume afterward.',
          id: 'Jeda sebelum presentasi, lanjutkan sesudahnya.',
        },
      },
      {
        id: 'quit',
        name: 'Quit Macromation',
        text: {
          en: 'Closes everything, including the window. Unsaved changes are lost. Smart v2 stops; native keys keep working.',
          id: 'Menutup semuanya, termasuk jendela. Perubahan yang belum disimpan hilang. Smart v2 berhenti; tombol native tetap berfungsi.',
        },
        ex: {
          en: 'Quit before replacing the app folder with a new version.',
          id: 'Quit sebelum mengganti folder aplikasi dengan versi baru.',
        },
      },
    ],
  },
  {
    id: 'recipes',
    title: { en: 'Complete examples', id: 'Contoh lengkap' },
    intro: {
      en: 'Ready-made setups that combine several options.',
      id: 'Pengaturan siap tiru yang menggabungkan beberapa opsi.',
    },
    items: [
      {
        id: 'spotify',
        name: { en: 'Spotify knob while gaming', id: 'Knob Spotify saat bermain game' },
        text: {
          en: 'Controls the music only, so the game volume stays the same.',
          id: 'Hanya mengatur musik, jadi volume game tetap sama.',
        },
        ex: {
          en: 'Set these three slots, then [[Send Layer]] → [[Save]]:',
          id: 'Atur tiga slot ini, lalu [[Send Layer]] → [[Save]]:',
        },
        code: '↺      Per-App Volume   Spotify   Adjust  -5\nPRESS  Per-App Volume   Spotify   Toggle Mute\n↻      Per-App Volume   Spotify   Adjust  5',
      },
      {
        id: 'one-key-three',
        name: { en: 'Three window actions on one key', id: 'Tiga aksi jendela di satu tombol' },
        text: {
          en: 'Uses all three gestures, so it has to be on Layer 1.',
          id: 'Memakai ketiga gestur, jadi harus di Layer 1.',
        },
        ex: { en: 'K1 on Layer 1:', id: 'K1 di Layer 1:' },
        code: 'Tap     Window Control   Snap Left\n2× Tap  Window Control   Snap Right\nHold    Window Control   Close Window',
      },
      {
        id: 'per-app',
        name: { en: 'One key, different in each app', id: 'Satu tombol, berbeda di tiap aplikasi' },
        text: {
          en: 'K1 pastes a greeting normally, but opens the command palette in VS Code.',
          id: 'K1 biasanya menempelkan salam, tetapi membuka command palette di VS Code.',
        },
        ex: {
          en: 'Set K1 in Global and [[Send Key]] once. Then [[+ App]] → `Code` and set K1 again:',
          id: 'Atur K1 di Global dan [[Send Key]] satu kali. Lalu [[+ App]] → `Code` dan atur K1 lagi:',
        },
        code: 'Global    K1  Text Snippet   Halo!\nVS Code   K1  Macro          Ctrl+Shift+P',
      },
      {
        id: 'morning',
        name: { en: 'Start your workday with one key', id: 'Mulai kerja dengan satu tombol' },
        text: {
          en: 'One PowerShell command can open several things at once.',
          id: 'Satu perintah PowerShell bisa membuka beberapa hal sekaligus.',
        },
        ex: {
          en: 'Choose [[PowerShell Command]] and change the addresses to your own:',
          id: 'Pilih [[PowerShell Command]] dan ganti alamatnya dengan milikmu:',
        },
        code: 'Start-Process "https://mail.google.com"\nStart-Process "https://calendar.google.com"\nStart-Process "C:\\Projects"',
      },
    ],
  },
  {
    id: 'advanced',
    title: { en: 'Advanced', id: 'Lanjutan' },
    intro: {
      en: 'Extra options for people who edit files or run the app from source. Some have no button and must be added to the profile’s JSON: [[Out]], edit the file, [[In]], [[Save]].',
      id: 'Opsi tambahan bagi yang mengedit file atau menjalankan aplikasi dari kode sumber. Sebagian tidak punya tombol dan harus ditambahkan di JSON profil: [[Out]], edit filenya, [[In]], [[Save]].',
    },
    items: [
      {
        id: 'launch-args',
        name: { en: 'Launch: args', id: 'Launch: args' },
        text: {
          en: 'Extra options passed to the program, separated by spaces. An argument cannot itself contain a space. JSON only.',
          id: 'Opsi tambahan untuk program, dipisahkan spasi. Satu argumen tidak boleh memuat spasi. Hanya lewat JSON.',
        },
        ex: { en: 'Open a file in Notepad:', id: 'Membuka file di Notepad:' },
        code: '{ "kind": "launch", "label": "Todo", "target": "notepad.exe", "args": "C:\\\\Notes\\\\todo.txt" }',
      },
      {
        id: 'webhook-body',
        name: { en: 'Webhook: body', id: 'Webhook: body' },
        text: {
          en: 'JSON data sent with a POST request. Write it as one string with `\\"` for quotation marks. JSON only.',
          id: 'Data JSON yang dikirim bersama permintaan POST. Tulis sebagai satu string dengan `\\"` untuk tanda kutip. Hanya lewat JSON.',
        },
        ex: { en: 'Send a brightness value:', id: 'Mengirim nilai kecerahan:' },
        code: '{ "kind": "webhook", "label": "Lamp 50%", "method": "POST",\n  "url": "http://homeassistant.local:8123/api/webhook/desk-lamp",\n  "body": "{\\"brightness\\": 50}" }',
      },
      {
        id: 'command-output',
        name: { en: 'Command: showOutput', id: 'Command: showOutput' },
        text: {
          en: '`true` (default) shows the first line of the result. `false` shows only “Run: name”. JSON only.',
          id: '`true` (default) menampilkan baris pertama hasilnya. `false` hanya menampilkan “Run: nama”. Hanya lewat JSON.',
        },
        ex: { en: 'A cleanup command whose output you do not need:', id: 'Perintah yang hasilnya tidak perlu dilihat:' },
        code: '{ "kind": "command", "label": "Flush DNS", "command": "ipconfig /flushdns", "showOutput": false }',
      },
      {
        id: 'context-enabled',
        name: { en: 'Context: enabled', id: 'Context: enabled' },
        text: {
          en: '`false` switches a context off without deleting it. JSON only.',
          id: '`false` menonaktifkan context tanpa menghapusnya. Hanya lewat JSON.',
        },
        ex: { en: 'Pause the Spotify context:', id: 'Menonaktifkan sementara context Spotify:' },
        code: '{ "id": "ctx_spotify", "name": "Spotify", "appMatch": "Spotify", "enabled": false, "layers": [ … ] }',
      },
      {
        id: 'background',
        name: 'Macromation.exe --background',
        text: {
          en: 'Starts only the tray part, without the window. This is what Start with Windows uses.',
          id: 'Hanya menjalankan bagian tray, tanpa jendela. Inilah yang dipakai Start with Windows.',
        },
        ex: { en: 'In a shortcut or script:', id: 'Di shortcut atau skrip:' },
        code: 'Macromation.exe --background',
      },
      {
        id: 'port',
        name: 'PORT',
        text: {
          en: 'The app talks to its engine at `127.0.0.1:11890`, reachable only from this PC. Set `PORT` if another program already uses that number.',
          id: 'Aplikasi berkomunikasi dengan mesinnya di `127.0.0.1:11890`, yang hanya bisa diakses dari PC ini. Atur `PORT` jika nomor itu sudah dipakai program lain.',
        },
        ex: { en: 'In PowerShell, from the app folder:', id: 'Di PowerShell, dari folder aplikasi:' },
        code: '$env:PORT = "11900"; .\\Macromation.exe',
      },
      {
        id: 'source-files',
        name: 'Start Macropad Studio.bat, Start Background Companion.vbs',
        text: {
          en: 'Only when running from source, with Node.js 18 or newer. The `.bat` builds what is missing and opens the app; the `.vbs` starts only the tray part.',
          id: 'Hanya jika dijalankan dari kode sumber, dengan Node.js 18 atau lebih baru. File `.bat` membangun yang belum ada lalu membuka aplikasi; file `.vbs` hanya menjalankan bagian tray.',
        },
        ex: {
          en: 'After downloading the source, double-click `Start Macropad Studio.bat` the first time.',
          id: 'Setelah mengunduh kode sumber, klik dua kali `Start Macropad Studio.bat` untuk pertama kali.',
        },
      },
      {
        id: 'release',
        name: 'build-release.ps1',
        text: {
          en: 'Creates a ZIP that includes Node.js, so other people can use the app without installing anything else.',
          id: 'Membuat ZIP yang sudah berisi Node.js, sehingga orang lain bisa memakai aplikasi tanpa menginstal apa pun lagi.',
        },
        ex: { en: 'The result is `dist\\Macromation-v2-win64.zip`:', id: 'Hasilnya `dist\\Macromation-v2-win64.zip`:' },
        code: 'powershell -ExecutionPolicy Bypass -File .\\build-release.ps1',
      },
    ],
  },
  {
    id: 'trouble',
    title: { en: 'Troubleshooting', id: 'Mengatasi masalah' },
    intro: {
      en: 'Common problems and the messages the app shows.',
      id: 'Masalah umum dan pesan yang ditampilkan aplikasi.',
    },
    items: [
      {
        id: 'usb-needed',
        name: '“Colokkan USB macropad dulu.” / “Kirim layout perlu kabel USB.”',
        text: {
          en: 'Sending needs a USB cable, even when Bluetooth is connected. Some cables only charge; try one that carries data.',
          id: 'Pengiriman perlu kabel USB, walau Bluetooth tersambung. Sebagian kabel hanya untuk mengisi daya; coba kabel data.',
        },
        ex: {
          en: 'Plug in the cable, wait for [[USB]], then click [[Send Key]] again.',
          id: 'Colokkan kabel, tunggu [[USB]], lalu klik [[Send Key]] lagi.',
        },
      },
      {
        id: 'v2-nothing',
        name: { en: 'A Smart v2 key does nothing', id: 'Tombol Smart v2 tidak berfungsi' },
        text: {
          en: 'Check that [[v2]] is on, that Macromation is running, and that the slot was sent once after becoming Smart v2. Then press it with the [[Live]] tab open.',
          id: 'Pastikan [[v2]] menyala, Macromation berjalan, dan slot sudah dikirim sekali setelah menjadi Smart v2. Lalu tekan tombolnya sambil membuka tab [[Live]].',
        },
        ex: {
          en: 'Live shows “(belum diset di profil aktif)”: the key works, but this profile has no Smart v2 action for that slot.',
          id: 'Live menampilkan “(belum diset di profil aktif)”: tombolnya berfungsi, tetapi profil ini belum punya aksi Smart v2 untuk slot itu.',
        },
      },
      {
        id: 'admin',
        name: { en: 'Smart v2 stops working in one program', id: 'Smart v2 tidak berfungsi di satu program' },
        text: {
          en: 'Windows keeps normal programs from controlling ones that run as administrator. Start that program normally if you can.',
          id: 'Windows mencegah program biasa mengontrol program yang berjalan sebagai administrator. Jalankan program itu secara biasa jika bisa.',
        },
        ex: {
          en: 'Snippets work in Notepad but not in a terminal opened with “Run as administrator”.',
          id: 'Snippet berfungsi di Notepad tetapi tidak di terminal yang dibuka dengan “Run as administrator”.',
        },
      },
      {
        id: 'audio-session',
        name: '“Audio session … belum aktif.”',
        text: {
          en: 'The app has not played any sound yet, or its process has a different name.',
          id: 'Aplikasi belum mengeluarkan suara, atau nama prosesnya berbeda.',
        },
        ex: {
          en: 'Play a song first, then choose the app from [[Pick…]] instead of typing its name.',
          id: 'Putar lagu dulu, lalu pilih aplikasinya dari [[Pick…]], bukan mengetik namanya.',
        },
      },
      {
        id: 'context-only-v2',
        name: '“App Context hanya untuk Smart v2.”',
        text: {
          en: 'Native presets cannot be used in an app context.',
          id: 'Preset native tidak bisa dipakai di app context.',
        },
        ex: {
          en: 'For Ctrl+C in one app only, use [[Smart v2]] → [[Unlimited Macro + Delay]] → [[+ Key]].',
          id: 'Untuk Ctrl+C di satu aplikasi saja, pakai [[Smart v2]] → [[Unlimited Macro + Delay]] → [[+ Key]].',
        },
      },
      {
        id: 'name-process',
        name: '“Isi Name & Process.”',
        text: {
          en: 'Both fields are needed to create an app context.',
          id: 'Kedua kolom wajib diisi untuk membuat app context.',
        },
        ex: {
          en: 'Name `VS Code`, Process `Code`.',
          id: 'Name `VS Code`, Process `Code`.',
        },
      },
      {
        id: 'invalid-json',
        name: '“Invalid profile JSON”',
        text: {
          en: 'The imported file is not a Macromation profile; a profile always has exactly 3 layers.',
          id: 'File yang diimpor bukan profil Macromation; profil selalu punya tepat 3 layer.',
        },
        ex: {
          en: 'Click [[Out]] to export a working profile and compare the two files.',
          id: 'Klik [[Out]] untuk mengekspor profil yang benar, lalu bandingkan kedua file.',
        },
      },
      {
        id: 'offline',
        name: '“Offline”',
        text: {
          en: 'The window cannot reach the engine. Open Macromation again; it restarts the engine if needed.',
          id: 'Jendela tidak bisa menghubungi mesin aplikasi. Buka Macromation lagi; mesinnya akan dijalankan ulang bila perlu.',
        },
        ex: {
          en: 'Tray icon → [[Quit Macromation]] if it is there, then start `Macromation.exe`.',
          id: 'Ikon tray → [[Quit Macromation]] jika masih ada, lalu jalankan `Macromation.exe`.',
        },
      },
    ],
  },
];
