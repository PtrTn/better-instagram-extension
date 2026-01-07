function renderVideoPlayer(video) {
    if (!video || video.isSetup === true) {
        return;
    }

    // Remove width limitation on container
    let playerDiv = document.querySelector('main > div > div');
    playerDiv.style.maxWidth = '';

    // Remove instagram controls
    if (video.nextSibling) {
        video.nextSibling.remove();
    }

    // Cancel auto-mute
    let mutedByUser = false;
    video.addEventListener('volumechange', function (event) {
        if (mutedByUser) {
            mutedByUser = false;
            return;
        }
        video.muted = false;
    }, false);

    // Cancel auto-play on load
    let playedByUser = false;
    video.addEventListener('play', () => {
        if (playedByUser === false) {
            video.pause();
            return;
        }
        playedByUser = false;
    }, false);

    // Cancel auto-play on tab change
    document.addEventListener('visibilitychange', function(event) {
        if (document.hidden){
            playedByUser = false;
            return;
        }
        video.pause();
    });

    let controls = ['play', 'progress', 'mute', 'volume', 'settings','fullscreen'];
    const player = new Plyr(video, {
        autoplay: false,
        hideControls: false,
        controls: controls,
        listeners: {
            mute: function(event) {
                mutedByUser = true;
            },
            play: function(event) {
                playedByUser = true;
            },
            pause: function(event) {
                playedByUser = false;
            },
            volume: function(event) {
                chrome.storage.sync.set({ volume: player.volume });
            }
        },
    });
    chrome.storage.sync.get(['volume'], function (data) {
        player.volume = data.volume;
    });

    player.pause();
    player.restart();

    video.isSetup = true;
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        // If a new article was added.
        for (const node of mutation.addedNodes) {
            if (node instanceof Element && node.tagName === 'VIDEO') {
                renderVideoPlayer(node);
            }
            if (node instanceof Element && node.tagName === 'DIV') {
                for (const el of node.querySelectorAll('video')) {
                    renderVideoPlayer(el);
                }
            }
        }
    }
});

observer.observe(
    document.querySelector('html'),
    { attributes: false, childList: true, subtree: true }
);

renderVideoPlayer(document.querySelector('video'));