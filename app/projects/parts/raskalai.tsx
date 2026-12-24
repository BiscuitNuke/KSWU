import { Fig } from "../../ui/fig";
import { Hint } from "../../ui/hint";
import { Pic } from "../../ui/pic";

/** My desktop, one of the machines that run the models. The line below it says which part came out. */
export function Desk() {
    return <><Pic name="hub/still-raskalai" phone={900} alt="My desktop, shut down: two computers in one case, with water cooling tubes." first />
        <div className="under"><p id="partsay" role="status" /><p><Hint>Click or tap a part to take it out.</Hint><span className="then"> <Hint>Then drag to turn it.</Hint></span></p></div></>;
}

/** The four that can take a job, from the small one to the one outside. The router picks by how hard the task looks. */
const steps: [name: string, when: string][] = [["A small fast one", "Simple stuff"], ["A 35B coder", "Real work"], ["A heavy model", "When that isn't enough"], ["A frontier model", "Only after I tap approve"]];
const jobs: [id: string, name: string, answer: string][] = [["easy", "Easy one", "Handled at home."], ["real", "Real work", "Handled at home. Took a bigger one."]];
const answers: [id: string, name: string, answer: string][] = [["yes", "Approve", "Sent. One question, scrubbed first."], ["no", "Not this time", "Fine. It stays in the house."]];

export function Jobs() {
    return <Fig n={1} title="Who takes the job" note="Drawn simple on purpose"><div className="jobs">
        <div className="pick" id="pick" role="group" aria-label="Give it a job" hidden>{[...jobs, ["stuck", "It's stuck"]].map(([id, name]) => <button key={id} type="button" data-job={id} aria-pressed={false}>{name}</button>)}</div>
        <ol id="steps">{steps.map(([name, when], i) => <li key={name}><i aria-hidden="true" /><b>{name}</b><span>{when}</span><em>{i === 3 && "Outside"}</em></li>)}</ol>
        <div id="said" aria-live="polite">
            <div data-job="none"><p>My desktop sleeps. So does this one.</p></div>
            {jobs.map(([id, name, answer]) => <div key={id} data-job={id}><h3>{name}</h3><p className="answer">{answer}</p></div>)}
            <div data-job="stuck"><h3>It's stuck</h3><div className="ask"><p className="answer">Send one question out?</p><p>Nothing goes out until I approve it.</p>
                <div className="end"><div className="acts" id="ask" hidden>{answers.map(([id, name], i) => <button key={id} type="button" className={i ? "btn two" : "btn"} data-say={id}>{name}</button>)}</div>
                    <dl>{answers.map(([id, name, answer]) => <div key={id} data-say={id}><dt>{name}</dt><dd>{answer}</dd></div>)}</dl></div></div></div>
        </div>
        <p className="real">Here it wakes up for any job. Waking the real one on demand is next.</p>
        <div className="box"><Pic name="hub/still-raskalai-asleep" alt="The same desktop from the other side. It runs when it gets a job." /></div>
    </div></Fig>;
}
