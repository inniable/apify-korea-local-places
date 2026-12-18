# Korea Local Places, Restaurants, Cafes & Clinics Map Scraper (KakaoMap EN JSON / MCP)

Bypass the **South Korea Google Maps limitation**. This fast, **proxy-free** Apify Actor extracts structured local business, restaurant, cafe, hotel, shopping, and Gangnam dermatology/medical clinic data across South Korea directly from live Korean map search data (**KakaoMap**), returning **English-enriched JSON** ready for travel apps, market research, and AI agents (MCP).

## Key Features
- **Accepts English OR Korean Queries:** Search `"Seongsu cafe"`, `"Myeongdong restaurant"`, `"Gangnam dermatology"`, `"Hongdae BBQ"`, `"Jeju ocean view cafe"`, or Korean queries (`"명동 맛집"`, `"성수동 카페"`).
- **Rich Local Metadata:** Star rating (`ratingAverage`), rating count, review count, road & lot addresses, postal code, phone number, exact GPS (`latitude`, `longitude`), high-res photo URL, Instagram/website URL, and TV show appearances.
- **English Category Normalization:** Automatically translates Korean place categories (`음식점`, `카페`, `피부과`, `성형외과`, `호텔`, `화장품`) into clean English labels.
- **Amenities & Deep Links:** Includes parking, Wi-Fi, reservation, delivery, takeout, pet-friendly, and wheelchair accessibility flags—plus direct **KakaoMap**, **Naver Map**, and **Google Maps** links.
- **Ultra-Fast & Zero Proxy Cost:** Multi-page pagination up to 150 places per query in just a few seconds.

## Sample Output
```json
{
  "source": "kakaomap_korea",
  "query": "Seongsu cafe",
  "rank": 1,
  "placeId": "1440347564",
  "name": "커피한약방",
  "categoryEnglish": "Coffee Shop",
  "categoryKorean": "커피전문점",
  "roadAddress": "서울 중구 삼일대로12길 16-6",
  "phone": "070-4148-4242",
  "latitude": 37.56656429,
  "longitude": 126.98860175,
  "ratingAverage": 4.0,
  "ratingCount": 384,
  "reviewCount": 660,
  "homepageOrInstagram": "https://www.instagram.com/coffee_hanyakbang",
  "kakaoMapUrl": "https://place.map.kakao.com/1440347564",
  "naverMapSearchUrl": "https://map.naver.com/p/search/%EC%BB%A4%ED%94%BC%ED%95%9C%EC%95%BD%EB%B0%A9",
  "googleMapsUrl": "https://www.google.com/maps/search/?api=1&query=37.56656429,126.98860175"
}
```

## Use Cases
- **Korea Travel Apps & AI Concierge Agents (MCP):** Power Seoul/Busan/Jeju itineraries with real local ratings that Google Maps lacks.
- **K-Beauty Medical Tourism & Clinic Directories:** Build structured databases of Gangnam dermatology and plastic surgery clinics with Instagram links and review counts.
- **F&B & Retail Location Intelligence:** Benchmark neighborhood density, ratings, and amenities across Seoul commercial districts.
