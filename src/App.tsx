import { useEffect, useState } from "react";
import scheduleData from "./data/schedule.json";
import "./App.css";

type Session = {
  time: string;
  title: string;
  speaker?: string;
  track?: string;
  location?: string;
  description?: string;
};

type DaySchedule = {
  date: string; // e.g. "2025-03-10"
  label: string;
  sessions: Session[];
};

const schedule = scheduleData as DaySchedule[];

function makeSessionId(day: DaySchedule, session: Session, index: number) {
  const slug =
    session.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "session";
  return `${day.date}-${slug}-${index}`;
}

function updateUrl(date: string, track: string) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  params.set("date", date);
  if (track) {
    params.set("track", track);
  } else {
    params.delete("track");
  }
  const newUrl = `${window.location.pathname}?${params.toString()}${
    window.location.hash
  }`;
  window.history.replaceState({}, "", newUrl);
}

function App() {
  const [selectedDay, setSelectedDay] = useState<DaySchedule>(schedule[0]);
  const [trackFilter, setTrackFilter] = useState<string>("");

  const todayDate = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
  const hasToday = schedule.some((d) => d.date === todayDate);

  // On mount: pick day from URL ?date=... or fall back to "today" if present.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const urlDate = params.get("date");
    const urlTrack = params.get("track");

    let dayToUse: DaySchedule = schedule[0];

    if (urlDate) {
      const fromUrl = schedule.find((d) => d.date === urlDate);
      if (fromUrl) {
        dayToUse = fromUrl;
      }
    } else {
      const todayDay = schedule.find((d) => d.date === todayDate);
      if (todayDay) {
        dayToUse = todayDay;
      }
    }

    setSelectedDay(dayToUse);

    if (urlTrack) {
      setTrackFilter(urlTrack);
    }
  }, [todayDate]);

  // When day/track changes and there's a hash, scroll to that session
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;
    const el = document.getElementById(hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selectedDay, trackFilter]);

  const tracks = Array.from(
    new Set(
      selectedDay.sessions
        .map((s) => s.track)
        .filter((t): t is string => Boolean(t))
    )
  );

  const filteredSessions = selectedDay.sessions.filter((s) =>
    trackFilter ? s.track === trackFilter : true
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1>Festival International d'Histoire d'Aneho - Agenda</h1>
        <p>{selectedDay.label}</p>
      </header>

      <div className="tabs-row">
        <nav className="day-tabs">
          {schedule.map((day) => (
            <button
              key={day.date}
              onClick={() => {
                setSelectedDay(day);
                setTrackFilter("");
                updateUrl(day.date, "");
              }}
              className={day.date === selectedDay.date ? "active" : ""}
            >
              {day.label}
            </button>
          ))}
        </nav>

        {hasToday && (
          <button
            className={
              selectedDay.date === todayDate
                ? "today-pill active"
                : "today-pill"
            }
            onClick={() => {
              const todayDay = schedule.find((d) => d.date === todayDate);
              if (!todayDay) return;
              setSelectedDay(todayDay);
              setTrackFilter("");
              updateUrl(todayDay.date, "");
            }}
          >
            Aujourd'hui
          </button>
        )}
      </div>

      <section className="filters">
        {tracks.length > 0 && (
          <label>
            Thème :&nbsp;
            <select
              value={trackFilter}
              onChange={(e) => {
                const next = e.target.value;
                setTrackFilter(next);
                updateUrl(selectedDay.date, next);
              }}
            >
              <option value="">Tous</option>
              {tracks.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
      </section>

      <main className="sessions">
        {filteredSessions.map((session, idx) => {
          const id = makeSessionId(selectedDay, session, idx);
          return (
            <article key={id} id={id} className="session-card">
              <div className="session-header">
                <div>
                  <div className="session-time">{session.time}</div>
                  <h2 className="session-title">{session.title}</h2>
                </div>
                <a
                  href={`#${id}`}
                  className="session-link"
                  title="Copy link to this session"
                >
                  🔗
                </a>
              </div>

              <div className="session-meta">
                {session.speaker && <span>{session.speaker}</span>}
                {session.track && <span>{session.track}</span>}
                {session.location && <span>{session.location}</span>}
              </div>

              {session.description && (
                <p className="session-description">{session.description}</p>
              )}
            </article>
          );
        })}

        {filteredSessions.length === 0 && (
          <p className="empty-state">No sessions for this filter.</p>
        )}
      </main>
    </div>
  );
}

export default App;
