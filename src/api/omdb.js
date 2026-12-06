import { OMDB_API_KEY, OMDB_BASE_URL } from '../config';
import { mockDetails, mockSearch } from '../mockData';

export const PAGE_SIZE = 10;

export const isMockMode = OMDB_API_KEY.trim() === '';

async function request(params) {
  const query = Object.entries({ apikey: OMDB_API_KEY.trim(), ...params })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&');

  let response;
  try {
    response = await fetch(`${OMDB_BASE_URL}?${query}`);
  } catch {
    throw new Error('Network error. Check your internet connection and try again.');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Unexpected response from OMDb (status ${response.status}).`);
  }

  if (data.Response === 'False') {
    if (data.Error === 'Invalid API key!') {
      throw new Error('Invalid OMDb API key. Check the key in src/config.js.');
    }
    throw new Error(data.Error || 'Something went wrong. Please try again.');
  }
  return data;
}

export async function searchMovies(query, page = 1) {
  if (isMockMode) {
    return mockSearch(query, page);
  }

  try {
    const data = await request({ s: query, page });
    return {
      movies: data.Search || [],
      total: parseInt(data.totalResults, 10) || 0,
    };
  } catch (error) {
    if (error.message === 'Movie not found!') {
      return { movies: [], total: 0 };
    }
    if (error.message === 'Too many results.') {
      throw new Error('Too many results. Try a longer, more specific title.');
    }
    throw error;
  }
}

export async function getMovieDetails(imdbID) {
  if (isMockMode) {
    return mockDetails(imdbID);
  }
  return request({ i: imdbID, plot: 'full' });
}

export function cleanValue(value) {
  if (value === undefined || value === null) {
    return null;
  }
  const text = String(value).trim();
  return text === '' || text === 'N/A' ? null : text;
}
