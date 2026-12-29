import { Camera, MapPin } from "lucide-react";

export interface SitePhoto {
  id: number;
  label: string;
  tag: string;
  tint: string;
}

export default function PhotoGallery({ photos }: { photos: SitePhoto[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-serif text-xl font-bold text-slate-900">Site Photos</h2>
          <p className="text-sm text-slate-500">Uploaded from the field</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <Camera className="h-4 w-4" />
        </span>
      </div>

      {photos.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm text-slate-500">No photos uploaded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 p-4">
          {photos.map((photo) => (
            <figure
              key={photo.id}
              className="group overflow-hidden rounded-xl border border-slate-200 transition hover:shadow-md"
            >
              <div className={`relative h-24 bg-gradient-to-br ${photo.tint}`}>
                <span className="absolute left-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                  {photo.tag}
                </span>
              </div>
              <figcaption className="px-2.5 py-2">
                <p className="truncate text-xs font-semibold text-slate-800">{photo.label}</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3 w-3" /> Segment 4
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}