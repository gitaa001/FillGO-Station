export type WaterStatusCode =
  | "available"
  | "almost_empty"
  | "empty";

export function computeWaterLevel(turbidity?: number) {
  // If turbidity is undefined, return a sensible default (used elsewhere as 92)
  if (typeof turbidity !== "number") {
    return { level: 92, status: "available" as WaterStatusCode };
  }

  // Piecewise mapping borrowed from the more detailed public mapping
  let rawLevel: number;

  if (turbidity > 1800) {
    rawLevel = 90;
  } else if (turbidity > 1400) {
    rawLevel = 50 + ((turbidity - 1400) / 400) * 40;
  } else {
    rawLevel = 30;
  }

  const level = Math.max(15, Math.min(100, Math.round(rawLevel)));

  const status: WaterStatusCode =
    level <= 30
      ? "empty"
      : level <= 60
      ? "almost_empty"
      : "available";

  return { level, status };
}

export default computeWaterLevel;
