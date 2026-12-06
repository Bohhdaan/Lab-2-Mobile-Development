# CineScope — Movie Browser (Project 2)

A dark, cinematic movie browser built with **React Native + Expo**. It searches the
[OMDb API](https://www.omdbapi.com/), shows results as a poster grid with pagination,
and opens a details screen for the selected title.

## Features

- Search movies, series and episodes by title (keyboard "Search" key or the arrow button)
- Poster grid that adapts to screen width (2–5 columns)
- Pagination with a **Load more** button: results are fetched 10 per page using OMDb's
  `page` parameter, so all results can be shown, not only the first 10
- Details screen with poster, title, year, rating, runtime, genres, IMDb / Metascore /
  Rotten Tomatoes ratings, plot, director, writer, cast, release date, language,
  country, awards, box office, production and a link to IMDb
- Stack navigation (`@react-navigation/native-stack`) with a back button
- Loading, empty, "no results" and error states with retry
- Placeholder artwork for titles without a poster, and missing (`N/A`) fields are hidden
- Demo mode with mock data while no API key is configured

## Requirements

- Node.js and npm (`node --version`, `npm --version`)
- The **Expo Go** app on your phone, or an iOS Simulator / Android Emulator

## Running the app

```bash
cd cinescope
npm install
npm start
```

Then scan the QR code with Expo Go (Android) or the Camera app (iOS).
Press `i` for the iOS Simulator or `a` for the Android Emulator.

## OMDb API key

1. Get a free key at https://www.omdbapi.com/apikey.aspx (it is emailed to you and must
   be activated through the link in that email).
2. Open **`src/config.js`** and paste it:

   ```js
   export const OMDB_API_KEY = 'your-key-here';
   ```

3. Restart the app (`npm start`, then reload).

While the key is empty, the app runs in **demo mode**: a banner is shown and searches use
the movies in `src/mockData.js` (try "star" — 14 results, so "Load more" is visible).

## Project structure

```
App.js                         Navigation container and stack navigator
src/config.js                  OMDb API key and base URL
src/theme.js                   Colours, fonts, spacing
src/mockData.js                Demo data used when no API key is set
src/api/omdb.js                Search, pagination and details requests, error handling
src/components/SearchBar.js    Search input with clear and submit buttons
src/components/MovieCard.js    Poster card shown in the results grid
src/components/Poster.js       Poster image with fallback placeholder
src/components/StateMessage.js Loading / empty / error states
src/screens/SearchScreen.js    Search and results screen
src/screens/MovieDetailsScreen.js  Movie details screen
```

## Libraries

Only libraries allowed by the assignment are used:

- `expo`, `react`, `react-native`, `prop-types`
- `@react-navigation/native`, `@react-navigation/native-stack` (React Navigation), plus
  `react-native-screens` and `react-native-safe-area-context`, which React Navigation
  requires as peer dependencies
- `@expo/vector-icons` (icons)
