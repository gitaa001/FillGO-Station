import {
  NextResponse,
} from "next/server";

const DATABASE_URL =
  process.env
    .NEXT_PUBLIC_FIREBASE_DATABASE_URL;

type FirebaseLog = {
  distance: number;

  ph: number;

  ph_raw: number;

  ph_status: string;

  ph_voltage: number;

  temperature: number;

  timestamp: number;

  turbidity: number;

  water_condition: string;
};

function isValidLog(
  log: FirebaseLog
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

    const response =
      await fetch(
        `${DATABASE_URL}/devices/device_1/logs.json`,
        {
          cache: "no-store",
        }
      );

    if (!response.ok) {

      return NextResponse.json(
        {
          error:
            "Failed to fetch Firebase logs",
        },
        {
          status: 500,
        }
      );
    }

    const data =
      await response.json();

    if (!data) {

      return NextResponse.json(
        []
      );
    }

    // IMPORTANT:
    // Firebase push key order
    const entries =
  Object.entries(data) as [
    string,
    FirebaseLog
  ][];

    // FILTER INVALID
    const cleanedLogs =
      entries.filter(
        ([_, log]) => isValidLog(log)
      );

    // AMBIL 30 TERAKHIR
    const latestLogs =
      cleanedLogs.slice(
        -30
      );

    const orderedLogs =
      latestLogs.reverse();

    // EXTRACT HANYA LOG OBJECTS
    const logsOnly = 
      orderedLogs.map(
        ([_, log]) => log
      );

    return NextResponse.json(
      logsOnly
    );

  } catch (error) {

    console.error(error);

    return NextResponse.json(
      {
        error:
          "Failed to fetch logs",
      },
      {
        status: 500,
      }
    );
  }
}