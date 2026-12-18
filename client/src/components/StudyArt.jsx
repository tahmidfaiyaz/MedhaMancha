// Small spot illustrations shared by the landing page and dashboard.
const drawings = {
    books: <g transform="rotate(-8 51 45)">
        <path fill="#ff9567" d="M20 51 77 49q10 3 5 18l-52 8q-13 0-10-24Z"/>
        <path fill="#fffae8" d="m32 61 51-6q-5 6-1 12l-52 6z"/>
        <path fill="#f57855" d="M36 59q-7 6-1 15l-12 1Q9 73 14 60l6-5Z"/>
        <path fill="#a18cff" d="M22 36 74 35Q92 34 88 51L33 62l-11-2q-8-14 0-24Z"/>
        <path fill="#fff5d4" d="m21 46 52-4q8 4 3 12l-53 6q-6-7-2-14Z"/>
        <path fill="#34ba94" d="m12 23 50-11 19 12-51 10z"/>
        <path fill="#1da88c" d="m13 23 17 9q-6 6 0 14l-16-6q-8-5-1-17Z"/>
        <path fill="#fff6df" d="m30 33 51-9q-6 6-1 13l-50 9q-6-6 0-13Z"/>
        <path strokeWidth="1.3" d="m35 38 23-4m-32 18 17-2m-4 16 25-3"/>
        <path fill="#ffd148" d="m65 35-9 2 1 17 5-5 5 2z"/>
    </g>,
    exam: <g>
        <g transform="rotate(-10 44 42)">
            <rect x="16" y="10" width="50" height="64" rx="5" fill="#9a84f5"/>
            <rect x="21" y="15" width="40" height="53" rx="2" fill="#fffdf6"/>
            <path fill="#ffcb4a" d="M30 17V8h6q4-9 10 0h6v9z"/>
            <path stroke="#038770" strokeWidth="3" d="m27 27 3 3 5-6m-8 15 3 3 5-6m-8 15 3 3 5-6"/>
            <path d="M40 28h13M40 40h10M40 52h8"/>
        </g>
        <circle cx="71" cy="56" r="20" fill="#ffbd28"/>
        <path d="M68 35v-5h6v5m-7-5h8m9 10 3-3m-2-1 4 3"/>
        <circle cx="71" cy="56" r="15" fill="#fffcf3"/>
        <path d="M71 45v11l7 4M79 16l4-7m2 13 8-3"/>
    </g>,
    papers: <g>
        <path fill="#ffaf3e" d="M9 24q0-5 5-5h18l7 7h38v45H15Z"/>
        <g transform="rotate(10 55 42)">
            <path fill="#f5e3fd" d="M22 16h48v48H22z"/>
            <path fill="#fffdf6" d="M31 9h39l11 11v42H31z"/>
            <path fill="#e5dfff" d="M70 9v11h11"/>
            <path d="M40 20h18M40 27h32M40 34h24"/>
        </g>
        <path fill="#ffd35a" d="M15 71 24 39h66l-9 32Z"/>
        <path d="M32 46h16"/>
        <circle cx="68" cy="51" r="15" fill="#a5e7e6"/>
        <path fill="#ff7859" d="m77 63 5-5 13 13q1 6-5 5z"/>
        <path stroke="white" strokeWidth="4" d="M59 50q1-6 7-7"/>
    </g>,
    bot: <g>
        <path fill="#7099f3" d="M20 35H9v19h12m57-19h12v19H78M50 24V12"/>
        <circle cx="50" cy="10" r="6" fill="#ffca32"/>
        <rect x="16" y="20" width="68" height="51" rx="20" fill="#e7ecff"/>
        <rect x="23" y="28" width="54" height="32" rx="14" fill="#202d4c"/>
        <path stroke="#7df6e3" strokeWidth="5" d="M36 40v6m28-6v6"/>
        <path stroke="#fff" d="M45 48q5 6 10 0"/>
        <path fill="#ffcd44" d="M84 3q2 11 11 12-9 2-11 11-2-9-11-11 9-1 11-12ZM15 56q2 10 10 11-9 2-10 11-2-9-11-11 10-2 11-11Z"/>
    </g>
};

export default function StudyArt({ name }) {
    return <svg className="study-art" viewBox="0 0 100 84" aria-hidden="true" fill="none"
        stroke="#19243a" strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="51" cy="74" rx="38" ry="5" fill="#142639" opacity=".09" stroke="none" />
        {drawings[name]}
    </svg>;
}
