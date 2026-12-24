import { K, PICTURES } from "../../lib/assets";

/** A picture from src/k/img. Its width and height come from the file, so nothing jumps when it loads.
 *  `phone` is for a box that has another shape on a phone: the width where that ends. The picture for it is <name>-phone.webp. */
export function Pic({ name, alt = "", first = false, className, phone }: { name: string; alt?: string; first?: boolean; className?: string; phone?: number }) {
    const size = PICTURES[name];
    if (!size) throw new Error(`There is no picture src/k/img/${name}.webp`);
    const img = <img src={`${K}img/${name}.webp`} alt={alt} width={size[0]} height={size[1]} className={className} loading={first ? undefined : "lazy"} fetchPriority={first ? "low" : undefined} />;
    if (!phone) return img;
    if (!PICTURES[name + "-phone"]) throw new Error(`There is no picture src/k/img/${name}-phone.webp`);
    return <picture><source media={`(max-width:${phone - 1}px)`} srcSet={`${K}img/${name}-phone.webp`} />{img}</picture>;
}
