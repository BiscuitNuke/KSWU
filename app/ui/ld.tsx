/** Facts for search engines. It is data and not a script, so the strict policy lets it be. Text in it can't close the tag. */
export function Ld({ data }: { data: object }) { return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replaceAll("<", "\\u003c") }} />; }
