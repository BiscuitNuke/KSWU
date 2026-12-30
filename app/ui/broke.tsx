/** What broke: a title and his words for each problem. It goes on orange. */
export function Broke({ titles, texts }: { titles: string[]; texts: string[] }) {
    if (titles.length !== texts.length) throw new Error(`${texts.length} problems and ${titles.length} titles`);
    return <ul className="broke">{texts.map((t, i) => <li key={t}><h3>{titles[i]}</h3><p>{t}</p></li>)}</ul>;
}
