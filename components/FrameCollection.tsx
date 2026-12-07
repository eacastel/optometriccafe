import photos from "@/data/frame-photography.json";
import { FramePhoto } from "@/components/FramePhoto";

export function FrameCollection({ category = "all" }: { category?: "all" | "optical" | "sun" }) {
  const selected = photos.filter((photo) => category === "all" || photo.category === category);
  return (
    <section className="frame-collection content-shell" aria-label="Eyewear photographed in our boutique" data-frame-collection={category}>
      <div className="frame-collection-heading">
        <p className="eyebrow">In the boutique</p>
        <h2>{category === "sun" ? "Sunglasses with character." : "Find a frame that feels like you."}</h2>
      </div>
      <div className="frame-photo-grid">
        {selected.map((photo) => (
          <figure key={photo.src}>
            <FramePhoto src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} brand={photo.brand} />
            <figcaption>{photo.brand}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
