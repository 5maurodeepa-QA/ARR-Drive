/* ---------- 1. YOUR PLAYLIST ---------- */
const playlist = [
  {
    title: "Nenjukkule",
    artist: "A.R. Rahman & Shakthisree Gopalan",
    youtubeId: "xIO4LFjl1SI",
  },
  {
    title: "Azhagiye",
    artist: "A.R. Rahman, Arjun Chandy, Haricharan & Jonita Gandhi",
    youtubeId: "CFj1HXUGhaY",
  },
  {
    title: "Munbe Vaa",
    artist: "A.R. Rahman, Shreya Ghoshal & Naresh Iyer",
    youtubeId: "rp3_FhRnIRw",
  },
  {
    title: "Sandai Kozhi",
    artist: "A.R. Rahman & Madhushree",
    youtubeId: "dnDrd12ua8k",
  },
  {
    title: "Vaan Varuvaan",
    artist: "A.R. Rahman & Shashaa Tirupati",
    youtubeId: "2JVg8j9w7Mg",
  },
  {
    title: "Kun Faya Kun",
    artist: "A.R. Rahman, Javed Ali & Mohit Chauhan",
    youtubeId: "T94PHkuydcw",
  },
  {
    title: "Dil Se Re",
    artist: "A.R. Rahman",
    youtubeId: "MYfaX0BH2AY",
  },
];

/* ---------- 2. GRAB ELEMENTS ---------- */
const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const seek = document.getElementById("seek");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const trackTitleEl = document.getElementById("trackTitle");
const trackArtistEl = document.getElementById("trackArtist");
const playlistEl = document.getElementById("playlist");
const playerStatusEl = document.getElementById("playerStatus");

let currentIndex = 0;
let player;
let progressTimer;

/* ---------- 3. RENDER PLAYLIST LIST ---------- */
function renderPlaylist() {
  playlistEl.innerHTML = "";
  playlist.forEach((song, i) => {
    const li = document.createElement("li");
    li.textContent = song.title;
    li.addEventListener("click", () => loadTrack(i, true));
    playlistEl.appendChild(li);
  });
  highlightActive();
}

function highlightActive() {
  [...playlistEl.children].forEach((li, i) => {
    li.classList.toggle("active", i === currentIndex);
  });
}

/* ---------- 4. LOAD + PLAY ---------- */
function loadTrack(index, autoplay) {
  currentIndex = (index + playlist.length) % playlist.length;
  const song = playlist[currentIndex];

  trackTitleEl.textContent = song.title;
  trackArtistEl.textContent = song.artist;
  seek.value = 0;
  currentTimeEl.textContent = "0:00";
  durationEl.textContent = "0:00";

  highlightActive();
  if (!player?.cueVideoById) return;
  autoplay
    ? player.loadVideoById(song.youtubeId)
    : player.cueVideoById(song.youtubeId);
}

function togglePlay() {
  if (!player?.getPlayerState) return;
  player.getPlayerState() === YT.PlayerState.PLAYING
    ? player.pauseVideo()
    : player.playVideo();
}

function updateProgress() {
  if (!player?.getDuration) return;
  const duration = player.getDuration();
  const currentTime = player.getCurrentTime();
  seek.max = duration || 100;
  seek.value = currentTime || 0;
  currentTimeEl.textContent = formatTime(currentTime);
  durationEl.textContent = formatTime(duration);
}

function handlePlayerState(event) {
  const isPlaying = event.data === YT.PlayerState.PLAYING;
  playBtn.textContent = isPlaying ? "⏸" : "▶";

  clearInterval(progressTimer);
  if (isPlaying) progressTimer = setInterval(updateProgress, 500);
  if (event.data === YT.PlayerState.ENDED) {
    loadTrack(currentIndex + 1, true);
  }
  updateProgress();
}

function handlePlayerError(event) {
  playerStatusEl.hidden = false;
  playerStatusEl.textContent = `YouTube could not play this video (error ${event.data}).`;
}

window.onYouTubeIframeAPIReady = function () {
  player = new YT.Player("youtubePlayer", {
    videoId: playlist[currentIndex].youtubeId,
    playerVars: {
      playsinline: 1,
      rel: 0,
    },
    events: {
      onReady: updateProgress,
      onStateChange: handlePlayerState,
      onError: handlePlayerError,
    },
  });
};

/* ---------- 5. PROGRESS BAR (moves the gold dot along the route) ---------- */
function formatTime(sec) {
  if (isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

seek.addEventListener("input", () => {
  player?.seekTo(Number(seek.value), true);
  updateProgress();
});

/* ---------- 6. BUTTONS ---------- */
playBtn.addEventListener("click", togglePlay);
prevBtn.addEventListener("click", () => loadTrack(currentIndex - 1, true));
nextBtn.addEventListener("click", () => loadTrack(currentIndex + 1, true));

/* ---------- 7. INIT ---------- */
renderPlaylist();
loadTrack(0, false);

if (location.protocol === "file:") playerStatusEl.hidden = false;
