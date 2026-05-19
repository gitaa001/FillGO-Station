"use client";

import {
  useEffect,
  useState,
} from "react";

import Topbar from "@/components/pengelola/Topbar";

import {
  FiAlertTriangle,
  FiCheckCircle,
  FiInfo,
} from "react-icons/fi";

type Notification = {
  id: number;

  type:
    | "danger"
    | "warning"
    | "info";

  title: string;

  description: string;

  time: string;
};

type SensorData = {
  ph: number;

  ph_status: string;

  temperature: number;

  turbidity: number;

  water_condition: string;

  timestamp: number;
};

function notifStyle(
  type: Notification["type"]
) {

  if (type === "danger") {
    return {
      icon: (
        <FiAlertTriangle
          size={18}
        />
      ),

      bg:
        "bg-red-50 border-red-100",

      iconBg:
        "bg-red-100 text-red-600",
    };
  }

  if (type === "warning") {
    return {
      icon: (
        <FiAlertTriangle
          size={18}
        />
      ),

      bg:
        "bg-yellow-50 border-yellow-100",

      iconBg:
        "bg-yellow-100 text-yellow-700",
    };
  }

  return {
    icon: (
      <FiCheckCircle
        size={18}
      />
    ),

    bg:
      "bg-blue-50 border-blue-100",

    iconBg:
      "bg-blue-100 text-blue-600",
  };
}

export default function NotifikasiPage() {

  const [
    notifications,
    setNotifications,
  ] = useState<
    Notification[]
  >([]);

  function formatTime(
    timestamp: number
    ) {

    if (!timestamp) {
        return "Unknown";
    }

    const date =
        new Date(
        timestamp * 1000
        );

    return date.toLocaleTimeString(
        "id-ID",
        {
        hour: "2-digit",
        minute: "2-digit",
        }
    );
    }

  useEffect(() => {

    async function fetchData() {

      try {

        const response =
          await fetch(
            "/api/dispenser"
          );

        const data: SensorData =
          await response.json();

        const notifList: Notification[] =
          [];

        // pH
        if (
          data.ph_status ===
          "ASAM"
        ) {

          notifList.push({
            id: 1,

            type: "danger",

            title:
              "pH Air Tidak Normal",

            description:
              "Air terdeteksi terlalu asam pada Dispenser Koica.",

            time:
              formatTime(data.timestamp),
          });
        }

        // TURBIDITY
        if (
          data.water_condition ===
          "KERUH"
        ) {

          notifList.push({
            id: 2,

            type: "warning",

            title:
              "Kondisi Air Keruh",

            description:
              "Tingkat kekeruhan air meningkat.",

            time:
              formatTime(data.timestamp),
          });
        }

        // TEMPERATURE
        if (
          data.temperature ===
          -127
        ) {

          notifList.push({
            id: 3,

            type: "danger",

            title:
              "Sensor Temperatur Bermasalah",

            description:
              "Sensor temperatur gagal membaca data.",

            time:
              formatTime(data.timestamp),
          });
        }

        // NORMAL
        if (
          notifList.length ===
          0
        ) {

          notifList.push({
            id: 4,

            type: "info",

            title:
              "Sistem Berjalan Normal",

            description:
              "Seluruh parameter kualitas air berada pada kondisi aman.",

            time:
              formatTime(data.timestamp),
          });
        }

        setNotifications(
          notifList
        );

      } catch (error) {

        console.error(
          error
        );
      }
    }

    fetchData();

    const interval =
      setInterval(
        fetchData,
        30000
      );

    return () =>
      clearInterval(
        interval
      );

  }, []);

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      <Topbar />

      <div className="p-6 space-y-6">

        {/* HEADER */}
        <div>

          <h1 className="text-2xl font-bold text-gray-900">
            Notifications
          </h1>

          <p className="text-sm text-gray-500 mt-0.5">
            Realtime system alerts
            and monitoring updates.
          </p>

        </div>

        {/* LIST */}
        <div className="space-y-4">

          {notifications.map(
            (notif) => {

              const style =
                notifStyle(
                  notif.type
                );

              return (
                <div
                  key={
                    notif.id
                  }
                  className={`rounded-2xl border p-5 flex items-start gap-4 shadow-sm ${style.bg}`}
                >

                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}
                  >
                    {
                      style.icon
                    }
                  </div>

                  <div className="flex-1">

                    <div className="flex items-start justify-between gap-4">

                      <div>

                        <h2 className="font-semibold text-gray-900">
                          {
                            notif.title
                          }
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                          {
                            notif.description
                          }
                        </p>

                      </div>

                      <span className="text-xs text-gray-400 shrink-0">
                        {
                          notif.time
                        }
                      </span>

                    </div>

                  </div>

                </div>
              );
            }
          )}

        </div>
      </div>
    </div>
  );
}