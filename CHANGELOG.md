# Changelog

## [2.1.0] - 2026-12-15

### 🚀 Features

- Update details button style (#75) by @felixhirschfeld
- *(i18n)* Sync and fix French translations (#78) by @foXaCe
- Clean style blur bg option and fixes (#82) by @felixhirschfeld
- Show hltb stats on steam store pages (#80) by @KennethThomson
- Add position controls and native styling for the Steam Store box (#88) by @felixhirschfeld
- Add inline placement for stats on the steam store (#95) by @felixhirschfeld
- Cache refresh by release age and completeness (#99) by @felixhirschfeld

### 🐛 Bug Fixes

- Reject unrelated game matches (#90) by @felixhirschfeld
- Restore Details button styling and Store stats on Steam beta (#91) by @felixhirschfeld
- Remove steam store width restriction (#92) by @felixhirschfeld
- Match games by alternate Steam app ID (#97) by @felixhirschfeld
- Use Deckys default user agent for requests (#98) by @felixhirschfeld
- Match Bioshock Legacy Editions and GTA V Legacy again (#100) by @felixhirschfeld
- Retry game names without release to improve matching (#101) by @felixhirschfeld
- Restore HLTB stats for Broken Sword 3 (#102) by @felixhirschfeld

### 🚜 Refactor

- Replace findModuleChild with findModuleByExport (#85) by @ricewind012

### 💼 Other

- Quick access menu (#96) by @felixhirschfeld

## [2.0.12] - 2026-10-04

### 🚀 Features

- Add appearance controls and auto-refresh to HLTB bar (#70) by @beallio

### 🐛 Bug Fixes

- Game search after HLTB API update (#68) by @beallio

## [2.0.11] - 2026-09-16

### 🐛 Bug Fixes

- Retry hltb search with the en game title for localized games
- *(ci)* Build and test fork pull requests by @felixhirschfeld
- *(ci)* Build and test fork pull requests (#66) by @felixhirschfeld
- Guard context menu lookup and update Decky dependencies by @felixhirschfeld
- Restore HLTB loading on Steam Client beta (#65) by @felixhirschfeld
- Improve HLTB search for localized game titles (#50) by @felixhirschfeld

### 📚 Documentation

- Added information on how to send plugin update to the Decky Plugin Database by @morwy

## [2.0.10] - 2026-09-05

### 🐛 Bug Fixes

- Preserve nested HLTB search API paths (#63) by @beallio

## [2.0.9] - 2026-05-15

### 🐛 Bug Fixes

- Fixed crash after selecting multiple items and right-clicking on them in Desktop mode (#51) by @felixhirschfeld
- Recover HLTB auth after search endpoint changes (#55) by @felixhirschfeld

## [2.0.8] - 2026-04-09

### 🐛 Bug Fixes

- Restore functionality after recent HLTB API changes (#49) by @felixhirschfeld
- Adjustments for SteamOS Beta UI changes in v.3.7.20 (#48) by @skynetua

## [2.0.7] - 2026-02-11

### 🐛 Bug Fixes

- Changed "hours" in RU & UA translations (#36) by @chefranov
- Synced code with breaking changes in the HLTB API (#41) by @lonsdaleite

## [2.0.6] - 2025-12-03

### 🚀 Features

- Add es and es-419 translations (#33) by @andreesandoval

### 🐛 Bug Fixes

- Hltb info not loading - add auth token to request & improve search URL identification (#35) by @Lexodeus

## [2.0.5] - 2025-11-20

### 🚀 Features

- Added Italian translation (#19) by @Voralberg

### 🐛 Bug Fixes

- Adjusted normalize() tests to be in accordance to latest changes by @morwy
- React error on SteamOS 3.7.17 (#26) by @Lexodeus
- Added support for non-latin characters (#15) by @morwy
- Error entering app context menu (#29) by @Lexodeus

### 📚 Documentation

- Added more details on the current state of the HLTB API changes (#11) by @syrnyk
- Removed note about not being published in Decky store. by @morwy
- Added information about manual building of the project by @morwy
- Updated author name to emphasize contributors and clarify the maintained fork by @morwy

## [2.0.4] - 2025-01-04

### 🚀 Features

- Added dynamic retrieval of HLTB search API (#9) by @syrnyk

### 🐛 Bug Fixes

- Improved special chars handling  (#8) by @syrnyk

## [2.0.3] - 2024-12-30

### 🐛 Bug Fixes

- Handle special characters in game names preventing HLTB lookup (#7) by @morwy

### 📚 Documentation

- Added instruction for manual installation to README.md by @morwy
- Corrected download link for latest releases by @morwy

## [2.0.2] - 2024-12-29

### 🐛 Bug Fixes

- Syncing with HLTB API changes by @morwy

### 📚 Documentation

- Added information about HLTB API changes to README by @morwy

## [2.0.1] - 2024-12-14

### 🐛 Bug Fixes

- Update API to use appId again by @FrogTheFrog
- Add try / catch to fix plugin breaking in desktop mode by @eXhumer
- Syncing with HLTB API changes by @morwy

## [2.0.0] - 2024-09-12

### 🐛 Bug Fixes

- Library component splicing by @FrogTheFrog

## [1.5.0] - 2024-08-21

### 🚀 Features

- Cache API key on demand by @FrogTheFrog

### 🐛 Bug Fixes

- Use DOM to detect game launch transitions by @FrogTheFrog

## [1.4.5] - 2024-08-20

### 🚀 Features

- Migrate to new Decky API by @FrogTheFrog
- Fetch HLTB api key from website by @biokillos

### 🐛 Bug Fixes

- Use new path for app window patching by @FrogTheFrog

## [1.4.4] - 2024-08-04

### 🚀 Features

- Hltb integration into app page by @hulkrelax
- Add styles to work with the Clean Game View theme from CSS Loader by @hulkrelax
- Update cache every 12 hours by @hulkrelax
- Add option to remove "View Details" button by @hulkrelax
- Hide stats if there are none by @hulkrelax
- Add customization settings to stats by @hulkrelax
- Add localization support by @hulkrelax
- Add brazillian portuguese translations by @hulkrelax

### 🐛 Bug Fixes

- Wrong stat by @hulkrelax
- Address issue with no style set at all by @hulkrelax
- Handle accented characters, handle issues when games have same levenhtein distance by @hulkrelax
- Navigate to external web issue by @hulkrelax
- Special characters better normalized by @hulkrelax
- Better null handling by @hulkrelax
- Style issue with Clean styles by @hulkrelax

### 🎨 Styling

- Change button text by @hulkrelax

### 💼 Other

- Install pnpm globally by @hulkrelax
- Add image for decky store by @hulkrelax
- Include package.json in releases by @hulkrelax
- Release notes by @hulkrelax
- Update decky-frontend-lib by @Michsior14

<!-- generated by git-cliff -->
