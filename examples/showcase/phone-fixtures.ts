export interface Thumb {
  src: string;
  photo?: boolean;
  round?: boolean;
}

interface PhoneArtwork {
  ava: string;
  city: string;
  mia: string;
  night: string;
  popcorn: string;
  shape: string;
  sync: string;
  focus: string;
  calories: string;
  nextUp: string;
  recording: string;
}

export function createPhoneFixtures(artwork: PhoneArtwork) {
  const { ava, city, mia, night, popcorn, shape, sync, focus, calories, nextUp, recording } = artwork;

  const cityThumb: Thumb = { src: city, photo: true };
  const nightThumb: Thumb = { src: night };
  const popcornThumb: Thumb = { src: popcorn };
  const shapeThumb: Thumb = { src: shape };
  const syncThumb: Thumb = { src: sync, round: true };

  const profileThumb: Thumb = { src: ava, photo: true };
  const albumCover = city;
  const widgets = {
    focus: { src: focus, alt: 'Focus timer, 45 minutes' },
    calories: { src: calories, alt: '1,847 calories burned today' },
    nextUp: { src: nextUp, alt: 'Next up: a first look with the team' },
    recording: { src: recording, alt: 'Recording, 2 hours 30 minutes' },
  };

  const rings = [
    { radius: 38, completion: 0.82, color: '#ff5a1f' },
    { radius: 28, completion: 0.64, color: '#1d1d1f' },
    { radius: 18, completion: 0.9, color: '#ff5a1f' },
  ].map(({ radius, completion, color }) => {
    const length = 2 * Math.PI * radius;
    return { radius, color, dash: `${(length * completion).toFixed(2)} ${length.toFixed(2)}` };
  });

  const homeRows = [
    { thumb: { src: mia, photo: true }, title: 'Lena', text: 'Wanna meet up later?', time: '2m', unread: true },
    { thumb: nightThumb, title: 'Weekends', text: 'Ava voted for karaoke. Again.', time: '20m', unread: true },
    { thumb: popcornThumb, title: 'Movie night', text: 'Ava: Past Lives. Your place?', time: '1h', unread: false },
    { thumb: cityThumb, title: 'Weekend in LA', text: '3 spots saved for Saturday', time: '3h', unread: false },
    { thumb: syncThumb, title: 'Bills & Subscriptions', text: 'Your phone bill is sorted.', time: '5h', unread: false },
  ];

  const archived = [
    { group: 'This week', thumb: cityThumb, title: 'Downtown LA photos', meta: '18 photos · Sat' },
    { group: 'This week', thumb: nightThumb, title: 'Road trip mix', meta: '24 songs · Thu' },
    { group: 'September', thumb: shapeThumb, title: 'Mood board', meta: 'Collection · 14 Sep' },
    { group: 'September', thumb: syncThumb, title: 'August budget', meta: 'Spreadsheet · 2 Sep' },
    { group: 'September', thumb: popcornThumb, title: 'Movie list', meta: 'Watchlist · 21 Sep' },
  ];

  const searchIndex = [
    ...homeRows.map(({ thumb, title, text }) => ({ thumb, title, meta: text })),
    ...archived.map(({ thumb, title, meta }) => ({ thumb, title, meta: `Archived · ${meta}` })),
  ];

  const recent = ['LA', 'Sunset mix', 'Budget', 'Slate'];

  const browse = [
    { label: 'Photos', thumb: cityThumb, query: 'photos', background: 'linear-gradient(140deg, #ffb35c, #ff7a45)' },
    { label: 'Music', thumb: nightThumb, query: 'mix', background: 'linear-gradient(140deg, #ff7cba, #d63384)' },
    { label: 'Mood boards', thumb: shapeThumb, query: 'mood', background: 'linear-gradient(140deg, #8c8cff, #5650e0)' },
  ];

  const palettes = [
    { name: 'Slate', color: 'hsl(212 24% 47%)' },
    { name: 'Ocean', color: '#317eab' },
    { name: 'Dusk', color: '#444d69' },
    { name: 'Mint', color: '#64a796' },
    { name: 'Indigo', color: '#596b9b' },
    { name: 'Stone', color: '#8b8e92' },
    { name: 'Sand', color: '#b5a17f' },
    { name: 'Glacier', color: '#8fb5c7' },
  ];

  return { profileThumb, albumCover, widgets, rings, homeRows, archived, searchIndex, recent, browse, palettes };
}

export type Palette = ReturnType<typeof createPhoneFixtures>['palettes'][number];
