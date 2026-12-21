export type Lang = 'en' | 'ru' | 'uz';

export const LANGS: Array<{ code: Lang; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'ru', label: 'RU' },
  { code: 'uz', label: 'UZ' },
];

export type SheetId = 'covers' | 'spines' | 'fix' | 'fix2';

export interface SheetInfo {
  url: string;
  w: number;
  h: number;
}

export const SHEETS: Record<SheetId, SheetInfo> = {
  covers: {
    url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_010644_837e04ca-2418-45c1-b8e0-0233265c4cd5.png&w=1744&q=85',
    w: 1744,
    h: 2336,
  },
  spines: {
    url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_010738_a3e47ead-18f2-4974-9468-06d16a25edc5.png&w=2688&q=85',
    w: 2688,
    h: 1152,
  },
  fix: {
    url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_010831_3ebb874b-93dc-433e-87ed-6299aba720f0.png&w=1520&q=85',
    w: 1520,
    h: 2688,
  },
  fix2: {
    url: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_092020_f96bc094-db7b-46de-9298-074a24e0a3b8.png&w=1520&q=85',
    w: 1520,
    h: 2688,
  },
};

export type CropBox = [sheet: SheetId, x: number, y: number, w: number, h: number];

export const CROP: Record<string, CropBox> = {
  'spine-valley': ['spines', 266, 31, 189, 1089],
  'cover-valley': ['covers', 497, 72, 344, 659],
  'spine-bluehour': ['spines', 492, 31, 189, 1089],
  'cover-bluehour': ['covers', 914, 72, 342, 659],
  'spine-river': ['fix', 197, 54, 324, 2566],
  'cover-river': ['covers', 1332, 72, 344, 659],
  'spine-summer': ['spines', 937, 31, 188, 1089],
  'cover-summer': ['covers', 74, 813, 344, 676],
  'spine-green': ['spines', 1157, 31, 185, 1090],
  'cover-green': ['covers', 497, 815, 344, 674],
  'spine-noon': ['spines', 44, 32, 184, 1088],
  'cover-noon': ['covers', 74, 72, 347, 659],
  'spine-observer': ['fix2', 371, 15, 349, 2655],
  'cover-observer': ['covers', 915, 815, 342, 675],
  'spine-birds': ['spines', 1573, 31, 183, 1089],
  'cover-birds': ['covers', 1331, 815, 345, 675],
  'spine-storm': ['fix2', 808, 15, 347, 2656],
  'cover-storm': ['covers', 74, 1571, 345, 681],
  'spine-tide': ['spines', 2012, 31, 188, 1089],
  'cover-tide': ['covers', 496, 1577, 343, 678],
  'spine-war': ['spines', 2236, 31, 189, 1089],
  'cover-war': ['covers', 913, 1579, 343, 676],
  'spine-door': ['spines', 2462, 31, 188, 1089],
  'cover-door': ['covers', 1331, 1579, 344, 677],
};

export function cropBgStyle(cropKey: string): {
  backgroundImage: string;
  backgroundSize: string;
  backgroundPosition: string;
} {
  const [sheetId, x, y, w, h] = CROP[cropKey];
  const { url, w: W, h: H } = SHEETS[sheetId];
  const sizeX = (W / w) * 100;
  const sizeY = (H / h) * 100;
  const posX = (x / (W - w)) * 100;
  const posY = (y / (H - h)) * 100;
  return {
    backgroundImage: `url("${url}")`,
    backgroundSize: `${sizeX.toFixed(4)}% ${sizeY.toFixed(4)}%`,
    backgroundPosition: `${posX.toFixed(4)}% ${posY.toFixed(4)}%`,
  };
}

export function posterImageAttrs(filmId: string): {
  href: string;
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const [sheetId, cx, cy, cw, ch] = CROP[`cover-${filmId}`];
  const { url, w: W, h: H } = SHEETS[sheetId];
  return {
    href: url,
    x: (-cx * 474) / cw,
    y: (-cy * 900) / ch,
    width: (W * 474) / cw,
    height: (H * 900) / ch,
  };
}

export interface UIStrings {
  pageTitle: string;
  brand: string;
  archive: string;
  navFilms: string;
  navAbout: string;
  navJournal: string;
  bgLeft: string;
  bgRight: string;
  openCursor: string;
  close: string;
  credit: string;
  watch: string;
  copyright: string;
  minUnit: string;
  prevAria: string;
  nextAria: string;
  openAria: string;
  shelfAria: string;
  timelineAria: string;
  langAria: string;
  menuAria: string;
  spineLabel: string;
  posterLabel: string;
  nowPlaying: string;
  sourceArchive: string;
  sourceYouTube: string;
  openYouTube: string;
  openArchive: string;
  fullMovieTag: string;
}

export const UI_STRINGS: Record<Lang, UIStrings> = {
  en: {
    pageTitle: 'Leon Vasari — Film Archive',
    brand: 'LEON VASARI',
    archive: 'FILM ARCHIVE',
    navFilms: 'FILMS',
    navAbout: 'ABOUT',
    navJournal: 'JOURNAL',
    bgLeft: 'CINEMA',
    bgRight: 'MEMORY',
    openCursor: 'OPEN',
    close: 'CLOSE',
    credit: 'Written and directed by Leon Vasari.',
    watch: 'WATCH THE FILM',
    copyright: '© LEON VASARI. ALL RIGHTS RESERVED.',
    minUnit: 'min',
    prevAria: 'Previous film',
    nextAria: 'Next film',
    openAria: 'Open film details',
    shelfAria: 'Curved VHS tape archive',
    timelineAria: 'Archive timeline 1955 to 1990',
    langAria: 'Select language',
    menuAria: 'Open archive details',
    spineLabel: 'spine',
    posterLabel: 'poster',
    nowPlaying: 'NOW SCREENING',
    sourceArchive: 'ARCHIVE',
    sourceYouTube: 'YOUTUBE',
    openYouTube: 'WATCH ON YOUTUBE',
    openArchive: 'ARCHIVE.ORG',
    fullMovieTag: 'Full public-domain feature',
  },
  ru: {
    pageTitle: 'Леон Вазари — Киноархив',
    brand: 'ЛЕОН ВАЗАРИ',
    archive: 'КИНОАРХИВ',
    navFilms: 'ФИЛЬМЫ',
    navAbout: 'ОБ АВТОРЕ',
    navJournal: 'ЖУРНАЛ',
    bgLeft: 'КИНО',
    bgRight: 'ПАМЯТЬ',
    openCursor: 'ОТКРЫТЬ',
    close: 'ЗАКРЫТЬ',
    credit: 'Сценарий и режиссура: Леон Вазари.',
    watch: 'СМОТРЕТЬ ФИЛЬМ',
    copyright: '© ЛЕОН ВАЗАРИ. ВСЕ ПРАВА ЗАЩИЩЕНЫ.',
    minUnit: 'мин',
    prevAria: 'Предыдущий фильм',
    nextAria: 'Следующий фильм',
    openAria: 'Открыть описание фильма',
    shelfAria: 'Изогнутая полка VHS-архива',
    timelineAria: 'Шкала архива с 1955 по 1990 год',
    langAria: 'Выбрать язык',
    menuAria: 'Открыть детали архива',
    spineLabel: 'корешок',
    posterLabel: 'постер',
    nowPlaying: 'СЕЙЧАС В ПРОСМОТРЕ',
    sourceArchive: 'АРХИВ',
    sourceYouTube: 'YOUTUBE',
    openYouTube: 'ОТКРЫТЬ НА YOUTUBE',
    openArchive: 'ARCHIVE.ORG',
    fullMovieTag: 'Полный фильм (общественное достояние)',
  },
  uz: {
    pageTitle: 'Leon Vazari — Kino Arxiv',
    brand: 'LEON VAZARI',
    archive: 'KINO ARXIV',
    navFilms: 'FILMLAR',
    navAbout: 'HAQIDA',
    navJournal: 'JURNAL',
    bgLeft: 'KINO',
    bgRight: 'XOTIRA',
    openCursor: 'OCHISH',
    close: 'YOPISH',
    credit: 'Ssenariy va rejissyorlik: Leon Vazari.',
    watch: "FILMNI KO'RISH",
    copyright: '© LEON VAZARI. BARCHA HUQUQLAR HIMOYALANGAN.',
    minUnit: 'daq',
    prevAria: 'Oldingi film',
    nextAria: 'Keyingi film',
    openAria: 'Film tafsilotlarini ochish',
    shelfAria: 'Egilgan VHS kino arxivi',
    timelineAria: 'Arxiv vaqt chizig‘i 1955–1990',
    langAria: 'Tilni tanlash',
    menuAria: 'Arxiv tafsilotlarini ochish',
    spineLabel: 'muqova cheti',
    posterLabel: 'afisha',
    nowPlaying: 'HOZIR NAMOYISHDA',
    sourceArchive: 'ARXIV',
    sourceYouTube: 'YOUTUBE',
    openYouTube: 'YOUTUBEDA OCHISH',
    openArchive: 'ARCHIVE.ORG',
    fullMovieTag: "To'liq klassik film (ochiq arxiv)",
  },
};

export interface FilmLocale {
  title: string;
  subtitle: string;
  genre: string;
  synopsis: string;
}

export interface MovieSource {
  realTitle: string;
  archiveId: string;
  youtubeId?: string;
  youtubeTitle?: string;
}

export interface Film {
  id: string;
  year: number;
  min: number;
  movie: MovieSource;
  t: Record<Lang, FilmLocale>;
}

export const FILMS: Film[] = [
  {
    id: 'valley',
    year: 1958,
    min: 104,
    movie: { realTitle: 'Meet John Doe (1941)', archiveId: 'meet_john_doe' },
    t: {
      en: {
        title: 'The Silent Valley',
        subtitle: 'ARCHIVE NO. 01 / 35MM RESTORATION',
        genre: 'Drama',
        synopsis:
          'A schoolteacher returns to the mountain village that exiled her father, and finds the valley has kept every one of its secrets.',
      },
      ru: {
        title: 'Тихая долина',
        subtitle: 'АРХИВ № 01 / РЕСТАВРАЦИЯ 35 ММ',
        genre: 'Драма',
        synopsis:
          'Школьная учительница возвращается в горную деревню, изгнавшую её отца, и узнаёт, что долина сохранила все свои тайны.',
      },
      uz: {
        title: 'Sokin vodiy',
        subtitle: 'ARXIV № 01 / 35 MM TIKLANGAN',
        genre: 'Drama',
        synopsis:
          "Maktab o'qituvchisi otasini quvg'in qilgan tog' qishlog'iga qaytadi va vodiy o'zining barcha sirlarini asrab qolganini anglaydi.",
      },
    },
  },
  {
    id: 'bluehour',
    year: 1962,
    min: 97,
    movie: { realTitle: 'Cyrano de Bergerac (1950)', archiveId: 'Cyrano_DeBergerac' },
    t: {
      en: {
        title: 'The Blue Hour',
        subtitle: 'ARCHIVE NO. 02 / ORIGINAL PRINT',
        genre: 'Romance',
        synopsis:
          'Over one long evening in a harbour town, a widow and a stranger trade small lies until the light runs out.',
      },
      ru: {
        title: 'Синий час',
        subtitle: 'АРХИВ № 02 / ОРИГИНАЛЬНАЯ КОПИЯ',
        genre: 'Мелодрама',
        synopsis:
          'Одним долгим вечером в портовом городе вдова и незнакомец обмениваются маленькой ложью, пока не гаснет свет.',
      },
      uz: {
        title: "Moviy soat",
        subtitle: 'ARXIV № 02 / ASL NUSXA',
        genre: 'Melodrama',
        synopsis:
          "Bandargoh shaharchasidagi uzoq bir oqshomda beva ayol va notanish odam yorug'lik so'ngunicha kichik yolg'onlar almashishadi.",
      },
    },
  },
  {
    id: 'river',
    year: 1964,
    min: 121,
    movie: { realTitle: 'Scarlet Street (1945)', archiveId: 'ScarletStreet' },
    t: {
      en: {
        title: 'River of Salt',
        subtitle: 'ARCHIVE NO. 03 / DIRECTOR EDITION',
        genre: 'Drama',
        synopsis:
          'Two brothers drag a salt barge downriver to a city that no longer wants anything they carry.',
      },
      ru: {
        title: 'Соляная река',
        subtitle: 'АРХИВ № 03 / РЕЖИССЁРСКАЯ ВЕРСИЯ',
        genre: 'Драма',
        synopsis:
          'Два брата тянут баржу с солью вниз по реке в город, которому больше не нужно ничего из того, что они везут.',
      },
      uz: {
        title: 'Tuz daryosi',
        subtitle: 'ARXIV № 03 / REJISSYOR TALQINI',
        genre: 'Drama',
        synopsis:
          "Ikki aka-uka tuz ortilgan kemani daryo bo'ylab o'zlari olib borayotgan narsaga endi muhtoj bo'lmagan shahar tomon tortib ketadi.",
      },
    },
  },
  {
    id: 'summer',
    year: 1966,
    min: 109,
    movie: { realTitle: 'The Red House (1947)', archiveId: 'TheRedHouse' },
    t: {
      en: {
        title: 'The Last Summer',
        subtitle: 'ARCHIVE NO. 04 / 35MM RESTORATION',
        genre: 'Drama',
        synopsis:
          'The summer before the dam floods their village, three friends set fire to everything they cannot take with them.',
      },
      ru: {
        title: 'Последнее лето',
        subtitle: 'АРХИВ № 04 / РЕСТАВРАЦИЯ 35 ММ',
        genre: 'Драма',
        synopsis:
          'Летом, перед тем как плотина затопит их деревню, трое друзей сжигают всё, что не могут унести с собой.',
      },
      uz: {
        title: "So'nggi yoz",
        subtitle: 'ARXIV № 04 / 35 MM TIKLANGAN',
        genre: 'Drama',
        synopsis:
          "To'g'on qishloqlarini suv ostida qoldirishidan oldingi yozda uch do'st o'zlari bilan olib ketolmaydigan hamma narsaga o't qo'yishadi.",
      },
    },
  },
  {
    id: 'green',
    year: 1969,
    min: 101,
    movie: {
      realTitle: 'Carnival of Souls (1962)',
      archiveId: 'CarnivalofSouls',
      youtubeId: 'vNYg4YWkp0k',
    },
    t: {
      en: {
        title: 'The Green Road',
        subtitle: 'ARCHIVE NO. 05 / UNCUT REEL',
        genre: 'Mystery',
        synopsis:
          'A surveyor mapping a forest road keeps finding the same footprints, always one day ahead of him.',
      },
      ru: {
        title: 'Зелёная дорога',
        subtitle: 'АРХИВ № 05 / ПОЛНАЯ ЛЕНТА',
        genre: 'Мистика',
        synopsis:
          'Геодезист, наносящий на карту лесную дорогу, снова и снова находит одни и те же следы — всегда на день впереди себя.',
      },
      uz: {
        title: "Yashil yo'l",
        subtitle: 'ARXIV № 05 / TO‘LIQ LENTA',
        genre: 'Sirli drama',
        synopsis:
          "O'rmon yo'lini xaritaga tushirayotgan mutaxassis har doim o'zidan bir kun oldinda qolgan bir xil izlariga duch kelaveradi.",
      },
    },
  },
  {
    id: 'noon',
    year: 1971,
    min: 112,
    movie: { realTitle: 'Angel and the Badman (1947)', archiveId: 'angel_and_the_badman' },
    t: {
      en: {
        title: 'Noon in Ashes',
        subtitle: 'ARCHIVE NO. 06 / SPECIAL EDITION',
        genre: 'Western',
        synopsis:
          'A rider crosses a white desert to settle an old debt, and learns too late who sent him.',
      },
      ru: {
        title: 'Полдень в пепле',
        subtitle: 'АРХИВ № 06 / СПЕЦИАЛЬНОЕ ИЗДАНИЕ',
        genre: 'Вестерн',
        synopsis:
          'Всадник пересекает белую пустыню, чтобы вернуть старый долг, и слишком поздно узнаёт, кто его послал.',
      },
      uz: {
        title: 'Kuldagi tush',
        subtitle: 'ARXIV № 06 / MAXSUS NASHR',
        genre: 'Vestern',
        synopsis:
          "Chavandoz eski qarzni uzish uchun oq cho'lni kesib o'tadi va uni kim yuborganini juda kech bilib oladi.",
      },
    },
  },
  {
    id: 'observer',
    year: 1973,
    min: 96,
    movie: { realTitle: 'The Stranger (1946)', archiveId: 'the_stranger_film' },
    t: {
      en: {
        title: 'The Observer',
        subtitle: 'ARCHIVE NO. 07 / ORIGINAL PRINT',
        genre: 'Thriller',
        synopsis:
          'A night watchman begins to suspect that the building he guards has started watching him back.',
      },
      ru: {
        title: 'Наблюдатель',
        subtitle: 'АРХИВ № 07 / ОРИГИНАЛЬНАЯ КОПИЯ',
        genre: 'Триллер',
        synopsis:
          'Ночной сторож начинает подозревать, что здание, которое он охраняет, само стало следить за ним.',
      },
      uz: {
        title: 'Kuzatuvchi',
        subtitle: 'ARXIV № 07 / ASL NUSXA',
        genre: 'Triller',
        synopsis:
          "Tungi qorovul o'zi qo'riqlayotgan bino endi uning o'zini kuzatayotganidan shubhalana boshlaydi.",
      },
    },
  },
  {
    id: 'birds',
    year: 1975,
    min: 118,
    movie: {
      realTitle: 'The Last Man on Earth (1964)',
      archiveId: 'the-last-man-on-earth-1964_20251031',
      youtubeId: 'VpyzMaij3Yw',
      youtubeTitle: 'Night of the Living Dead (1968)',
    },
    t: {
      en: {
        title: 'The Fallen Birds',
        subtitle: 'ARCHIVE NO. 08 / FESTIVAL CUT',
        genre: 'Drama',
        synopsis:
          'When the birds stop singing over a frontier town, the mayor’s daughter is the only one who goes looking for the reason.',
      },
      ru: {
        title: 'Упавшие птицы',
        subtitle: 'АРХИВ № 08 / ФЕСТИВАЛЬНАЯ КОПИЯ',
        genre: 'Драма',
        synopsis:
          'Когда над приграничным городком смолкают птицы, только дочь мэра отправляется искать причину.',
      },
      uz: {
        title: 'Qulagan qushlar',
        subtitle: 'ARXIV № 08 / FESTIVAL NUSXASI',
        genre: 'Drama',
        synopsis:
          "Chegara shaharchasi osmonida qushlar sayrashdan to'xtaganda, sababini izlashga faqat hokimning qizi yo'l oladi.",
      },
    },
  },
  {
    id: 'storm',
    year: 1978,
    min: 127,
    movie: { realTitle: 'Detour (1945)', archiveId: 'Detour' },
    t: {
      en: {
        title: 'Light in the Storm',
        subtitle: 'ARCHIVE NO. 09 / 35MM RESTORATION',
        genre: 'Drama',
        synopsis:
          'A lighthouse keeper and his son wait out a three-day storm with a shipwrecked sailor who will not give his name.',
      },
      ru: {
        title: 'Свет в буре',
        subtitle: 'АРХИВ № 09 / РЕСТАВРАЦИЯ 35 ММ',
        genre: 'Драма',
        synopsis:
          'Смотритель маяка и его сын пережидают трёхдневный шторм с потерпевшим крушение моряком, отказывающимся назвать своё имя.',
      },
      uz: {
        title: "Bo'rondagi nur",
        subtitle: 'ARXIV № 09 / 35 MM TIKLANGAN',
        genre: 'Drama',
        synopsis:
          "Mayoq qorovuli va uning o'g'li ismini aytishdan bosh tortayotgan halokatga uchragan dengizchi bilan uch kunlik bo'ronni kutishadi.",
      },
    },
  },
  {
    id: 'tide',
    year: 1981,
    min: 99,
    movie: { realTitle: 'The Hitch-Hiker (1953)', archiveId: 'the-hitch-hiker-1953-film-noir' },
    t: {
      en: {
        title: 'The Long Tide',
        subtitle: 'ARCHIVE NO. 10 / ARCHIVE REEL',
        genre: 'Drama',
        synopsis:
          'A fisherman’s wife counts the tides on the harbour wall while her husband’s boat fails to come home.',
      },
      ru: {
        title: 'Долгий прилив',
        subtitle: 'АРХИВ № 10 / АРХИВНАЯ КАТУШКА',
        genre: 'Драма',
        synopsis:
          'Жена рыбака считает приливы на портовой стене, пока лодка её мужа так и не возвращается домой.',
      },
      uz: {
        title: "Uzoq ko'tarilish",
        subtitle: 'ARXIV № 10 / ARXIV LENTASI',
        genre: 'Drama',
        synopsis:
          "Baliqchining rafiqasi erining qayig'i qaytib kelmas ekan, bandargoh devorida dengiz to'lqinlarini sanaydi.",
      },
    },
  },
  {
    id: 'war',
    year: 1985,
    min: 103,
    movie: { realTitle: 'His Girl Friday (1940)', archiveId: 'HisGirlFriday-1940' },
    t: {
      en: {
        title: 'A Quiet War',
        subtitle: 'ARCHIVE NO. 11 / ORIGINAL PRINT',
        genre: 'Comedy',
        synopsis:
          'Two neighbours fight a silent war over a garden wall for thirty years, and neither will say how it began.',
      },
      ru: {
        title: 'Тихая война',
        subtitle: 'АРХИВ № 11 / ОРИГИНАЛЬНАЯ КОПИЯ',
        genre: 'Комедия',
        synopsis:
          'Два соседа тридцать лет ведут молчаливую войну из-за садовой стены, и ни один не скажет, с чего она началась.',
      },
      uz: {
        title: 'Tinch urush',
        subtitle: 'ARXIV № 11 / ASL NUSXA',
        genre: 'Komediya',
        synopsis:
          "Ikki qo'shni bog' devori uchun o'ttiz yil davomida jim urush olib borishadi va ikkalasi ham buning qanday boshlanganini aytmaydi.",
      },
    },
  },
  {
    id: 'door',
    year: 1989,
    min: 114,
    movie: { realTitle: 'House on Haunted Hill (1959)', archiveId: 'HouseOnHauntedHill1959' },
    t: {
      en: {
        title: 'Red Door',
        subtitle: 'ARCHIVE NO. 12 / FINAL REEL',
        genre: 'Thriller',
        synopsis:
          'A projectionist follows a reel of unknown film through the corridors of a cinema on its final night.',
      },
      ru: {
        title: 'Красная дверь',
        subtitle: 'АРХИВ № 12 / ФИНАЛЬНАЯ КАТУШКА',
        genre: 'Триллер',
        synopsis:
          'Киномеханик идёт по следу катушки с неизвестным фильмом по коридорам кинотеатра в его последнюю ночь.',
      },
      uz: {
        title: 'Qizil eshik',
        subtitle: 'ARXIV № 12 / SO‘NGGI LENTA',
        genre: 'Triller',
        synopsis:
          "Kinomexanik kinoteatrning so'nggi kechasida noma'lum film g'altagi ortidan uning yo'laklari bo'ylab yuradi.",
      },
    },
  },
];

export const INITIAL_INDEX = 5; // Noon in Ashes
export const COPY_COUNT = 3;
export const TOTAL_TAPES = FILMS.length * COPY_COUNT; // 36

export const INK_CIRCLES: Array<{ cx: number; cy: number; delay: number }> = [
  { cx: 150, cy: 330, delay: 0 },
  { cx: 340, cy: 600, delay: 120 },
  { cx: 250, cy: 120, delay: 220 },
  { cx: 90, cy: 760, delay: 300 },
  { cx: 400, cy: 250, delay: 360 },
  { cx: 260, cy: 860, delay: 420 },
  { cx: 230, cy: 470, delay: 180 },
];
