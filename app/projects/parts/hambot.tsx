import { Fig } from "../../ui/fig";
import { Pic } from "../../ui/pic";
import { getProject, type Say } from "../../../lib/profile";

const day = getProject("hambot")!.day!;

/** One message. The bot has Clover's face, as she runs the place. */
function Message({ from, say }: { from: string; say: Say }) {
    const bot = say.who === "bot";
    return <li className={say.title ? "msg card" : "msg"} data-from={from}>{bot ? <Pic name="objects/hambot" /> : <i aria-hidden="true">K</i>}
        <div><p className="who">{bot ? "HamBot" : say.who}{bot && <small>bot</small>}</p><div className="said">{say.title && <h3>{say.title}</h3>}{say.text && <p>{say.text}</p>}{say.lines?.map(l => <p key={l}>{l}</p>)}
            {say.ask && <p className="ask" data-yes={say.ask.yes[1]} data-no={say.ask.no[1]}><b data-ask="yes">{say.ask.yes[0]}</b><b data-ask="no">{say.ask.no[0]}</b></p>}</div></div></li>;
}

/** What is plugged into the bot, each on its own lead, and the channel that all of them end in.
 *  Without scripts it is the whole day, one under the other. With them it goes on one plug at a time. */
export function Channel() {
    return <Fig n={1} title="# house" note="sample day"><div className="day">
        <ul className="plugs" id="plugs" aria-label="What's plugged in">{day.map(p => <li key={p.id} data-plug={p.id}><b>{p.name}</b>{p.cmd && <code>{p.cmd}</code>}<p>{p.what}</p><i className="cable" aria-hidden="true"><i /></i></li>)}</ul>
        <p id="plugged" hidden />
        <div className="chan"><ol id="log">{day.flatMap(p => p.says.map((s, i) => <Message key={p.id + i} from={p.id} say={s} />))}</ol>
            <p className="send" id="send" hidden><span id="typed" /><button className="btn" type="button" id="then">And then?</button></p></div>
    </div></Fig>;
}
