export default function getApiError(error) {
    return typeof error.response?.data?.message === "string"
        ? error.response.data.message
        : error.response ? "Something went wrong." : "Unable to connect to the server.";
}
