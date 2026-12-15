import data from './clubs.json'
export type Country = keyof typeof data
export type Club = (typeof data.england.clubs)[number] & { aliases?: string[] }
export const countries = Object.keys(data) as Country[]
export const colors = ['#783acf', '#ed4659', '#008b75', '#ed9714']
export const saveKey = (country: Country) => 'football:2026-27:' + country
export const crest = (id: number) => '/crests/' + id + '.webp'
export function normalize(name: string) {
  return name
    .toLowerCase()
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\butd\b/g, 'united')
    .replace(
      /\b(fc|afc|cf|sc|ac|as|cd|sv|vfl|vfb|tsg|rc|us|aj|tsv|spvgg)\b/g,
      '',
    )
    .replace(/[^a-z0-9]/g, '')
}
const aliases: Record<string, string> = {
  Galatasaray: 'gs|gala|galatasaray sk',
  Fenerbahçe: 'fb|fener|fenerbahce sk',
  Beşiktaş: 'bjk|besiktas jk',
  Trabzonspor: 'ts|trabzon',
  'Amed Sportif': 'amed|amedspor|amed sk|amed sportif faaliyetler',
  Başakşehir: 'istanbul basaksehir|istanbul basaksehir fk|ibfk',
  Rizespor: 'caykur rizespor|rize',
  'Çorum FK': 'corum|corumspor',
  'Erzurumspor FK': 'erzurum|erzurumspor|bb erzurumspor',
  'Gaziantep FK': 'gaziantep|gaziantepspor',
  'Iğdır FK': 'igdir|igdir futbol kulubu|igdirspor',
  'Batman Petrolspor': 'batman|batman petrol',
  'Bodrum FK': 'bodrum|bodrumspor',
  Keçiörengücü: 'ankara keciorengucu|kecioren',
  'Esenler Erokspor': 'erokspor|esenler',
  'Fatih Karagümrük': 'karagumruk|fatih karagumruk sk',
  'Mardin 1969 Spor': 'mardin|mardinspor|mardin 1969',
  'Manisa Futbol Kulübü': 'manisa|manisa fk',
  'Van Spor Kulübü': 'van|vanspor|vanspor fk|van spor futbol kulubu',
  'Manchester United': 'man u|man united|mufc|manchester utd|man utd',
  'Manchester City': 'man city|mcfc',
  'Tottenham Hotspur': 'spurs|tottenham hotspurs',
  'Brighton & Hove Albion': 'brighton|brighton and hove albion',
  'Nottingham Forest': 'forest|nottm forest|notts forest',
  'West Bromwich Albion': 'west brom|wba',
  'Wolverhampton Wanderers': 'wolves',
  'Queens Park Rangers': 'qpr',
  'Milton Keynes Dons': 'mk dons',
  'Sheffield United': 'sheff united',
  'Sheffield Wednesday': 'sheff weds|sheff wednesday|sheffield weds',
  'West Ham United': 'west ham',
  'Crystal Palace': 'palace',
  'Newcastle United': 'newcastle',
  'Aston Villa': 'villa',
  'Preston North End': 'preston|pne',
  'Leyton Orient': 'orient',
  'Crewe Alexandra': 'crewe',
  'Notts County': 'notts',
  'Port Vale': 'vale',
  'Heart of Midlothian': 'hearts',
  Hibernian: 'hibs',
  'Inverness Caledonian Thistle': 'inverness|ict|inverness ct',
  'Greenock Morton': 'morton',
  'Queen of the South': 'qots',
  'Hamilton Academical': 'hamilton|hamilton accies',
  Airdrieonians: 'airdrie|airdrie united',
  'Spartans FC': 'the spartans',
  'Bayern Munich': 'bayern|bayern munchen|bayern muenchen',
  'Borussia Dortmund': 'dortmund|bvb',
  'Bayer Leverkusen': 'leverkusen|bayer 04 leverkusen',
  'Borussia Mönchengladbach': 'gladbach|monchengladbach|moenchengladbach',
  'Hamburg SV': 'hsv|hamburger sv',
  'FC Cologne': 'koln|1 fc koln|koeln',
  'RB Leipzig': 'leipzig',
  'Hertha Berlin': 'hertha|hertha bsc',
  'Werder Bremen': 'bremen',
  'Eintracht Frankfurt': 'frankfurt',
  '1. FC Union Berlin': 'union berlin',
  '1. FC Nürnberg': 'nurnberg|nuremberg',
  '1. FC Heidenheim 1846': 'heidenheim',
  '1. FC Magdeburg': 'magdeburg',
  'SpVgg Greuther Fürth': 'furth',
  'TSV Eintracht Braunschweig': 'braunschweig',
  'Dynamo Dresden': 'dresden',
  'Holstein Kiel': 'kiel',
  'Arminia Bielefeld': 'bielefeld',
  'Energie Cottbus': 'cottbus',
  'Athletic Club': 'bilbao|athletic bilbao|athletic club bilbao',
  'Atlético Madrid': 'atletico|atletico de madrid|atleti',
  Barcelona: 'barca',
  'Real Betis': 'betis|real betis balompie',
  'Real Sociedad': 'sociedad',
  Deportivo: 'deportivo la coruna|deportivo de la coruna|depor',
  'Celta Vigo': 'celta|celta de vigo',
  'Sporting Gijón': 'sporting de gijon',
  'Real Valladolid': 'valladolid',
  'Real Oviedo': 'oviedo',
  'RC Celta Fortuna': 'celta b|celta vigo b',
  'Real Sociedad II': 'real sociedad b',
  Internazionale: 'inter|inter milan|inter milano',
  Juventus: 'juve',
  'Hellas Verona': 'verona',
  'Paris Saint-Germain': 'psg|paris saint germain fc|paris st germain',
  Marseille: 'olympique de marseille|om',
  Lyon: 'olympique lyonnais|ol',
  'Stade Rennais': 'rennes',
  'Stade de Reims': 'reims',
  'Stade Laval': 'laval',
  'AS Nancy Lorraine': 'nancy',
  'Red Star FC 93': 'red star',
  'Rodez Aveyron': 'rodez',
  'Dijon FCO': 'dijon',
}
export function answers(clubs: Club[]) {
  const matches = new Map<string, Club>()
  const add = (s: string, c: Club) => matches.set(normalize(s), c)
  for (const c of clubs) {
    const short = c.name.replace(
      / (City|United|Athletic|Town|County|Wanderers|Rovers|Stanley|Albion|Argyle|Dons|Hotspur|Thistle|Foot|\d+)$/,
      '',
    )
    if (
      clubs.filter((other) => other.name.startsWith(short + ' ')).length === 1
    )
      add(short, c)
    for (const alias of c.aliases ?? []) add(alias, c)
    for (const a of aliases[c.name]?.split('|') || []) add(a, c)
  }
  for (const c of clubs) add(c.name, c)
  return matches
}
