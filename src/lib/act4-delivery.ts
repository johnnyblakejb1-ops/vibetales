// ============================================================
// ACT4 delivery engine — faithful port of the boss's original
// PHP store logic (cart.php JS + delivery_zones.php):
//   haversine distance → Yaoundé sub-zones → regional bounding
//   boxes → distance-tiered fallback for anywhere in Cameroon.
// Zone prices come from DELIVERY_ZONES in src/config/act4.ts.
// ============================================================
import {
  DELIVERY_ZONES, SUPPLIERS, YAOUNDE_BBOX, CAMEROON_BOUNDS,
  type DeliveryZone,
} from "@/config/act4";

export const fcfa = (n: number) => n.toLocaleString("en-US") + " XAF";

/* great-circle distance in km (same formula as cart.php) */
export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function inBounds(lat: number, lng: number, b: { minLat: number; maxLat: number; minLng: number; maxLng: number }) {
  return lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng;
}

/* bbox check order — same as cart.php */
const BBOX_ORDER = [
  "littoral", "west", "southwest", "northwest", "south",
  "centre", "adamawa", "east", "north", "far-north",
] as const;

/* distance-tier fallback — same thresholds as cart.php */
function tierByDistance(d: number): string | null {
  if (d <= 50) return "yaounde-eloigne";
  if (d <= 120) return "centre";
  if (d <= 250) return "littoral";
  if (d <= 350) return "west";
  if (d <= 450) return "southwest";
  if (d <= 550) return "northwest";
  if (d <= 650) return "adamawa";
  if (d <= 750) return "east";
  if (d <= 900) return "north";
  return "far-north";
}

export function zoneById(id: string): DeliveryZone | undefined {
  return DELIVERY_ZONES.find((z) => z.id === id);
}

/* Detect the delivery zone for a coordinate — port of detectZone() in cart.php */
export function detectZone(lat: number, lng: number): { zone: DeliveryZone | null; distYaounde: number } {
  const distYaounde = haversine(SUPPLIERS.ACT4.lat, SUPPLIERS.ACT4.lng, lat, lng);

  // 1. Yaoundé sub-zones by distance from the shop
  if (inBounds(lat, lng, YAOUNDE_BBOX)) {
    if (distYaounde <= 3) return { zone: zoneById("yaounde-centre")!, distYaounde };
    if (distYaounde <= 15) return { zone: zoneById("yaounde-peri")!, distYaounde };
    if (distYaounde <= 50) return { zone: zoneById("yaounde-eloigne")!, distYaounde };
    return { zone: zoneById("centre")!, distYaounde };
  }

  // 2. Regional bounding boxes
  for (const k of BBOX_ORDER) {
    const z = zoneById(k);
    if (z?.bounds && inBounds(lat, lng, { minLat: z.bounds[0], maxLat: z.bounds[1], minLng: z.bounds[2], maxLng: z.bounds[3] })) {
      return { zone: z, distYaounde };
    }
  }

  // 3. Distance-tiered fallback — anywhere in Cameroon
  if (!inBounds(lat, lng, CAMEROON_BOUNDS)) return { zone: null, distYaounde };
  const tier = tierByDistance(distYaounde);
  return { zone: (tier && zoneById(tier)) || null, distYaounde };
}

/* km from a supplier's stock point to the destination zone (zone center
   approximated by its bounds center; sub-zones measured from Yaoundé shop) */
export function stockDistance(supplier: keyof typeof SUPPLIERS, zone: DeliveryZone | null): number | null {
  if (!zone) return null;
  if (zone.maxDist !== undefined) return haversine(SUPPLIERS.ACT4.lat, SUPPLIERS.ACT4.lng, SUPPLIERS[supplier].lat, SUPPLIERS[supplier].lng);
  if (!zone.bounds) return null;
  const [minLat, maxLat, minLng, maxLng] = zone.bounds;
  return haversine(SUPPLIERS[supplier].lat, SUPPLIERS[supplier].lng, (minLat + maxLat) / 2, (minLng + maxLng) / 2);
}

/* transport price is destination-zone based — the boss's own price table */
export function transportFor(zone: DeliveryZone | null): number | null {
  return zone ? zone.price : null;
}
