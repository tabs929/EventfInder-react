export default function ArtistBlock({ artist, albums=[] }) {
  if (!artist) return <div className="text-sm text-gray-500">No artist information available for this event.</div>;
  
  return (
    <div className="space-y-6">
      {/* Artist Header */}
      <div className="flex items-start gap-4">
        {artist.images?.[0]?.url && (
          <img 
            src={artist.images[0].url} 
            alt={artist.name}
            className="w-28 h-28 rounded-md object-cover flex-shrink-0" 
          />
        )}
        <div className="flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold mb-2">{artist.name}</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div>
                <span className="font-medium">Followers:</span> {artist.followers?.total?.toLocaleString?.() ?? "N/A"}
                <span className="ml-4 font-medium">Popularity:</span> {artist.popularity ?? "N/A"}%
              </div>
              {artist.genres?.length > 0 && (
                <div>
                  <span className="font-medium">Genres:</span> {artist.genres.join(", ")}
                </div>
              )}
            </div>
          </div>
          {artist.external_urls?.spotify && (
            <a 
              href={artist.external_urls.spotify} 
              target="_blank" 
              rel="noreferrer" 
              className="inline-flex items-center gap-1 self-start mt-3 px-2.5 py-1 bg-black text-white text-xs font-medium rounded hover:bg-gray-800 transition"
            >
              <span>Open in Spotify</span>
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
              </svg>
            </a>
          )}
        </div>
      </div>

      {/* Albums Grid */}
      {albums.length > 0 && (
        <div>
          <h4 className="text-lg font-semibold mb-3">Albums</h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {albums.slice(0, 8).map((album) => (
              <a 
                key={album.id} 
                href={album.external_urls?.spotify} 
                target="_blank" 
                rel="noreferrer"
                className="group bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
              >
                {album.images?.[0]?.url && (
                  <div className="aspect-square overflow-hidden bg-gray-100">
                    <img 
                      src={album.images[0].url} 
                      alt={album.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" 
                    />
                  </div>
                )}
                <div className="p-3">
                  <div className="text-sm font-medium text-gray-900 line-clamp-2 mb-1">{album.name}</div>
                  <div className="text-xs text-gray-500 space-y-0.5">
                    {album.release_date && <div>{album.release_date}</div>}
                    {album.total_tracks && <div>{album.total_tracks} tracks</div>}
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
