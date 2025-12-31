// Quick WiFi Speed Test for Index Page
// PHC - Ako Idol Mo

let quickTestRunning = false;

// Auto-run quick speed test on page load
window.addEventListener('load', async () => {
    await detectUserInfo();
    // Auto-start quick test after 2 seconds
    setTimeout(() => {
        quickSpeedTest();
    }, 2000);
});

// Detect user location and ISP
async function detectUserInfo() {
    try {
        const response = await fetch('https://get.geojs.io/v1/ip/geo.json');
        const data = await response.json();

        console.log('Location detected:', data.city, data.country);
    } catch (error) {
        console.log('Location detection failed, continuing with test');
    }
}

// Quick Speed Test (10 seconds)
async function quickSpeedTest() {
    if (quickTestRunning) return;

    quickTestRunning = true;
    const btn = document.querySelector('.quick-test-btn');
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="btn-icon">⏳</span> Testing...';
    }

    try {
        // Step 1: Quick Ping Test
        const ping = await quickPingTest();
        document.getElementById('quick-ping').textContent = ping;

        // Step 2: Quick Download Test (5 seconds)
        const download = await quickDownloadTest();
        document.getElementById('quick-download').textContent = download;

        // Step 3: Quick Upload Test (3 seconds)
        const upload = await quickUploadTest();
        document.getElementById('quick-upload').textContent = upload;

        // Step 4: Calculate Quality
        const quality = calculateQuality(download, upload, ping);
        document.getElementById('quick-quality').textContent = quality;

        // Update button
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<span class="btn-icon">🔄</span> Test Again';
        }

    } catch (error) {
        console.error('Quick test error:', error);
        document.getElementById('quick-download').textContent = 'ERR';
        document.getElementById('quick-upload').textContent = 'ERR';
        document.getElementById('quick-ping').textContent = 'ERR';
        document.getElementById('quick-quality').textContent = 'Failed';

        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<span class="btn-icon">🔄</span> Retry';
        }
    }

    quickTestRunning = false;
}

// Quick ping test
async function quickPingTest() {
    const pings = [];

    for (let i = 0; i < 5; i++) {
        const start = performance.now();

        try {
            await fetch('https://www.cloudflare.com/cdn-cgi/trace', {
                method: 'HEAD',
                mode: 'no-cors',
                cache: 'no-cache'
            });

            const end = performance.now();
            pings.push(end - start);
        } catch (e) {
            pings.push(50);
        }

        await sleep(100);
    }

    return Math.round(pings.reduce((a, b) => a + b) / pings.length);
}

// Quick download test (5 seconds)
async function quickDownloadTest() {
    const startTime = performance.now();
    const duration = 5000; // 5 seconds
    let totalBytes = 0;

    try {
        // Use single file for quick test
        const response = await fetch('https://speed.cloudflare.com/__down?bytes=10000000', {
            cache: 'no-cache'
        });

        const reader = response.body.getReader();

        while (true) {
            if (performance.now() - startTime > duration) {
                reader.cancel();
                break;
            }

            const { done, value } = await reader.read();
            if (done) break;

            totalBytes += value.length;
        }

        const actualDuration = (performance.now() - startTime) / 1000;
        const speedMbps = (totalBytes * 8) / (actualDuration * 1000000);

        return Math.round(speedMbps * 10) / 10;

    } catch (e) {
        console.error('Download test error:', e);
        return 0;
    }
}

// Quick upload test (3 seconds)
async function quickUploadTest() {
    const startTime = performance.now();
    const duration = 3000; // 3 seconds
    const chunkSize = 50000; // 50 KB
    let totalBytes = 0;

    try {
        while (performance.now() - startTime < duration) {
            const data = new Uint8Array(chunkSize);
            crypto.getRandomValues(data);
            const blob = new Blob([data]);

            try {
                await fetch('https://httpbin.org/post', {
                    method: 'POST',
                    body: blob,
                    cache: 'no-cache'
                });

                totalBytes += chunkSize;
            } catch (e) {
                break;
            }
        }

        const actualDuration = (performance.now() - startTime) / 1000;
        const speedMbps = (totalBytes * 8) / (actualDuration * 1000000);

        return Math.round(speedMbps * 10) / 10;

    } catch (e) {
        console.error('Upload test error:', e);
        return 0;
    }
}

// Calculate connection quality rating
function calculateQuality(download, upload, ping) {
    let score = 0;

    // Download score (max 40 points)
    if (download >= 100) score += 40;
    else if (download >= 50) score += 30;
    else if (download >= 25) score += 20;
    else if (download >= 10) score += 10;

    // Upload score (max 30 points)
    if (upload >= 50) score += 30;
    else if (upload >= 20) score += 20;
    else if (upload >= 10) score += 15;
    else if (upload >= 5) score += 10;

    // Ping score (max 30 points)
    if (ping < 30) score += 30;
    else if (ping < 50) score += 20;
    else if (ping < 100) score += 10;

    // Return rating
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
}

// Utility
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

console.log('✓ Quick WiFi Speed Test initialized');
console.log('✓ Made by PHC - Ako Idol Mo');
