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

    // todo: apply to new videos when scrolling homepage
    // todo: test if carousel videos work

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

    // Prevent cropping out when viewing from homepage
    player.elements.container.style.height = '100%';

    // Stop auto-play on load and rewind to start of video
    player.pause();
    player.restart();

    // Prevent duplicate setup
    video.isSetup = true;

}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        // If a new article was added.
        for (const addedNode of mutation.addedNodes) {
            if (addedNode instanceof Element && addedNode.tagName === 'VIDEO') {
                renderVideoPlayer(addedNode);
            }
            if (addedNode instanceof Element && addedNode.tagName === 'DIV') {
                for (const childNode of addedNode.querySelectorAll('video')) {
                    renderVideoPlayer(childNode);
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