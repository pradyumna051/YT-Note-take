const PROXIES = [
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?',
    'https://api.codetabs.com/v1/proxy?quest=',
    'https://thingproxy.freeboard.io/fetch/'
];

const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const fetchTranscript = async (videoId) => {
    let lastError = null;

    for (const proxyBase of PROXIES) {
        try {
            console.log(`Trying proxy: ${proxyBase}`);
            const targetUrl = `https://www.youtube.com/watch?v=${videoId}`;
            const response = await fetch(proxyBase + encodeURIComponent(targetUrl));

            if (!response.ok) {
                throw new Error(`Proxy ${proxyBase} returned status ${response.status}`);
            }

            const html = await response.text();

            // Extract the captionTracks JSON from the HTML
            const captionTracksRegex = /"captionTracks":(\[.*?\])/;
            const match = html.match(captionTracksRegex);

            if (!match) {
                // If no match, maybe the proxy returned a captcha page or something else.
                // Wait a bit before trying the next proxy
                await wait(1000);
                continue;
            }

            const captionTracks = JSON.parse(match[1]);
            // Prefer English captions
            const englishTrack = captionTracks.find(track => track.languageCode === 'en') || captionTracks[0];

            if (!englishTrack) {
                throw new Error("No suitable captions found.");
            }

            // Fetch the actual transcript XML via the same proxy
            const transcriptResponse = await fetch(proxyBase + encodeURIComponent(englishTrack.baseUrl));
            if (!transcriptResponse.ok) {
                throw new Error(`Failed to fetch transcript XML via ${proxyBase}`);
            }

            const transcriptXml = await transcriptResponse.text();

            // Parse the XML to extract text and timestamps
            const parser = new DOMParser();
            const xmlDoc = parser.parseFromString(transcriptXml, "text/xml");
            const textNodes = xmlDoc.getElementsByTagName("text");

            let transcript = "";
            for (let i = 0; i < textNodes.length; i++) {
                const start = parseFloat(textNodes[i].getAttribute("start"));
                const text = textNodes[i].textContent;

                // Format timestamp as MM:SS
                const minutes = Math.floor(start / 60);
                const seconds = Math.floor(start % 60);
                const timestamp = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

                // Decode HTML entities in text
                const decodedText = new DOMParser().parseFromString(text, "text/html").body.textContent;

                transcript += `[${timestamp}] ${decodedText}\n`;
            }

            return transcript; // Success!

        } catch (error) {
            console.warn(`Proxy ${proxyBase} failed:`, error);
            lastError = error;
            // Wait a bit before trying the next proxy
            await wait(1000);
        }
    }

    throw new Error("Could not fetch transcript. This video might be restricted or have no captions available via our proxies.");
};
