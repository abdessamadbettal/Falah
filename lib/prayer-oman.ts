/** Oman's official timetable, to the minute.
 *
 * The Ministry of Awqaf and Religious Affairs publishes a table for each of 86
 * places (https://www.mara.gov.om/arabic/calendar_page1.asp). Two things keep
 * a general calculator a minute away from it on about a third of the Asr,
 * Maghrib and Isha times: the table is for the Ministry's own point in each
 * place, and it reads the sun once a day, at 00:00 UTC, where adhan follows
 * it through the day. Doing the same reproduces the printed minutes.
 *
 * The Ministry does not publish the parameters. These, and the points below,
 * were worked out from its tables for 2025 to 2031. */

/** Name, latitude and longitude. The coordinates are in minutes of arc. */
const PLACES: ReadonlyArray<readonly [name: string, lat: number, lng: number]> = [
  ["Muscat", 1415, 3497],
  ["Ibra", 1362, 3513],
  ["Adam", 1342, 3452],
  ["Izki", 1376, 3467],
  ["Al Ashkharah", 1311, 3574],
  ["Al Buraimi", 1455, 3347],
  ["Al Jazir", 1120, 3393],
  ["Al Jammah", 1414, 3453],
  ["Al Hashman", 1107, 3185],
  ["Al Hallaniyat", 1050, 3360],
  ["Al Hamra", 1427, 3437],
  ["Al Khaburah", 1440, 3426],
  ["Al Khadhrafi", 1002, 3189],
  ["Al Khuwair", 1372, 3324],
  ["Duqm", 1178, 3458],
  ["Rustaq", 1406, 3446],
  ["Al Awabi", 1399, 3453],
  ["Al Qabil (Sharqiyah)", 1354, 3521],
  ["Al Qabil (Dhahirah)", 1437, 3348],
  ["Al Kamil Wal Wafi", 1332, 3552],
  ["Al Mudhaibi", 1354, 3487],
  ["Al Mamurah", 1024, 3254],
  ["Al Huwaisah", 1313, 3354],
  ["Al Wasit", 1452, 3376],
  ["Al Wasil", 1350, 3525],
  ["Bukha", 1568, 3370],
  ["Bidbid", 1404, 3488],
  ["Bidiyah", 1346, 3529],
  ["Barka", 1421, 3474],
  ["Bahla", 1378, 3438],
  ["Thumrait", 1057, 3243],
  ["Jiddat Al Harasis", 1176, 3375],
  ["Jalan Bani Bu Hassan", 1325, 3557],
  ["Jalan Bani Bu Ali", 1319, 3561],
  ["Habrut", 1039, 3165],
  ["Hajj", 1246, 3498],
  ["Khazzan", 1322, 3402],
  ["Dibba Al Bayah", 1538, 3375],
  ["Ras Al Hadd", 1352, 3587],
  ["Ras Madrakah", 1140, 3470],
  ["Rakhyut", 1005, 3236],
  ["Wahiba Sands", 1334, 3527],
  ["Raysut", 1017, 3240],
  ["Sadah", 1023, 3303],
  ["Samail", 1398, 3478],
  ["Samad Al Shan", 1364, 3489],
  ["Sinaw", 1350, 3482],
  ["Suwaiq", 1431, 3446],
  ["Saih Al Rawl", 1276, 3400],
  ["Saiq", 1385, 3459],
  ["Shulaym", 1086, 3339],
  ["Shinas", 1484, 3388],
  ["Sohar", 1461, 3404],
  ["Saham", 1450, 3413],
  ["Surab", 1211, 3469],
  ["Sarfait", 1002, 3186],
  ["Salalah", 1022, 3245],
  ["Sur", 1354, 3572],
  ["Dhank", 1413, 3375],
  ["Taqah", 1022, 3264],
  ["Dhalkut", 1003, 3195],
  ["Ibri", 1394, 3391],
  ["Fahud", 1341, 3389],
  ["Qarn Al Alam", 1266, 3461],
  ["Quriyat", 1390, 3535],
  ["Kanhat", 1413, 3407],
  ["Liwa", 1471, 3394],
  ["Mahdah", 1464, 3358],
  ["Mahout", 1234, 3490],
  ["Madha", 1516, 3378],
  ["Mirbat", 1019, 3281],
  ["Marmur", 1078, 3269],
  ["Marmul", 1088, 3311],
  ["Musandam", 1571, 3375],
  ["Al Musanaah", 1427, 3459],
  ["Masirah", 1240, 3534],
  ["Muqshin", 1173, 3293],
  ["Manah", 1367, 3456],
  ["Nakhal", 1404, 3470],
  ["Nizwa", 1376, 3452],
  ["Nimr", 1113, 3351],
  ["Harweel", 1082, 3278],
  ["Haima", 1204, 3378],
  ["Wadi Bani Khalid", 1349, 3547],
  ["Wadi Haybi", 1435, 3393],
  ["Yanqul", 1415, 3393],
];

/** How far a place's table reaches. Muscat's point is on the west side of the
 * city, about 32 km from the old town. */
const REACH_KM = 40;

const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

function nearestPoint(lat: number, lng: number): { lat: number; lng: number } | null {
  let best: { lat: number; lng: number } | null = null;
  let bestKm = REACH_KM;
  for (const [, latMin, lngMin] of PLACES) {
    const point = { lat: latMin / 60, lng: lngMin / 60 };
    const km = 111.2 * Math.hypot(point.lat - lat, (point.lng - lng) * Math.cos(rad(lat)));
    if (km <= bestKm) {
      best = point;
      bestKm = km;
    }
  }
  return best;
}

export type OmanTimes = Record<"fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha", Date>;

/** The published times for the Ministry's place nearest to these coordinates,
 * or null when none is near enough to speak for them.
 *
 * `shadow` is the Asr shadow length, 1 as the Ministry prints it or 2 for
 * the Hanafi time. */
export function omanTimes(
  place: { lat: number; lng: number },
  date: Date,
  shadow: 1 | 2,
): OmanTimes | null {
  const point = nearestPoint(place.lat, place.lng);
  if (!point) return null;

  // The Astronomical Almanac's low-precision sun, at 00:00 UTC.
  const midnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const n = (midnight - Date.UTC(2000, 0, 1, 12)) / 86_400_000;
  const anomaly = rad(357.528 + 0.9856003 * n);
  const longitude = rad(
    280.461 + 0.9856474 * n + 1.915 * Math.sin(anomaly) + 0.02 * Math.sin(2 * anomaly),
  );
  const obliquity = rad(23.439 - 0.0000004 * n);
  const declination = Math.asin(Math.sin(obliquity) * Math.sin(longitude));
  const ascension = deg(
    Math.atan2(Math.cos(obliquity) * Math.sin(longitude), Math.cos(longitude)),
  );
  // Fitted to the tables: under a second from the mean longitude above.
  const clock = 280.457932 + 0.9856473506 * n - ascension;
  const equation = clock - 360 * Math.round(clock / 360);

  // Minutes from 00:00 UTC. The sun moves one degree every four minutes.
  const noon = 720 - 4 * (point.lng + equation);
  const lat = rad(point.lat);
  const arc = (altitude: number) =>
    4 *
    deg(
      Math.acos(
        (Math.sin(altitude) - Math.sin(lat) * Math.sin(declination)) /
          (Math.cos(lat) * Math.cos(declination)),
      ),
    );
  const twilight = arc(rad(-18));
  const horizon = arc(rad(-50 / 60));
  const afternoon = arc(Math.atan(1 / (shadow + Math.tan(Math.abs(lat - declination)))));

  const at = (minutes: number) => new Date(midnight + Math.round(minutes) * 60_000);
  return {
    fajr: at(noon - twilight),
    sunrise: at(noon - horizon),
    dhuhr: at(noon + 5),
    asr: at(noon + afternoon + 5),
    maghrib: at(noon + horizon + 5),
    isha: at(noon + twilight),
  };
}
