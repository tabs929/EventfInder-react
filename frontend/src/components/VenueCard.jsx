export default function VenueCard({ venue }) {
  if (!venue) return null;
  const addr = [
    venue.address?.line1,
    venue.city?.name,
    venue.state?.stateCode
  ].filter(Boolean).join(", ");

  const lat = venue.location?.latitude;
  const lng = venue.location?.longitude;
  const gmap = lat && lng ? `https://www.google.com/maps?q=${lat},${lng}` : null;

  const image = venue.images?.[0]?.url || null;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          {venue.name && <h2 className="text-xl font-semibold">{venue.name}</h2>}
          {addr && (
            <div className="mt-1 text-gray-600 text-sm flex items-center gap-2">
              <span>{addr}</span>
              {gmap && (
                <a
                  href={gmap}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center text-gray-500 hover:text-gray-800"
                  aria-label="Open in Maps"
                  title="Open in Maps"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 13v6a2 2 0 01-2 2H6a2 2 0 01-2-2V8a2 2 0 012-2h6"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 3h6v6"/>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14L21 3"/>
                  </svg>
                </a>
              )}
            </div>
          )}
        </div>

        {venue.url && (
          <a
            href={venue.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium border border-gray-300 px-2.5 py-1.5 rounded-lg bg-white text-black hover:bg-gray-50"
          >
            <span>See Events</span>
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
            </svg>
          </a>
        )}
      </div>

      <div className={`grid grid-cols-1 ${image ? "lg:grid-cols-[auto,1fr]" : ""} gap-4`}>
        {image && (
          <div className="rounded-xl border overflow-hidden w-[384px] max-w-full aspect-[4/3] bg-white flex items-center justify-center">
            <img src={image} alt={venue.name} className="max-w-full max-h-full object-contain" />
          </div>
        )}

        <div className="space-y-4">
          {venue.parkingDetail && (
            <div>
              <div className="text-xs font-semibold text-gray-700 mb-1">Parking</div>
              <p className="text-gray-900 leading-relaxed text-sm">{venue.parkingDetail}</p>
            </div>
          )}

          {venue.generalInfo?.generalRule && (
            <div>
              <div className="text-xs font-semibold text-gray-700 mb-1">General Rule</div>
              <p className="text-gray-900 leading-relaxed text-sm">{venue.generalInfo.generalRule}</p>
            </div>
          )}

          {venue.generalInfo?.childRule && (
            <div>
              <div className="text-xs font-semibold text-gray-700 mb-1">Child Rule</div>
              <p className="text-gray-900 leading-relaxed text-sm">{venue.generalInfo.childRule}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
