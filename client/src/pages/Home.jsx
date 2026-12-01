import ServerStatus from "../components/ServerStatus";

function Home() {
    return (
        <main className="home-container">
            <div className="hero">
                <span className="project-label">
                    CSE471 GROUP 02
                </span>

                <h1>MedhaMancha</h1>

                <p>
                    Your companion for smarter
                    SSC and HSC exam preparation.
                </p>

                <ServerStatus />
            </div>

            <footer>
                MERN Stack | Project Foundation
            </footer>
        </main>
    );
}

export default Home;