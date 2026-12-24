/** What can be done by hand. Only the 3D can do it, so the scene shows these lines: for (const e of $$(".tip")) e.hidden = false. `mouse` is for what a finger can't do. */
export function Hint({ children, mouse }: { children: string; mouse?: boolean }) { return <span className={mouse ? "tip mouse" : "tip"} hidden>{children}</span>; }
