const PROXIES = [
    'https://api.codetabs.com/v1/proxy?quest='
];

const fetchTranscript = async (videoId) => {
    console.log(`Fetching transcript for video: ${videoId}`);

    for (const proxyBase of PROXIES) {
        try {
            console.log(`Trying proxy: ${proxyBase}`);
            // Add bypass parameter
            const targetUrl = `https://www.youtube.com/watch?v=${videoId}&bpctr=9999999999`;
            const response = await fetch(proxyBase + encodeURIComponent(targetUrl));

            console.log(`Response status: ${response.status}`);
            if (!response.ok) {
                throw new Error(`Proxy ${proxyBase} returned status ${response.status}`);
            }

            const html = await response.text();
            console.log(`Fetched HTML length: ${html.length}`);

            const captionTracksRegex = /"captionTracks":(\[.*?\])/;
            const match = html.match(captionTracksRegex);

            if (!match) {
                console.log("Regex match failed for captionTracks");
                continue;
            }

            console.log("Found captionTracks!");
            return "SUCCESS";

        } catch (error) {
            console.warn(`Proxy ${proxyBase} failed:`, error.message);
        }
    }

    throw new Error("All proxies failed.");
};

fetchTranscript('NVZyK8LFXDE')
    .then(result => console.log("Final Result:", result))
    .catch(err => console.error("Final Error:", err.message));
