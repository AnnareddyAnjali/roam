"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BedDouble, Calendar, Clock, Users, Search, Sparkles, Moon } from "lucide-react";

export function HeroSearchBox() {
  const router = useRouter();
  const [stayType, setStayType] = useState<"overnight" | "hourly" | "experiences">("overnight");
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [duration, setDuration] = useState("6");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [guestOpen, setGuestOpen] = useState(false);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (stayType === "experiences") {
      const q = city.trim() ? `?q=${encodeURIComponent(city.trim())}` : "";
      router.push(`/experiences${q}`);
      return;
    }
    const params = new URLSearchParams();
    if (city.trim()) params.set("q", city.trim());
    params.set("type", stayType);
    if (stayType === "hourly") {
      params.set("duration", duration);
    }
    if (checkIn) params.set("check_in", checkIn);
    params.set("adults", String(adults));
    params.set("children", String(children));
    params.set("rooms", String(rooms));
    router.push(`/hotels?${params.toString()}`);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 -mt-10 relative z-20 mb-12">
      <div className="flex flex-wrap gap-2 mb-2">
        <button
          type="button"
          onClick={() => setStayType("overnight")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-t-xl text-xs font-bold transition-colors ${
            stayType === "overnight"
              ? "bg-white text-primary-600 shadow"
              : "bg-primary-700/80 text-white hover:bg-primary-700"
          }`}
        >
          <Moon className="w-3.5 h-3.5" /> Overnight Stays
        </button>
        <button
          type="button"
          onClick={() => setStayType("hourly")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-t-xl text-xs font-bold transition-colors ${
            stayType === "hourly"
              ? "bg-white text-primary-600 shadow"
              : "bg-primary-700/80 text-white hover:bg-primary-700"
          }`}
        >
          <Clock className="w-3.5 h-3.5" /> Hourly Stays (3h / 6h / 12h)
        </button>
        <button
          type="button"
          onClick={() => setStayType("experiences")}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-t-xl text-xs font-bold transition-colors ${
            stayType === "experiences"
              ? "bg-white text-accent-600 shadow"
              : "bg-primary-700/80 text-white hover:bg-primary-700"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" /> Experiences &amp; Daycations
        </button>
      </div>

      <form
        onSubmit={handleSearch}
        className="bg-primary-600 p-1.5 rounded-xl shadow-xl flex flex-col md:flex-row gap-1.5"
      >
        <div className="flex-1 bg-white flex items-center px-3.5 py-3 rounded-lg gap-2.5">
          <BedDouble className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={
              stayType === "experiences"
                ? "Search city or experience (Goa, Poolside, Spa...)"
                : "Where are you going? (Chennai, Goa, Bengaluru...)"
            }
            className="w-full text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
          />
        </div>

        <div className="flex-1 bg-white flex items-center px-3.5 py-3 rounded-lg gap-2.5">
          <Calendar className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full text-sm font-medium text-slate-800 focus:outline-none bg-transparent"
          />
        </div>

        {stayType === "hourly" && (
          <div className="bg-white flex items-center px-3.5 py-3 rounded-lg gap-2">
            <Clock className="w-5 h-5 text-slate-400 shrink-0" />
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="text-sm font-medium text-slate-800 focus:outline-none bg-transparent"
            >
              <option value="3">3 Hours</option>
              <option value="6">6 Hours</option>
              <option value="9">9 Hours</option>
              <option value="12">12 Hours</option>
            </select>
          </div>
        )}

        {stayType !== "experiences" && (
          <div className="flex-1 bg-white flex items-center px-3.5 py-3 rounded-lg gap-2.5 relative">
            <Users className="w-5 h-5 text-slate-400 shrink-0" />
            <button
              type="button"
              onClick={() => setGuestOpen((v) => !v)}
              className="text-sm font-medium text-slate-800 text-left w-full truncate"
            >
              {adults} adults · {children} children · {rooms} room
            </button>

            {guestOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-white shadow-xl border border-slate-200 rounded-xl p-4 z-50 space-y-3 text-slate-800">
                {[
                  { label: "Adults", val: adults, set: setAdults, min: 1 },
                  { label: "Children", val: children, set: setChildren, min: 0 },
                  { label: "Rooms", val: rooms, set: setRooms, min: 1 },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{row.label}</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => row.set(Math.max(row.min, row.val - 1))}
                        className="w-7 h-7 rounded border border-primary-600 text-primary-600 font-bold"
                      >
                        -
                      </button>
                      <span className="w-4 text-center text-sm font-semibold">{row.val}</span>
                      <button
                        type="button"
                        onClick={() => row.set(row.val + 1)}
                        className="w-7 h-7 rounded border border-primary-600 text-primary-600 font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setGuestOpen(false)}
                  className="w-full py-1.5 rounded-lg border border-primary-600 text-primary-600 font-semibold text-sm"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        )}

        <button
          type="submit"
          className="bg-accent-500 hover:bg-accent-600 text-white font-semibold px-7 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <Search className="w-4 h-4" /> Search
        </button>
      </form>
    </div>
  );
}
