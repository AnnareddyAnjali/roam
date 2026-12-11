"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { OptimizedImage } from "@/components/ui/OptimizedImage";
import { MapPin, Star, Heart, ShieldCheck, SlidersHorizontal } from "lucide-react";

export interface FilterableHotel {
  id: number;
  name: string;
  slug: string;
  city: string;
  city_slug: string;
  address: string;
  rating: number;
  price_range: string | null;
  amenities: string[];
  images: Array<{ url: string; alt?: string }>;
  couple_friendly: boolean;
  local_id_accepted: boolean;
  offers_hourly: boolean;
  offers_overnight: boolean;
  ac_type: string | null;
  food_type: string | null;
  payment_type: string | null;
  nearby_location: string | null;
  min_price: number;
  room_types: string[];
}

export function HotelsFilterView({
  hotels,
  initialQuery = "",
  initialType = "all",
}: {
  hotels: FilterableHotel[];
  initialQuery?: string;
  initialType?: string;
}) {
  const [search, setSearch] = useState(initialQuery);
  const [stayType, setStayType] = useState(initialType);
  const [paymentType, setPaymentType] = useState("all");
  const [nearby, setNearby] = useState("all");
  const [acType, setAcType] = useState("all");
  const [foodType, setFoodType] = useState("all");
  const [roomType, setRoomType] = useState("all");
  const [coupleOnly, setCoupleOnly] = useState(false);
  const [localIdOnly, setLocalIdOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState("recommended");

  const allRoomTypes = useMemo(() => {
    const set = new Set<string>();
    hotels.forEach((h) => (h.room_types || []).forEach((rt) => set.add(rt)));
    return Array.from(set);
  }, [hotels]);

  const filtered = useMemo(() => {
    const list = hotels.filter((h) => {
      if (
        search &&
        !h.name.toLowerCase().includes(search.toLowerCase()) &&
        !h.city.toLowerCase().includes(search.toLowerCase()) &&
        !h.address.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      if (stayType === "hourly" && !h.offers_hourly) return false;
      if (stayType === "overnight" && !h.offers_overnight) return false;
      if (paymentType !== "all" && (h.payment_type || "full") !== paymentType) return false;
      if (nearby !== "all" && (h.nearby_location || "City Center") !== nearby) return false;
      if (acType !== "all" && (h.ac_type || "ac") !== acType && (h.ac_type || "ac") !== "both") {
        return false;
      }
      if (foodType !== "all" && (h.food_type || "both") !== foodType && (h.food_type || "both") !== "both") {
        return false;
      }
      if (roomType !== "all" && !(h.room_types || []).includes(roomType)) return false;
      if (coupleOnly && !h.couple_friendly) return false;
      if (localIdOnly && !h.local_id_accepted) return false;
      if ((h.min_price || 1199) > maxPrice) return false;
      if (Number(h.rating || 4.5) < minRating) return false;
      return true;
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => (a.min_price || 1199) - (b.min_price || 1199));
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => (b.min_price || 1199) - (a.min_price || 1199));
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => Number(b.rating) - Number(a.rating));
    }
    return list;
  }, [
    hotels,
    search,
    stayType,
    paymentType,
    nearby,
    acType,
    foodType,
    roomType,
    coupleOnly,
    localIdOnly,
    maxPrice,
    minRating,
    sortBy,
  ]);

  function resetFilters() {
    setSearch("");
    setStayType("all");
    setPaymentType("all");
    setNearby("all");
    setAcType("all");
    setFoodType("all");
    setRoomType("all");
    setCoupleOnly(false);
    setLocalIdOnly(false);
    setMaxPrice(10000);
    setMinRating(0);
    setSortBy("recommended");
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Sidebar Filters */}
      <aside className="lg:col-span-3">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-5 sticky top-24">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-bold text-primary-600 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-accent-500" /> Filters
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-accent-600 hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Location / Search */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">
              City / Hotel / Area
            </label>
            <input
              type="text"
              placeholder="Search city or hotel..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>

          {/* Stay Type */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Stay Type</label>
            <select
              value={stayType}
              onChange={(e) => setStayType(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value="all">All Stays (Hourly &amp; Overnight)</option>
              <option value="hourly">Hourly Stay (3h / 6h / 12h)</option>
              <option value="overnight">Overnight Stay (24h)</option>
            </select>
          </div>

          {/* Payment Option */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Payment Option</label>
            <select
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value="all">All Payment Options</option>
              <option value="full">Pay Full Online</option>
              <option value="partial">Partial Payment</option>
              <option value="pay_at_hotel">Pay at Hotel</option>
            </select>
          </div>

          {/* Nearby Location */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Nearby Location</label>
            <select
              value={nearby}
              onChange={(e) => setNearby(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value="all">Any Area</option>
              <option value="City Center">City Center</option>
              <option value="Near Airport">Near Airport</option>
              <option value="Near Railway Station">Near Railway Station</option>
              <option value="IT Corridor">IT Corridor</option>
              <option value="Beachfront">Beachfront</option>
            </select>
          </div>

          {/* AC / Non-AC */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">AC / Non-AC</label>
            <select
              value={acType}
              onChange={(e) => setAcType(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value="all">All (AC &amp; Non-AC)</option>
              <option value="ac">AC Rooms Only</option>
              <option value="non_ac">Non-AC Rooms</option>
            </select>
          </div>

          {/* Room Type */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Room Type</label>
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value="all">All Room Types</option>
              {allRoomTypes.map((rt) => (
                <option key={rt} value={rt}>
                  {rt}
                </option>
              ))}
            </select>
          </div>

          {/* Veg / Non-Veg Dining */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Dining Preference</label>
            <select
              value={foodType}
              onChange={(e) => setFoodType(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value="all">All (Veg &amp; Non-Veg)</option>
              <option value="veg">Pure Veg Hotel</option>
              <option value="non_veg">Non-Veg Available</option>
            </select>
          </div>

          {/* Max Price */}
          <div>
            <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
              <span>Max Price</span>
              <span>₹{maxPrice.toLocaleString("en-IN")}</span>
            </div>
            <input
              type="range"
              min={500}
              max={10000}
              step={250}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-accent-500"
            />
          </div>

          {/* Rating */}
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Minimum Rating</label>
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs"
            >
              <option value={0}>Any Rating</option>
              <option value={4.5}>4.5+ Stars</option>
              <option value={4}>4.0+ Stars</option>
              <option value={3}>3.0+ Stars</option>
            </select>
          </div>

          {/* Quick Checkboxes */}
          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={coupleOnly}
                onChange={(e) => setCoupleOnly(e.target.checked)}
              />
              Couple Friendly
            </label>
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={localIdOnly}
                onChange={(e) => setLocalIdOnly(e.target.checked)}
              />
              Local ID Accepted
            </label>
          </div>
        </div>
      </aside>

      {/* Results List */}
      <div className="lg:col-span-9 space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: "All Stays" },
            { key: "hourly", label: "Hourly Stays (3h / 6h / 12h)" },
            { key: "overnight", label: "Overnight Stays (24h)" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStayType(tab.key)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                stayType === tab.key
                  ? "bg-accent-500 text-white border-accent-500 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-accent-400"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-600">
            Showing <span className="text-primary-600 font-bold">{filtered.length}</span> properties
          </p>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-2">
            <h3 className="text-lg font-bold text-primary-600">No properties match your filters</h3>
            <p className="text-sm text-slate-500">Try clearing or adjusting some filters.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((h) => {
              const firstImg = Array.isArray(h.images) ? h.images[0] : undefined;
              return (
                <Link
                  key={h.id}
                  href={`/hotel/${h.city_slug}/${h.slug}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-slate-200 flex flex-col sm:flex-row group"
                >
                  <div className="relative w-full sm:w-64 h-52 sm:h-auto shrink-0">
                    <OptimizedImage
                      src={
                        firstImg?.url ||
                        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80"
                      }
                      alt={firstImg?.alt || `${h.name} in ${h.city}`}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {h.couple_friendly && (
                        <span className="bg-accent-500/90 text-white px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1">
                          <Heart className="w-3 h-3 fill-white" /> Couple Friendly
                        </span>
                      )}
                      {h.local_id_accepted && (
                        <span className="bg-white/95 text-slate-800 px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" /> Local ID
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xl font-bold text-primary-600 group-hover:text-accent-600 transition-colors">
                          {h.name}
                        </h3>
                        <span className="flex items-center gap-1 bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-xs font-bold shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {Number(h.rating).toFixed(1)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-accent-500" />
                        {h.address} ({h.nearby_location || "City Center"})
                      </p>

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {h.offers_hourly && (
                          <span className="text-[11px] bg-primary-50 text-primary-600 px-2 py-0.5 rounded font-semibold">
                            Hourly Stays
                          </span>
                        )}
                        <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium uppercase">
                          {h.ac_type || "AC"}
                        </span>
                        <span className="text-[11px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-medium capitalize">
                          {h.food_type === "veg" ? "Pure Veg" : "Veg & Non-Veg"}
                        </span>
                        {(h.amenities || []).slice(0, 3).map((a) => (
                          <span key={a} className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-slate-100">
                      <span className="text-xs text-slate-500 capitalize">
                        Payment: {(h.payment_type || "full").replaceAll("_", " ")}
                      </span>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Starting from</p>
                        <p className="text-lg font-bold text-accent-600">
                          ₹{Number(h.min_price || 1199).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
