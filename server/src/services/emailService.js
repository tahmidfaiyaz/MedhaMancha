
async function sendMailtrapEmail({ to, subject, text }) {

    if (!process.env.MAILTRAP_API_TOKEN ||
        !process.env.MAILTRAP_FROM) {
        throw new Error("Mailtrap settings incomplete");
    }

    const response = await fetch(
        "https://send.api.mailtrap.io/api/send",
        {
            method: "POST",

            headers: {
                Authorization:
                    `Bearer ${process.env.MAILTRAP_API_TOKEN}`,

                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                from: {
                    email: process.env.MAILTRAP_FROM,
                    name: "MedhaMancha"
                },

                to: [{ email: to }],

                subject,
                text
            }),

            signal: AbortSignal.timeout(15000)
        }
    );

    if (!response.ok) {
        throw new Error(
            `Mailtrap API error: HTTP ${response.status}`
        );
    }

    const result = await response.json();

    if (result.success !== true) {
        throw new Error("Mailtrap did not accept the email");
    }

    return result;
}

module.exports = { sendMailtrapEmail };
