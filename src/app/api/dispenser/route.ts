import { db } from "@/lib/firebase";

import {
  ref,
  get,
} from "firebase/database";

type SensorLog = {
  distance?: number;

  ph: number;

  ph_status: string;

  temperature: number;

  turbidity: number;

  water_condition: string;

  timestamp: number;
};

function isValidLog(
  log: SensorLog
) {

  return (
    typeof log.timestamp ===
      "number" &&

    log.temperature !==
      -127 &&

    log.temperature > -50 &&

    typeof log.ph ===
      "number" &&

    log.ph >= 0 &&

    log.ph <= 14 &&

    typeof log.turbidity ===
      "number"
  );
}

export async function GET() {

  try {

    const logsRef = ref(
      db,
      "devices/device_1/logs"
    );

    const snapshot =
      await get(logsRef);

    if (!snapshot.exists()) {

      return Response.json(
        {
          error:
            "No sensor data found",
        },
        {
          status: 404,
        }
      );
    }

    const logs =
      snapshot.val();

    // IMPORTANT:
    // gunakan Firebase push key
    const entries =
      Object.entries(
        logs
      ) as [
        string,
        SensorLog
      ][];

    // FILTER VALID
    const validEntries =
      entries.filter(
        ([_, log]) =>
          isValidLog(log)
      );

    if (
      validEntries.length ===
      0
    ) {

      return Response.json(
        {
          error:
            "No valid sensor logs found",
        },
        {
          status: 404,
        }
      );
    }

    // SORT BERDASARKAN PUSH KEY
    validEntries.sort(
      ([keyA], [keyB]) =>
        keyA.localeCompare(
          keyB
        )
    );

    // AMBIL TERBARU
    const latestData =
      validEntries[
        validEntries.length -
          1
      ][1];

    return Response.json({
      ph: latestData.ph,

      ph_status:
        latestData.ph_status,

      temperature:
        latestData.temperature,

      turbidity:
        latestData.turbidity,

      water_condition:
        latestData.water_condition,

      timestamp:
        latestData.timestamp,

      distance:
        latestData.distance ??
        0,
    });

  } catch (error) {

    console.error(error);

    return Response.json(
      {
        error:
          "Failed to fetch sensor data",
      },
      {
        status: 500,
      }
    );
  }
}