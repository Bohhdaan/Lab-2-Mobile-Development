const movie = (imdbID, Title, Year, Genre, Director, Runtime, Plot) => ({
  imdbID,
  Title,
  Year,
  Type: 'movie',
  Poster: 'N/A',
  Genre,
  Director,
  Runtime,
  Plot,
  Rated: 'N/A',
  Released: 'N/A',
  Writer: 'N/A',
  Actors: 'N/A',
  Language: 'English',
  Country: 'United States',
  Awards: 'N/A',
  imdbRating: 'N/A',
  imdbVotes: 'N/A',
  Metascore: 'N/A',
  Ratings: [],
});

export const mockMovies = [
  movie('tt0076759', 'Star Wars: Episode IV - A New Hope', '1977', 'Action, Adventure, Fantasy', 'George Lucas', '121 min', 'A farm boy joins a band of rebels to rescue a princess and stand against a galactic empire.'),
  movie('tt0080684', 'Star Wars: Episode V - The Empire Strikes Back', '1980', 'Action, Adventure, Fantasy', 'Irvin Kershner', '124 min', 'The rebels scatter after a crushing defeat while a young pilot begins his training.'),
  movie('tt0086190', 'Star Wars: Episode VI - Return of the Jedi', '1983', 'Action, Adventure, Fantasy', 'Richard Marquand', '131 min', 'The rebellion makes its final move against the empire and its new battle station.'),
  movie('tt0120915', 'Star Wars: Episode I - The Phantom Menace', '1999', 'Action, Adventure, Fantasy', 'George Lucas', '136 min', 'Two Jedi discover a gifted boy while protecting a young queen.'),
  movie('tt0121765', 'Star Wars: Episode II - Attack of the Clones', '2002', 'Action, Adventure, Fantasy', 'George Lucas', '142 min', 'A growing separatist movement pushes the galaxy toward war.'),
  movie('tt0121766', 'Star Wars: Episode III - Revenge of the Sith', '2005', 'Action, Adventure, Fantasy', 'George Lucas', '140 min', 'The clone wars near their end as a Jedi is drawn toward the dark side.'),
  movie('tt2488496', 'Star Wars: Episode VII - The Force Awakens', '2015', 'Action, Adventure, Sci-Fi', 'J.J. Abrams', '138 min', 'A scavenger and a defector are pulled into a new conflict decades after the empire fell.'),
  movie('tt2527336', 'Star Wars: Episode VIII - The Last Jedi', '2017', 'Action, Adventure, Fantasy', 'Rian Johnson', '152 min', 'A young hero seeks guidance from a reclusive master as the resistance is hunted.'),
  movie('tt2527338', 'Star Wars: Episode IX - The Rise of Skywalker', '2019', 'Action, Adventure, Fantasy', 'J.J. Abrams', '141 min', 'The remaining resistance faces an old enemy in a final confrontation.'),
  movie('tt3748528', 'Rogue One: A Star Wars Story', '2016', 'Action, Adventure, Sci-Fi', 'Gareth Edwards', '133 min', 'A band of rebels sets out to steal the plans of a planet-destroying weapon.'),
  movie('tt3778644', 'Solo: A Star Wars Story', '2018', 'Action, Adventure, Sci-Fi', 'Ron Howard', '135 min', 'A young smuggler takes on a dangerous heist that shapes his future.'),
  movie('tt0796366', 'Star Trek', '2009', 'Action, Adventure, Sci-Fi', 'J.J. Abrams', '127 min', 'A new crew comes together aboard the Enterprise to stop a vengeful enemy.'),
  movie('tt1408101', 'Star Trek Into Darkness', '2013', 'Action, Adventure, Sci-Fi', 'J.J. Abrams', '132 min', 'The Enterprise crew hunts a dangerous fugitive from within their own ranks.'),
  movie('tt1517451', 'A Star Is Born', '2018', 'Drama, Music, Romance', 'Bradley Cooper', '136 min', 'A seasoned musician helps a young singer find fame as his own career fades.'),
  movie('tt0372784', 'Batman Begins', '2005', 'Action, Crime, Drama', 'Christopher Nolan', '140 min', 'A billionaire trains to become a vigilante and protect his city.'),
  movie('tt0468569', 'The Dark Knight', '2008', 'Action, Crime, Drama', 'Christopher Nolan', '152 min', 'Batman faces a criminal mastermind who wants to plunge Gotham into chaos.'),
  movie('tt1345836', 'The Dark Knight Rises', '2012', 'Action, Drama, Thriller', 'Christopher Nolan', '164 min', 'Years later, Batman returns to face a new threat to Gotham.'),
  movie('tt1877830', 'The Batman', '2022', 'Action, Crime, Drama', 'Matt Reeves', '176 min', 'Batman investigates a serial killer targeting the city elite.'),
  movie('tt1375666', 'Inception', '2010', 'Action, Adventure, Sci-Fi', 'Christopher Nolan', '148 min', 'A thief who steals secrets through dreams is asked to plant an idea instead.'),
  movie('tt0816692', 'Interstellar', '2014', 'Adventure, Drama, Sci-Fi', 'Christopher Nolan', '169 min', 'Explorers travel through a wormhole in search of a new home for humanity.'),
];

const PAGE_SIZE = 10;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockSearch(query, page) {
  await wait(500);
  const text = query.toLowerCase();
  const matches = mockMovies.filter((m) => m.Title.toLowerCase().includes(text));
  const start = (page - 1) * PAGE_SIZE;
  const movies = matches
    .slice(start, start + PAGE_SIZE)
    .map(({ imdbID, Title, Year, Type, Poster }) => ({ imdbID, Title, Year, Type, Poster }));
  return { movies, total: matches.length };
}

export async function mockDetails(imdbID) {
  await wait(400);
  const found = mockMovies.find((m) => m.imdbID === imdbID);
  if (!found) {
    throw new Error('Movie not found!');
  }
  return found;
}
