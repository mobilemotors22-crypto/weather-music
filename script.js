
// MUSIC FOR THE WEATHER
// 36 Selected Tracks

const musicData = {

    sunny: {
        title: "Sunny",
        description: "An opening. Light falls across the room.",
        songs: [
            ["Odyssey - Live at Joshua Tree", "Yussef Dayes"],
            ["God Bless My Homegirls", "Devon Hendryx"],
            ["Wheels Fall Off (feat. Ye)", "Ty Dolla $ign, Ye"],
            ["SUN KISS", "TUIDE"],
            ["Mass Appeal", "Gang Starr"],
            ["Tristeza", "Luiz Bonfá"]
        ]
    },

    cloudy: {
        title: "Cloudy",
        description: "Music for the space between things.",
        songs: [
            ["Mission Infinite", "108"],
            ["「祭ばやしが聞こえる」のテーマ", "George Yanagi, Nadja Band"],
            ["instrumental no. 2", "my bloody valentine"],
            ["Asleep Among Endives", "Ichiko Aoba"],
            ["Woman's Touch (feat. Jamilah Barry)", "Yussef Dayes, Jamilah Barry"],
            ["Victory Is Certain", "APC Band, Jean Touitou"]
        ]
    },

    rain: {
        title: "Raining",
        description: "The world softens behind a sheet of water.",
        songs: [
            ["Private Roots", "speedometer., Yoshie Nakano"],
            ["인생은 미완성", "Lee Jin Gwan"],
            ["Give Up The Fear", "Nia Smith"],
            ["No One's Watching Me (feat. Olivia Dean)", "Ezra Collective, Olivia Dean"],
            ["난 별", "이소라"],
            ["Cmon", "Fred again.., Brian Eno"]
        ]
    },

    snow: {
        title: "Snowing",
        description: "Everything becomes a little more quiet.",
        songs: [
            ["The Homeless Wanderer", "Emahoy Tsege Mariam Gebru"],
            ["Piano Sonata No. 8, Op. 13 (Pathétique)", "Ludwig van Beethoven, Sunwook Kim"],
            ["Finale - Mono", "Seigen Ono"],
            ["Halloween", "Issy Wood"],
            ["Flower", "Taeko Onuki, Ryuichi Sakamoto"],
            ["S.T.A.Y.", "Hans Zimmer"]
        ]
    },

    fog: {
        title: "Foggy",
        description: "Edges disappear. Distance becomes uncertain.",
        songs: [
            ["Dancing in the Dark", "A2O SOUL, A2O"],
            ["코타르 증후군 (Holiday Edition)", "김오키"],
            ["Waulking", "Sydney Spann"],
            ["정도 면에서 최대의 사랑", "김오키"],
            ["夏の終りのハーモニー (Live)", "Koji Tamaki"],
            ["Like Someone in Love", "Bill Evans"]
        ]
    },

    night: {
        title: "Clear night",
        description: "A soundtrack for the hours after dark.",
        songs: [
            ["Intermezzo in E-flat Major, Op. 117 No. 1", "Johannes Brahms, 백건우"],
            ["Call Me Maybe - 2023 Remaster", "Devon Hendryx"],
            ["Go Baby", "Cleo Sol"],
            ["Symphony No. 5 in E Minor, Op. 64", "Pyotr Ilyich Tchaikovsky, Wiener Philharmoniker, Herbert von Karajan"],
            ["Watermelon Man", "Herbie Hancock"],
            ["Gut Genug (with Skepta & Blumengarten)", "KITSCHKRIEG, Skepta, Blumengarten"]
        ]
    }

};


// 기본 설정

const $ = id => document.getElementById(id);
const citySelect = $("city");

let currentWeather = "cloudy";
let tracks = [];
let group = 0;
let requestId = 0;


// 날씨 분류

function classifyWeather(code, isDay) {

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return "snow";
    }

    if ([45, 48].includes(code)) {
        return "fog";
    }

    if (code >= 51) {
        return "rain";
    }

    if (code <= 1) {
        return isDay ? "sunny" : "night";
    }

    return "cloudy";
}


// 음악 무작위 정렬

function startSelection() {

    tracks = [...musicData[currentWeather].songs];

    for (let i = tracks.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [tracks[i], tracks[j]] =
        [tracks[j], tracks[i]];

    }

    group = 0;

    showMusic();
}


// 음악 리스트 표시

function showMusic() {

    const playlist = $("playlist");

    playlist.replaceChildren();

    const selection =
        tracks.slice(group * 3, group * 3 + 3);

    for (const [title, artist] of selection) {

        const link = document.createElement("a");

        link.href =
            "https://www.youtube.com/results?search_query=" +
            encodeURIComponent(artist + " " + title);

        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const info = document.createElement("div");
        info.textContent = title;

        const small = document.createElement("small");
        small.textContent = artist;

        info.appendChild(small);

        const arrow = document.createElement("span");
        arrow.textContent = "↗";

        link.append(info, arrow);

        playlist.appendChild(link);

    }

}


// 실제 날씨 정보 가져오기

async function getWeather() {

    const id = ++requestId;

    const [latitude, longitude] =
        citySelect.value.split(",");

    $("location").textContent =
        citySelect.options[citySelect.selectedIndex].text;

    $("weather").textContent = "Loading...";
    $("temperature").textContent = "--°C";
    $("description").textContent = "Fetching weather...";

    $("playlist").replaceChildren();
    $("shuffle").disabled = true;

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,is_day&timezone=auto`;

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather unavailable");
        }

        const data = await response.json();

        if (id !== requestId) return;

        const weather = data.current;

        if (
            !weather ||
            !Number.isFinite(weather.temperature_2m) ||
            !Number.isFinite(weather.weather_code)
        ) {
            throw new Error("Invalid weather data");
        }

        currentWeather = classifyWeather(
            weather.weather_code,
            weather.is_day
        );

      document.body.dataset.weather = currentWeather;

document.body.dataset.time =
    Number(weather.is_day) === 1 ? "day" : "night";

        $("weather").textContent =
            musicData[currentWeather].title;

        $("temperature").textContent =
            Math.round(weather.temperature_2m) + "°C";

        $("description").textContent =
            musicData[currentWeather].description;

        startSelection();

    } catch (error) {

        if (id !== requestId) return;

        currentWeather = "cloudy";

        document.body.dataset.weather = currentWeather;

        $("weather").textContent = "Unavailable.";

        $("description").textContent =
            "Weather unavailable. Showing a sample playlist.";

        startSelection();

    } finally {

        if (id === requestId) {
            $("shuffle").disabled = false;
        }

    }

}


// 도시 변경

citySelect.addEventListener("change", getWeather);


// 다른 음악 추천

$("shuffle").addEventListener("click", () => {

    group = 1 - group;

    showMusic();

});


// 웹사이트 최초 실행

getWeather();
