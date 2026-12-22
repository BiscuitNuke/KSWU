import { K, PICTURES } from "../../lib/assets";

/** A picture from src/k/img. Its width and height come from the file, so nothing jumps when it loads. */
export function Pic({ name, alt = "", first = false, className }: { name: string; alt?: string; first?: boolean; className?: string }) {
    const size = PICTURES[name];
    if (!size) throw new Error(`There is no picture src/k/img/${name}.webp`);
    return <img src={`${K}img/${name}.webp`} alt={alt} width={size[0]} height={size[1]} className={className} loading={first ? undefined : "lazy"} fetchPriority={first ? "low" : undefined} />;
}
