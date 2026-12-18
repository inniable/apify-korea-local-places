import { Actor, log } from 'apify';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const BASE_HEADERS = {
  'User-Agent': UA,
  'Referer': 'https://map.kakao.com/',
  'Accept-Language': 'ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7',
};

const CATEGORY_EN_MAP = [
  ['피부과', 'Dermatology Clinic'],
  ['성형외과', 'Plastic Surgery Clinic'],
  ['치과', 'Dental Clinic'],
  ['한의원', 'Korean Traditional Medicine Clinic'],
  ['병원', 'Hospital / Medical Clinic'],
  ['의원', 'Medical Clinic'],
  ['약국', 'Pharmacy'],
  ['커피전문점', 'Coffee Shop'],
  ['카페', 'Cafe'],
  ['디저트', 'Dessert Cafe'],
  ['베이커리', 'Bakery'],
  ['제과', 'Bakery'],
  ['한식', 'Korean Restaurant'],
  ['일식', 'Japanese Restaurant'],
  ['중식', 'Chinese Restaurant'],
  ['양식', 'Western Restaurant'],
  ['이탈리안', 'Italian Restaurant'],
  ['고기', 'Korean BBQ / Meat Restaurant'],
  ['삼겹살', 'Korean BBQ (Samgyeopsal)'],
  ['치킨', 'Korean Fried Chicken'],
  ['분식', 'Korean Street Food / Bunsik'],
  ['술집', 'Bar / Pub'],
  ['호프', 'Pub / Beer House'],
  ['음식점', 'Restaurant'],
  ['호텔', 'Hotel'],
  ['모텔', 'Motel'],
  ['게스트하우스', 'Guesthouse'],
  ['숙박', 'Accommodation'],
  ['화장품', 'Cosmetics / K-Beauty Store'],
  ['쇼핑', 'Shopping'],
  ['백화점', 'Department Store'],
  ['면세점', 'Duty-Free Shop'],
  ['미용실', 'Hair Salon'],
  ['네일', 'Nail Salon'],
  ['에스테틱', 'Skincare / Esthetic Studio'],
  ['관광', 'Tourist Attraction'],
  ['박물관', 'Museum'],
  ['미술관', 'Art Gallery'],
  ['공원', 'Park'],
];

function translateCategory(depth1, depth2, depth3, lastCate) {
  const joined = [depth3, depth2, depth1, lastCate].filter(Boolean).join(' > ');
  for (const [kr, en] of CATEGORY_EN_MAP) {
    if (joined.includes(kr)) return en;
  }
  return joined || 'Local Place';
}

const toNum = (v, fallback = 0) => {
  if (v === null || v === undefined || v === '') return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const toBool = (v) => v === 'Y' || v === true || v === 1 || v === '1';

async function fetchKakaoPage(query, page, sortCode, retries = 2) {
  const url = `https://search.map.kakao.com/mapsearch/map.daum?callback=cb&q=${encodeURIComponent(
    query
  )}&msFlag=A&sort=${sortCode}&page=${page}`;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(url, { headers: BASE_HEADERS });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      const txt = await res.text();
      const jsonStr = txt.replace(/^[\s\S]*?cb\(/, '').replace(/\);?\s*$/, '');
      return JSON.parse(jsonStr);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

function normalizePlace(p, query, rank, scrapedAt) {
  const placeId = String(p.confirmid || '');
  const name = (p.name || '').trim();
  const lat = toNum(p.lat, null);
  const lon = toNum(p.lon, null);
  const categoryPath = [p.cate_name_depth1, p.cate_name_depth2, p.cate_name_depth3]
    .filter(Boolean)
    .join(' > ');
  const categoryEnglish = translateCategory(
    p.cate_name_depth1,
    p.cate_name_depth2,
    p.cate_name_depth3,
    p.last_cate_name
  );

  const rawPhoto = (p.img || '').trim();
  const photoUrl = rawPhoto
    ? rawPhoto.startsWith('http://')
      ? rawPhoto.replace('http://', 'https://')
      : rawPhoto
    : null;

  const rawTags = [p.meta_keywords_disp, p.issue_keywords_disp]
    .filter(Boolean)
    .join(',')
    .split(/[,#|]/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    source: 'kakaomap_korea',
    query,
    rank,
    placeId,
    name,
    brandName: (p.brandName || '').trim() || null,
    categoryEnglish,
    categoryKorean: (p.last_cate_name || p.cate_name_depth2 || p.cate_name_depth1 || '').trim() || null,
    categoryPath: categoryPath || null,
    roadAddress: (p.new_address || p.new_address_disp || '').trim() || null,
    lotAddress: (p.address || p.address_disp || '').trim() || null,
    postalCode: (p.new_zipcode || '').trim() || null,
    phone: (p.tel || '').trim() || null,
    latitude: lat,
    longitude: lon,
    ratingAverage: toNum(p.rating_average, 0),
    ratingCount: toNum(p.rating_count, 0),
    reviewCount: toNum(p.reviewCount, 0),
    kplaceRating: toNum(p.kplace_rating, 0),
    kplaceRatingCount: toNum(p.kplace_ratings_count, 0),
    openStatus: (p.openoff_status || '').trim() || null,
    homepageOrInstagram: (p.homepage || '').trim() || null,
    photoUrl,
    amenities: {
      parking: toBool(p.addinfo_parking),
      freeParking: toBool(p.has_free_parking),
      wifi: toBool(p.addinfo_wifi),
      reservation: toBool(p.addinfo_appointment),
      delivery: toBool(p.addinfo_delivery),
      takeout: toBool(p.addinfo_package),
      petFriendly: toBool(p.addinfo_pet),
      wheelchairAccessible: toBool(p.addinfo_fordisabled),
    },
    tvShowMention: (p.tvshow_name || '').trim() || null,
    tags: [...new Set(rawTags)].slice(0, 15),
    kakaoMapUrl: placeId ? `https://place.map.kakao.com/${encodeURIComponent(placeId)}` : null,
    naverMapSearchUrl: name
      ? `https://map.naver.com/p/search/${encodeURIComponent(name)}`
      : null,
    googleMapsUrl:
      lat !== null && lon !== null
        ? `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
        : null,
    scrapedAt,
  };
}

await Actor.init();

try {
  const input = (await Actor.getInput()) || {};
  const queries =
    Array.isArray(input.queries) && input.queries.length > 0
      ? input.queries.map((q) => String(q).trim()).filter(Boolean)
      : ['Seongsu cafe', 'Myeongdong restaurant', 'Gangnam dermatology'];

  const maxResultsPerQuery = Math.min(Math.max(Number(input.maxResultsPerQuery) || 30, 1), 150);
  const sortCode = input.sortBy === 'popularity' ? 1 : 0;
  const minRating = Math.max(Number(input.minRating) || 0, 0);
  const minReviews = Math.max(Number(input.minReviews) || 0, 0);

  const scrapedAt = new Date().toISOString();
  const allPlaces = [];
  const queryStats = [];

  for (const query of queries) {
    const seenIds = new Set();
    const collected = [];
    const maxPages = Math.min(Math.ceil(maxResultsPerQuery / 15) + 2, 12);

    log.info(`Searching Korea local places for query="${query}" (target=${maxResultsPerQuery})`);

    for (let page = 1; page <= maxPages; page += 1) {
      const data = await fetchKakaoPage(query, page, sortCode);
      const rawPlaces = Array.isArray(data?.place) ? data.place : [];
      if (rawPlaces.length === 0) break;

      let addedOnPage = 0;
      for (const raw of rawPlaces) {
        const id = String(raw.confirmid || raw.name || '');
        if (!id || seenIds.has(id)) continue;
        seenIds.add(id);

        const item = normalizePlace(raw, query, collected.length + 1, scrapedAt);
        if (minRating > 0 && item.ratingAverage < minRating) continue;
        if (minReviews > 0 && item.reviewCount < minReviews) continue;

        collected.push(item);
        addedOnPage += 1;
        if (collected.length >= maxResultsPerQuery) break;
      }

      if (collected.length >= maxResultsPerQuery || addedOnPage === 0) break;
      await new Promise((r) => setTimeout(r, 200));
    }

    allPlaces.push(...collected);
    queryStats.push({
      query,
      returned: collected.length,
    });
  }

  if (allPlaces.length > 0) {
    await Actor.pushData(allPlaces);
    try {
      await Actor.charge({ eventName: 'place-scraped', count: allPlaces.length });
    } catch {
      // Pay-per-event not configured locally or in non-PPE runs
    }
  }

  const summary = {
    scrapedAt,
    totalReturned: allPlaces.length,
    queriesRequested: queries,
    queryStats,
    filters: {
      sortBy: sortCode === 1 ? 'popularity' : 'relevance',
      minRating,
      minReviews,
      maxResultsPerQuery,
    },
  };

  await Actor.setValue('OUTPUT', summary);
  log.info(`Done! Extracted ${allPlaces.length} Korea local places across ${queries.length} queries.`);
} finally {
  await Actor.exit();
}
