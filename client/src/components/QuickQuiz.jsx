import { useState } from "react";
import { ArrowRight, Check, RotateCcw, Trophy, X, Zap } from "lucide-react";

const rounds = [
    [
        ["Math", "If 2x + 5 = 17, what is x?", ["4", "5", "6", "7"], 2, "Subtract 5 from both sides, then divide 12 by 2."],
        ["Biology", "Where does photosynthesis take place in a plant cell?", ["Nucleus", "Chloroplast", "Vacuole", "Cell wall"], 1, "Chloroplasts contain chlorophyll, which absorbs light."],
        ["English", "Which word is an adverb in “She solved it quickly”?", ["She", "solved", "it", "quickly"], 3, "Quickly describes how she solved it."]
    ],
    [
        ["Physics", "What is the SI unit of force?", ["Newton", "Joule", "Watt", "Pascal"], 0, "One newton accelerates a 1 kg mass at 1 m/s²."],
        ["Math", "What is the sum of the interior angles of a triangle?", ["90°", "120°", "180°", "360°"], 2, "In plane geometry the three angles together form a straight angle."],
        ["Chemistry", "Which element has the symbol Na?", ["Neon", "Sodium", "Nitrogen", "Nickel"], 1, "Na comes from the Latin name natrium."]
    ],
    [
        ["ICT", "What is the decimal value of binary 1010?", ["8", "9", "10", "12"], 2, "The two 1s represent 8 and 2, which add up to 10."],
        ["Geography", "Which line of latitude crosses Bangladesh?", ["Equator", "Tropic of Cancer", "Arctic Circle", "Tropic of Capricorn"], 1, "The Tropic of Cancer runs through Bangladesh at about 23.5° north."],
        ["Math", "What is the next square number after 49?", ["56", "60", "63", "64"], 3, "49 is 7 squared. The next square is 8 × 8, or 64."]
    ],
    [
        ["Bangla", "‘বিদ্রোহী’ কবিতার রচয়িতা কে?", ["কাজী নজরুল ইসলাম", "জসীমউদ্দীন", "জীবনানন্দ দাশ", "সুকান্ত ভট্টাচার্য"], 0, "কাজী নজরুল ইসলামের ‘অগ্নিবীণা’ কাব্যগ্রন্থে ‘বিদ্রোহী’ কবিতাটি রয়েছে।"],
        ["Physics", "What is the speed of a cyclist who travels 120 m in 20 s at a steady pace?", ["4 m/s", "5 m/s", "6 m/s", "8 m/s"], 2, "Divide the distance by the time. 120 ÷ 20 = 6."],
        ["English", "What is the plural of criterion?", ["Criterion", "Criteria", "Criterias", "Criteries"], 1, "Criterion is singular. Criteria is its standard plural."]
    ]
];

export default function QuickQuiz() {
    const [round, setRound] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [index, setIndex] = useState(0);
    const questions = rounds[round];
    const score = answers.filter((choice, i) => choice === questions[i][3]).length;
    const finished = index === questions.length;
    const [subject, prompt, options, correct, explanation] = questions[index] || [];
    const chosen = answers[index];
    const answered = chosen !== undefined;

    function next() {
        if (finished) {
            setRound((round + 1) % rounds.length);
            setIndex(0);
            setAnswers([]);
        } else setIndex(index + 1);
    }

    return <section id="quiz" tabIndex={-1} aria-labelledby="quiz-title">
        <div className="quiz-intro">
            <Zap size={40} fill="#ffcb43" strokeWidth={1.6}/>
            <h2 id="quiz-title">Quick quiz</h2>
            <p>Three questions. No timer. See how many you can get right.</p>
            <progress aria-label="Questions answered" value={answers.length} max={questions.length}/>
        </div>
        <div className="question">
            <div aria-live="polite">
                {finished ? <>
                    <Trophy size={44} fill="#ffd562"/>
                    <h3>You scored {score} out of {questions.length}!</h3>
                    <p>{score === questions.length ? "Perfect round!" : "Give another set of questions a try."}</p>
                </> : <>
                    <strong>{subject} · {index + 1} of {questions.length}</strong>
                    <h3>{prompt}</h3>
                </>}
            </div>
            {!finished && <div className="answers">
                {options.map((option, i) => <button key={option}
                    className={answered && i === correct ? "right" : chosen === i ? "wrong" : ""}
                    disabled={answered} onClick={() => setAnswers([...answers, i])}>
                    {option}{answered && i === correct ? <Check size={19}/> : chosen === i && <X size={19}/>}
                </button>)}
            </div>}
            <div role="status">
                {answered && <p className="mt-4"><b>{chosen === correct ? "Correct!" : "The answer is " + options[correct] + "."}</b> {explanation}</p>}
            </div>
            {(answered || finished) && <button className="primary-link mt-5" onClick={next}>
                {finished ? <>Play again <RotateCcw size={17}/></> : <>
                    {index + 1 === questions.length ? "See score" : "Next question"} <ArrowRight size={17}/>
                </>}
            </button>}
        </div>
    </section>;
}
