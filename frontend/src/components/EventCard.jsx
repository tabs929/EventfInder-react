import { Heart, Trash } from "lucide-react";

export default function EventCard({ ev, onOpen, onFavorite, isFavorite=false, deleteMode=false }) {
  return (
    <div onClick={onOpen}
      className="group relative bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden cursor-pointer">
      
      {/* Image */}
      <div className="relative">
        <img
          src={ev.image || "/placeholder.jpg"}
          alt={ev.name}
          className="w-full h-48 object-cover"
          loading="lazy"
        />
        
        {/* Category badge - top left */}
        {ev.segment && (
          <span className="absolute top-3 left-3 inline-block text-xs font-medium bg-white text-gray-800 px-2.5 py-1 rounded-md">
            {ev.segment}
          </span>
        )}
        
        {/* Date badge - top right */}
        <span className="absolute top-3 right-3 inline-block text-xs font-medium bg-white text-gray-800 px-2.5 py-1 rounded-md">
          {ev.dateText || "TBA"}
        </span>
      </div>

      {/* Card content */}
      <div className="p-4 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {/* Event name - bold */}
            <h3 className="text-base font-bold text-gray-900 line-clamp-2 group-hover:text-blue-600 mb-1">
              {ev.name || "Untitled Event"}
            </h3>
            {/* Venue - small text */}
            <p className="text-sm text-gray-500">
              {ev.venue || "Venue TBD"}
            </p>
          </div>
          
          {/* Like button - right side */}
          {onFavorite && (
            <button
              aria-label={deleteMode ? "remove-favorite" : "favorite"}
              onClick={(e)=>{ e.stopPropagation(); onFavorite(ev); }}
              className="flex-shrink-0 p-1 hover:bg-gray-100 rounded-full transition"
            >
              {deleteMode ? (
                <Trash className="w-5 h-5 text-gray-700" />
              ) : (
                <Heart className={`w-5 h-5 ${isFavorite ? "fill-red-500 stroke-red-500" : "stroke-gray-600"}`} />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
