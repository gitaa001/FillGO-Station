"use client";

import {
  useEffect,
  useState,
} from "react";

import BottomNavbar from "@/components/navbar";

import {
  FaExclamationTriangle,
  FaRegClock,
  FaCheckCircle,
} from "react-icons/fa";

type NotificationLevel =
  | "critical"
  | "warning"
  | "info";

type AppNotification = {
  id: number;

  level: NotificationLevel;

  message: string;

  timestampLabel: string;
};

type SensorData = {
  ph: number;

  ph_status: string;

  temperature: number;

  turbidity: number;

  water_condition: string;

  timestamp: number;
};

const levelStyles: Record<
  NotificationLevel,
  {
    border: string;
    icon: string;
    badge: string;
  }
> = {
  critical: {
    border:
      "border-red-500",

    icon:
      "text-red-500",

    badge:
      "bg-red-500",
  },

  warning: {
    border:
      "border-yellow-500",

    icon:
      "text-yellow-500",

    badge:
      "bg-yellow-500",
  },

  info: {
    border:
      "border-blue-500",

    icon:
      "text-blue-500",

    badge:
      "bg-blue-500",
  },
};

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

function NotificationCard({
  notification,
  showBadge = false,
}: {
  notification: AppNotification;

  showBadge?: boolean;
}) {

  const styles =
    levelStyles[
      notification.level
    ];

  return (
    <div
      className={`
        rounded-xl
        border-2
        bg-white
        px-4
        py-4
        ${styles.border}
      `}
    >

      <div className="flex items-start justify-between gap-3">

        <div className="flex items-start gap-3">

          <div
            className={`mt-0.5 ${styles.icon}`}
          >

            {notification.level ===
            "info" ? (
              <FaCheckCircle />
            ) : (
              <FaExclamationTriangle />
            )}

          </div>

          <p className="text-sm leading-5 text-slate-600">
            {
              notification.message
            }
          </p>

        </div>

        {showBadge && (

          <span
            className={`
              shrink-0
              rounded-full
              px-3
              py-1
              text-xs
              font-semibold
              text-white
              ${styles.badge}
            `}
          >
            Kritis
          </span>

        )}

      </div>

      <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">

        <FaRegClock />

        <span>
          {
            notification.timestampLabel
          }
        </span>

      </div>
    </div>
  );
}

export default function NotificationsPage() {

  const [
    notifications,
    setNotifications,
  ] = useState<
    AppNotification[]
  >([]);

  useEffect(() => {

    async function fetchData() {

      try {

        const response =
          await fetch(
            "/api/dispenser"
          );

        const data: SensorData =
          await response.json();

        const notifList: AppNotification[] =
          [];

        // AIR TIDAK NORMAL
        if (
          data.ph_status ===
            "ASAM" ||

          data.water_condition ===
            "KERUH"
        ) {

          notifList.push({
            id: 1,

            level:
              "critical",

            message:
              "Dispenser Koica sementara tidak direkomendasikan digunakan karena kualitas air sedang diperiksa.",

            timestampLabel:
              formatTime(
                data.timestamp
              ),
          });
        }

        // TEMPERATURE WARNING
        if (
          data.temperature <
            18 ||

          data.temperature >
            30
        ) {

          notifList.push({
            id: 2,

            level:
              "warning",

            message:
              "Suhu air berada di luar rentang normal. Pengguna disarankan berhati-hati.",

            timestampLabel:
              formatTime(
                data.timestamp
              ),
          });
        }

        // NORMAL
        if (
          data.ph_status ===
            "NORMAL" &&

          data.water_condition ===
            "JERNIH" &&

          data.temperature >=
            18 &&

          data.temperature <=
            30
        ) {

          notifList.push({
            id: 3,

            level: "info",

            message:
              "Kualitas air Dispenser Koica telah kembali normal dan aman digunakan.",

            timestampLabel:
              formatTime(
                data.timestamp
              ),
          });
        }

        // FALLBACK
        if (
          notifList.length ===
          0
        ) {

          notifList.push({
            id: 4,

            level: "info",

            message:
              "Sistem monitoring berjalan normal.",

            timestampLabel:
              formatTime(
                data.timestamp
              ),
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

  const criticalNotifications =
    notifications.filter(
      (n) =>
        n.level ===
        "critical"
    );

  return (
    <div className="flex min-h-screen justify-center bg-[#EFF6FF]">

      <div className="relative min-h-screen w-full max-w-sm overflow-hidden rounded-3xl bg-white outline outline-gray-300">

        <div className="h-screen overflow-y-auto px-4 pb-24 pt-10">

          {/* HEADER */}
          <header className="mb-7">

            <h1 className="text-2xl font-bold text-slate-950">
              Notifikasi
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Update terbaru sistem
            </p>

          </header>

          {/* CRITICAL */}
          {criticalNotifications.length >
            0 && (

            <section className="mb-6">

              <div className="mb-3 flex items-center gap-2">

                <FaExclamationTriangle className="text-red-500" />

                <h2 className="text-lg font-bold text-red-500">
                  Kondisi Kritis
                </h2>

              </div>

              <div className="space-y-3">

                {criticalNotifications.map(
                  (
                    notification
                  ) => (

                    <NotificationCard
                      key={
                        notification.id
                      }
                      notification={
                        notification
                      }
                      showBadge
                    />

                  )
                )}

              </div>

            </section>
          )}

          {/* ALL */}
          <section>

            <h2 className="mb-3 text-lg font-bold text-slate-950">
              Semua Notifikasi
            </h2>

            <div className="space-y-3">

              {notifications.map(
                (
                  notification
                ) => (

                  <NotificationCard
                    key={
                      notification.id
                    }
                    notification={
                      notification
                    }
                  />

                )
              )}

            </div>

          </section>

        </div>

        {/* NAVBAR */}
        <div className="absolute bottom-0 left-0 right-0 z-30">

          <BottomNavbar />

        </div>

      </div>
    </div>
  );
}