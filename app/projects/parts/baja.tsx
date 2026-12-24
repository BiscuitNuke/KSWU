import { Fig } from "../../ui/fig";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";
import { getProject } from "../../../lib/profile";

/** The truck in the opening, and the button that opens its hood. The scene brings the button, as nothing happens without the 3D. */
export function Hood() {
    return <><Pic name="hub/still-baja" alt="My olive 2005 Subaru Baja, with the black hood scoop, a flat rack over the roof and the bed, amber lights and all-terrain tires." first />
        <p className="hood" id="hood" hidden><button type="button" className="btn two" aria-pressed="false">Pop the hood</button><Hint>Or turn it by hand.</Hint></p></>;
}

/* The lines come from my photo, 1200 x 1600. The marks below are in the pixels of that photo, and PHOTO puts them on the lines.
   The numbers stand on the sheet, which is a little larger than the lines. */
const VIEW = { x: -90, y: -130, w: 1570, h: 1070 }, PHOTO = "translate(0 -521.07) scale(1.2289)";
const marks: Record<number, { d: string; at: [number, number]; to: [number, number] }> = {
    1: { at: [290, 130], to: [470, 315], d: "M313 680 345 671 425 667 495 680 503 687 490 692 340 685Z" },
    2: { at: [560, -60], to: [608, 34], d: "M474 454h26v28h-26ZM505 454h25v28h-25ZM768 448h28v28h-28ZM803 447h28v28h-28Z" },
    3: { at: [-20, 330], to: [264, 466], d: "M216 793h27v25h-27ZM285 795h31v26h-31Z" },
    4: { at: [-20, 760], to: [168, 652], d: "M136 923h29v38h-29ZM293 938h36v40h-36Z" },
    5: { at: [560, 860], to: [628, 698], d: "M484 958a35 38 0 1 0 70 0a35 38 0 1 0 -70 0Z" },
    6: { at: [1130, 830], to: [998, 730], d: "M700 966a57 139 0 1 0 114 0a57 139 0 1 0 -114 0ZM1027 873a32 90 0 1 0 64 0a32 90 0 1 0 -64 0Z" },
    7: { at: [1420, 130], to: [1320, 258], d: "M1022 621 1036 655 1100 643 1095 628Z" },
};

/** My drawing of the truck, and what the numbers on it are. Without scripts a number is a link to its line in the list. */
export function Sheet() {
    const { block, items } = getProject("baja")!.sheet!, balloons = items.filter(i => i.n);
    return <Fig n={1} title="Subaru Baja Turbo" note="Drawn simple on purpose."><div className="manual">
        <div className="draw"><div className="plan">
            <img src="/projects/baja/lines.svg" alt="Line drawing of my 2005 Subaru Baja from the front left, with numbers on the hood scoop, the lights, the tires and the bed." width={1400} height={880} loading="lazy" />
            <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}>
                <g aria-hidden="true">{balloons.map(({ n }) => { const { at, to, d } = marks[n!]; return <g key={n} data-n={n}><path className="leash" d={`M${at} ${to}`} /><path className="mark" d={d} transform={PHOTO} /><circle className="tack" cx={to[0]} cy={to[1]} r="7" /></g>; })}</g>
                {balloons.map(({ n, name }) => { const [x, y] = marks[n!].at; return <a key={n} href={`#item-${n}`} data-n={n} aria-label={`${n}, ${name}`}><circle className="hit" cx={x} cy={y} /><circle className="knob" cx={x} cy={y} /><text x={x} y={y} dy=".36em">{n}</text></a>; })}
            </svg>
        </div></div>
        <div className="items"><table><thead><tr><th scope="col">Item</th><th scope="col">Nomenclature</th><th scope="col">Note</th></tr></thead>
            <tbody>{items.map(i => <tr key={i.name} id={i.n ? `item-${i.n}` : undefined} data-n={i.n}><td>{i.n ?? "–"}</td><th scope="row">{i.name}</th><td>{i.note}</td></tr>)}</tbody></table>
            <p id="told" aria-live="polite" /><dl className="block">{block.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
    </div></Fig>;
}
