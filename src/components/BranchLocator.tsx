import {useCallback, useEffect, useRef, useState} from 'react';
import {
  AdvancedMarker,
  APILoadingStatus,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {Clock, ExternalLink, Mail, MapPin, Phone, RefreshCw} from 'lucide-react';
import {AMMAN_BRANCHES, BRAND_INFO, BranchLocation} from '../data/brandData';
import {MagneticButton, ScrollReveal, ScrollZoom, SplitTextReveal} from '../motion';

const AMMAN_FALLBACK_CENTER = {lat: 31.9539, lng: 35.9106};
const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

interface DiscoveredPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  rating?: number | null;
  userRatingCount?: number | null;
  openNowText?: string | null;
  googleMapsURI?: string | null;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429') ||
    msg.includes('Quota')
  );
}

function PlaceAdvancedMarker({
  place,
  isSelected,
  onSelect,
}: {
  place: DiscoveredPlace;
  isSelected: boolean;
  onSelect: (place: DiscoveredPlace, marker: google.maps.marker.AdvancedMarkerElement) => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <AdvancedMarker
      ref={markerRef}
      position={place.location}
      title={place.displayName}
      zIndex={isSelected ? 1000 : 10}
      onClick={() => {
        if (marker) onSelect(place, marker);
      }}
    >
      <Pin
        background={isSelected ? '#F59E0B' : '#EA580C'}
        borderColor="#0B0A09"
        glyphColor="#FFFFFF"
        scale={isSelected ? 1.2 : 1.0}
      />
    </AdvancedMarker>
  );
}

function InteractiveAmmanMap({
  selectedBranch,
  onBranchFoundPlace,
}: {
  selectedBranch: BranchLocation;
  onBranchFoundPlace: (place: DiscoveredPlace | null) => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const loadingStatus = useApiLoadingStatus();

  const [places, setPlaces] = useState<DiscoveredPlace[]>([]);
  const [activePlace, setActivePlace] = useState<DiscoveredPlace | null>(null);
  const [anchorMarker, setAnchorMarker] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const lastQueryKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<boolean>(false);
  const onFoundRef = useRef(onBranchFoundPlace);
  onFoundRef.current = onBranchFoundPlace;

  const runSearch = useCallback(
    async (queryText: string, force = false) => {
      if (!placesLib) return;
      if (!force && lastQueryKeyRef.current === queryText) return;
      if (inFlightRef.current) return;

      lastQueryKeyRef.current = queryText;
      inFlightRef.current = true;
      setSearching(true);
      setSearchError(null);

      try {
        const {places: found} = await placesLib.Place.searchByText({
          textQuery: queryText,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'regularOpeningHours',
            'googleMapsURI',
          ],
          region: 'JO',
          language: 'en',
          maxResultCount: 8,
        });

        const mapped: DiscoveredPlace[] = (found || [])
          .filter((p) => Boolean(p.location))
          .map((p) => {
            const loc = p.location!;
            const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
            const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
            return {
              id: p.id,
              displayName: p.displayName || '99Grill',
              formattedAddress: p.formattedAddress || 'Amman, Jordan',
              location: {lat, lng},
              rating: p.rating,
              userRatingCount: p.userRatingCount,
              openNowText: p.regularOpeningHours?.weekdayDescriptions?.[0] ?? null,
              googleMapsURI: p.googleMapsURI ?? null,
            };
          });

        if (mapped.length > 0) {
          setPlaces(mapped);
          setActivePlace(mapped[0]);
          onFoundRef.current(mapped[0]);
          if (map) {
            map.panTo(mapped[0].location);
            map.setZoom(mapped.length === 1 ? 15 : 13);
          }
        } else {
          onFoundRef.current(null);
        }
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setSearchError(
          err instanceof Error ? err.message : 'Unable to fetch live branch map pins.'
        );
      } finally {
        inFlightRef.current = false;
        setSearching(false);
      }
    },
    [placesLib, map]
  );

  const branchQuery = selectedBranch.searchQuery;
  useEffect(() => {
    if (!placesLib) return;
    void runSearch(branchQuery);
  }, [placesLib, branchQuery, runSearch]);

  if (loadingStatus === APILoadingStatus.FAILED || loadingStatus === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="w-full h-full min-h-[420px] flex flex-col items-center justify-center p-8 text-center bg-[#151311] text-[#F5F2EB] space-y-3">
        <MapPin className="w-8 h-8 text-[#EA580C]" aria-hidden="true" />
        <p className="font-display text-lg font-bold">Interactive map unavailable right now</p>
        <p className="text-sm text-[#F5F2EB]/70 max-w-md">
          You can still select any of the five Amman branches beside this panel or open directions
          directly in Google Maps.
        </p>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            selectedBranch.searchQuery
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold"
        >
          <span>Open {selectedBranch.name} in Google Maps</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[440px] lg:h-full lg:min-h-[540px]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={AMMAN_FALLBACK_CENTER}
        defaultZoom={12}
        gestureHandling="greedy"
        disableDefaultUI={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{width: '100%', height: '100%'}}
      >
        {places.map((place) => (
          <PlaceAdvancedMarker
            key={place.id}
            place={place}
            isSelected={activePlace?.id === place.id}
            onSelect={(p, marker) => {
              setActivePlace(p);
              setAnchorMarker(marker);
              onFoundRef.current(p);
            }}
          />
        ))}

        {activePlace && anchorMarker && (
          <InfoWindow
            anchor={anchorMarker}
            pixelOffset={[0, -4]}
            onCloseClick={() => setAnchorMarker(null)}
          >
            <div className="p-1.5 max-w-[240px] text-[#1C1917] space-y-1.5">
              <div className="font-bold text-sm">{activePlace.displayName}</div>
              <div className="text-xs text-[#1C1917]/75">{activePlace.formattedAddress}</div>
              {typeof activePlace.rating === 'number' && (
                <div className="text-xs font-mono-tabular font-semibold text-[#C2410C]">
                  Rating: {activePlace.rating.toFixed(1)}
                  {activePlace.userRatingCount ? ` (${activePlace.userRatingCount} reviews)` : ''}
                </div>
              )}
              {activePlace.googleMapsURI && (
                <a
                  href={activePlace.googleMapsURI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] underline"
                >
                  <span>Directions in Google Maps</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {(searching || searchError) && (
        <div className="absolute top-3 left-3 z-10 rounded-xl bg-[#0B0A09]/90 backdrop-blur-md border border-white/15 px-3.5 py-2 text-xs text-[#F5F2EB] flex items-center gap-2 shadow-lg">
          {searching ? (
            <span>Locating {selectedBranch.name} on Google Maps...</span>
          ) : (
            <>
              <span className="text-[#F59E0B]">{searchError}</span>
              <button
                type="button"
                onClick={() => void runSearch(selectedBranch.searchQuery, true)}
                className="inline-flex items-center gap-1 underline font-semibold text-white cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export function BranchLocator() {
  const [selectedBranch, setSelectedBranch] = useState<BranchLocation>(AMMAN_BRANCHES[0]);
  const [livePlace, setLivePlace] = useState<DiscoveredPlace | null>(null);

  return (
    <section
      id="branches"
      className="relative bg-[#0B0A09] text-[#F5F2EB] py-20 sm:py-28 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/10">
          <div className="space-y-3 max-w-2xl">
            <div className="text-xs font-mono-tabular text-[#F59E0B]">
              07. Visit Us in Amman
            </div>
            <SplitTextReveal
              text="Five Amman neighborhoods. One unified kitchen line."
              variant="mask-words"
              className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <MagneticButton
              type="button"
              onClick={() => {
                window.location.href = BRAND_INFO.phoneHref;
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono-tabular">{BRAND_INFO.phoneDisplay}</span>
            </MagneticButton>
            <a
              href={`mailto:${BRAND_INFO.email}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-[#F5F2EB] transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
              <span>{BRAND_INFO.email}</span>
            </a>
          </div>
        </div>

        {/* Split Layout: Branch Selector Left + Google Maps Canvas Right */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Branch Selector List */}
          <ScrollReveal
            preset="slide-left"
            selector=".branch-card"
            stagger={0.07}
            className="lg:col-span-5 flex flex-col gap-3"
          >
            {AMMAN_BRANCHES.map((branch, idx) => {
              const active = branch.id === selectedBranch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setSelectedBranch(branch)}
                  className={`branch-card w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#151311] border-[#EA580C] shadow-[0_14px_30px_rgba(0,0,0,0.45)]'
                      : 'bg-[#151311]/55 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-mono-tabular text-[#F59E0B]">
                        0{idx + 1} · {branch.area}
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-white mt-0.5">
                        {branch.name}
                      </h3>
                    </div>
                    <MapPin
                      className={`w-4 h-4 shrink-0 mt-1 ${
                        active ? 'text-[#EA580C]' : 'text-[#F5F2EB]/40'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-2 text-sm text-[#F5F2EB]/75">{branch.landmark}</p>
                  <div className="mt-2.5 flex items-center gap-2 text-xs font-mono-tabular text-[#F5F2EB]/60">
                    <Clock className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                    <span>{branch.hours}</span>
                  </div>
                </button>
              );
            })}

            {/* Live Selected Branch Google Maps Summary */}
            <div className="branch-card mt-2 p-4 rounded-2xl border border-white/12 bg-white/[0.03] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#F59E0B]">
                  Selected Branch Directions
                </div>
                <div className="text-sm font-semibold text-white truncate">
                  {livePlace?.formattedAddress || `${selectedBranch.name} · ${selectedBranch.landmark}`}
                </div>
              </div>
              <a
                href={
                  livePlace?.googleMapsURI ||
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    selectedBranch.searchQuery
                  )}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg bg-white/10 hover:bg-[#EA580C] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                <span>Get Directions</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </ScrollReveal>

          {/* Right Live Google Maps Platform Canvas wrapped in ScrollZoom portal */}
          <div className="lg:col-span-7">
            <ScrollZoom
              fromScale={0.96}
              toScale={1}
              fromClip="inset(6% 4% 6% 4% round 28px)"
              toClip="inset(0% 0% 0% 0% round 16px)"
              start="top 90%"
              end="top 40%"
              className="h-full rounded-2xl border border-white/15 bg-[#151311]"
            >
              {MAPS_API_KEY ? (
                <APIProvider apiKey={MAPS_API_KEY} language="en" region="JO">
                  <InteractiveAmmanMap
                    selectedBranch={selectedBranch}
                    onBranchFoundPlace={setLivePlace}
                  />
                </APIProvider>
              ) : (
                <div className="w-full h-full min-h-[440px] flex flex-col items-center justify-center p-8 text-center space-y-3">
                  <MapPin className="w-8 h-8 text-[#EA580C]" aria-hidden="true" />
                  <p className="font-display text-lg font-bold">
                    {selectedBranch.name} — {selectedBranch.area}
                  </p>
                  <p className="text-sm text-[#F5F2EB]/70 max-w-md">{selectedBranch.landmark}</p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      selectedBranch.searchQuery
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EA580C] text-white text-sm font-semibold"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </ScrollZoom>
          </div>
        </div>
      </div>
    </section>
  );
}
