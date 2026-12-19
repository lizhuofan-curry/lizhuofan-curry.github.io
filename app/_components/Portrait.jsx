"use client";
import { useEffect, useRef, useState } from "react";
import { usePresence, useProfile } from "./Presence";
const gestures = ["joy", "wink", "shy", "yawn", "music", "basket"];
const replies = {
  joy: "你好呀！",
  wink: "今天也要开心！",
  shy: "头发要乱啦！",
  yawn: "啊呜…",
  music: "听首歌吧～",
  basket: "来投个三分！",
};
function Props({ mode }) {
  if (mode === "code")
    return (
      <g className="laptop">
        <path fill="#9caecc" d="M65 183H174Q180 183 179 190L173 227H68L61 190Q60 183 65 183Z" />
        <path fill="#dae8fb" d="M56 226H185Q185 234 176 234H65Q56 234 56 226Z" />
        <path d="M111 201l-6 5 6 5m17-10 6 5-6 5m-6-10-5 12" stroke="#fff" strokeWidth="3.4" />
        <path
          className="typing"
          d="M54 196l-9-5m10 15-12 1m143-11 9-6m-9 15 10 1"
          stroke="var(--accent)"
        />
      </g>
    );
  if (mode === "learn")
    return (
      <g className="book">
        <path
          d="M120 205Q98 193 64 194L69 232Q100 228 120 238Q142 228 170 232L176 194Q141 194 120 205"
          fill="#6f9ac8"
        />
        <path
          d="M120 201Q99 188 70 189L75 226Q99 222 120 233Q143 222 165 226L170 189Q142 188 120 201V233"
          fill="#fff7df"
        />
        <path
          d="M83 200q17 0 28 6m-27 2q16 0 26 6m20-8q10-5 29-6m-28 13 15-4"
          stroke="#d9bd98"
          strokeWidth="2"
        />
        <path d="M152 191v21l5-6 5 3v-19" fill="#e47d69" strokeWidth="1.5" />
        <path
          fill="#ffdfc3"
          d="M71 208c-15-5-18 19 0 18 10-1 4-8 0-9 7-3 6-7 0-9M170 208c17-5 18 19 0 18-10-1-4-8 0-9-7-3-6-7 0-9"
        />
      </g>
    );
  if (mode === "basket")
    return (
      <g className="dribble">
        <circle cx="174" cy="200" r="30" fill="#f48c44" />
        <path
          d="M148 185c14-20 51-12 46 18-3 17-25 27-42 14 20 27 67 3 48-32-8-16-39-25-52 0"
          fill="#ce542b"
          stroke="none"
        />
        <g transform="rotate(-28 174 200)" strokeWidth="2.2">
          <path d="M144 200h60m-30-30v60m-21-51q23 21 0 42m42-42q-23 21 0 42" />
        </g>
        <path d="M153 189q4-9 12-11" stroke="#ffd594" strokeWidth="4" />
        <path fill="#ffdfc3" d="M152 222c-15-1-14 5-5 8 11 10 33 7 33-1q-15 3-28-7" />
      </g>
    );
  if (mode === "break")
    return (
      <g className="tea">
        <path
          className="steam"
          d="M66 183q7-5 0-10t0-11m14 23q8-4 2-9t0-11"
          stroke="#a4a3b7"
          strokeWidth="3"
        />
        <path d="M57 200c-21-11-23 24 4 16" strokeWidth="6" />
        <path d="M51 194q23-9 48 0l-5 31q-19 9-37 0Z" fill="#f8c569" />
        <ellipse cx="75" cy="194" rx="24" ry="5" fill="#935538" />
        <path d="M68 210c-2-7 6-8 8-3 5-7 12 0 6 5l-6 6Z" fill="#fff" stroke="none" />
        <path d="M100 206q-14-5-9 5-9 6 1 9 17 4 14-10Z" fill="#ffdfc3" />
      </g>
    );
  if (mode === "sleep")
    return (
      <g className="sleep-letters" fill="var(--accent)" stroke="none" fontWeight="800">
        <text x="195" y="67" fontSize="19">
          z
        </text>
        <text x="207" y="49" fontSize="23">
          Z
        </text>
        <text x="220" y="25" fontSize="28">
          Z
        </text>
      </g>
    );
  if (mode === "music")
    return (
      <g stroke="var(--accent)" fill="var(--accent)" className="notes">
        <path d="M19 65V44l19-5v20" fill="none" />
        <ellipse cx="14" cy="65" rx="5" ry="3" />
        <ellipse cx="33" cy="59" rx="5" ry="3" />
        <path d="M213 42V18l14 5-1 6-13-4" />
        <ellipse cx="208" cy="42" rx="6" ry="4" />
      </g>
    );
  return null;
}
export function Portrait({ mode }) {
  const presence = usePresence();
  const profile = useProfile();
  const season = profile?.season || "none";
  const [gesture, setGesture] = useState("");
  const [count, setCount] = useState(0);
  const surprise = profile?.greeting && count % 3 === 1;
  const ref = useRef(null),
    timer = useRef(null);
  const current =
    gesture === "music" || gesture === "basket" ? gesture : mode || presence?.mode || "idle";
  const happy = !!gesture;
  const sleepy = gesture === "yawn" || (!happy && current === "sleep");
  const shy = gesture === "shy";
  useEffect(() => {
    const el = ref.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame, blinkTimer, endBlink;
    const still = () => reduce.matches || document.documentElement.dataset.motion === "off";
    function blink() {
      if (!still() && !document.hidden) {
        el.classList.add("is-blinking");
        endBlink = setTimeout(() => el.classList.remove("is-blinking"), 145);
      }
      blinkTimer = setTimeout(blink, 2300 + Math.random() * 4300);
    }
    blinkTimer = setTimeout(blink, 1700 + Math.random() * 2000);
    window.addEventListener("zhuo-motion", reset);
    function reset() {
      cancelAnimationFrame(frame);
      el.removeAttribute("style");
    }
    function follow(e) {
      if (still() || e.pointerType === "touch") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - r.x - r.width / 2,
          dy = e.clientY - r.y - r.height / 2;
        const d = Math.max(120, Math.hypot(dx, dy));
        el.style.setProperty("--look", (dx / d) * 4 + "px");
        el.style.setProperty("--lift", (dy / d) * 1.7 + "px");
        el.style.setProperty("--turn", (dx / d) * 4 + "deg");
      });
    }
    document.addEventListener("pointermove", follow);
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    reduce.addEventListener("change", reset);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer.current);
      clearTimeout(blinkTimer);
      clearTimeout(endBlink);
      window.removeEventListener("zhuo-motion", reset);
      document.removeEventListener("pointermove", follow);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      reduce.removeEventListener("change", reset);
    };
  }, []);
  function greet(e) {
    const r = ref.current.getBoundingClientRect();
    const hair = e.detail > 0 && e.clientY - r.top < r.height * 0.47;
    const reaction = hair && gesture !== "shy" ? "shy" : gestures[count % gestures.length];
    setCount((n) => n + 1);
    setGesture(reaction);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setGesture(""), 2400);
  }
  const wink = gesture === "wink";
  return (
    <button
      className="portrait"
      data-mode={current}
      data-gesture={gesture}
      type="button"
      ref={ref}
      aria-label={`和 ${profile?.name || "Zhuo"} 打招呼`}
      onClick={greet}
    >
      <svg
        viewBox="0 0 240 240"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        stroke="#302b39"
        strokeWidth="2.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="portrait-frame">
            <circle cx="120" cy="137" r="94" />
          </clipPath>
          <linearGradient id="hair-tone" x2="0%" y2="100%">
            <stop stopColor="#49414a" />
            <stop offset="1" stopColor="#201e28" />
          </linearGradient>
          <linearGradient id="ear-shell" x2="75%" y2="100%">
            <stop stopColor="#fffef7" />
            <stop offset=".56" stopColor="#e4e2dd" />
            <stop offset="1" stopColor="#b7b9c5" />
          </linearGradient>
          <g id="pupil" stroke="none">
            <ellipse rx="14.2" ry="17.2" fill="#302431" />
            <path d="M-12.6 0Q-1 9 12.6 0C12 20-11 21-12.6 0" fill="#765042" />
            <path d="M-10 7Q-1 12 10 6Q1 22-10 7" fill="#d69860" />
            <ellipse cx="-6" cy="-8" rx="4.7" ry="5.2" fill="#fff" />
            <circle cx="6.5" cy="1.2" r="2.35" fill="#fff" />
            <circle cx="-7" cy="8" r="1.55" fill="#ffdf97" />
          </g>
          <g id="earphone">
            <path d="M50 113C24 100 13 119 18 143Q24 179 49 173Q63 167 55 137Z" fill="#696978" />
            <path
              d="M39 111C30 92 9 114 9 132C8 155 23 176 39 174C56 172 48 153 44 136Z"
              fill="url(#ear-shell)"
            />
            <path d="M27 113Q14 120 15 137" stroke="white" strokeWidth="4.5" />
            <path d="M29 141l2 9" stroke="#898892" strokeWidth="3.2" />
          </g>
          <path
            id="star"
            d="M0 -11Q1 -2 9 0Q2 2 0 11Q-2 2-9 0Q-2-2 0-11Z"
            fill="#ffda82"
            strokeWidth="2.3"
          />
        </defs>
        <circle cx="120" cy="137" r="94" fill="var(--wash)" stroke="var(--bg)" strokeWidth="11" />
        <g clipPath="url(#portrait-frame)">
          <path
            fill={current === "basket" ? "#235ec9" : "#29293a"}
            d="M50 249Q54 205 93 201L100 191H139L147 201Q183 203 194 248Z"
          />
          <path fill="#e9a27a" d="M103 181L101 201C103 216 136 218 140 201L137 185Z" />
          <path
            d="M92 202C100 226 139 225 149 202M71 218L77 234M169 217L164 233"
            stroke={current === "basket" ? "#ffc74a" : "#484859"}
            strokeWidth="3.4"
          />
          <path d="M116 223h7l-6 5h7" stroke="#e0eaff" strokeWidth="2.2" />
        </g>
        <g className="breathing">
          <g className="turn">
            <g className="beat">
              <g key={count} className={count ? "nod" : ""}>
                <g transform="rotate(6 120 130)">
                  <path d="M31 136C-3 7 214-24 210 124" strokeWidth="18" />
                  <path d="M31 136C-3 7 214-24 210 124" stroke="url(#ear-shell)" strokeWidth="13" />
                  <path
                    d="M34 95Q19 170 56 178L54 184L78 181L152 187L179 182Q188 183 195 175L190 172Q216 134 199 89"
                    fill="#24212c"
                  />
                  <path
                    d="M45 108Q43 134 51 154C49 181 81 199 115 201C151 202 186 185 188 159L195 104L127 71Z"
                    fill="#ffdfc3"
                  />
                  <path
                    d="M48 109L55 150L72 126L78 130L94 118L102 129L118 115Q122 132 144 134L143 126L166 132L173 120L186 150L198 107L170 75L67 74Z"
                    fill="#f6b38b"
                    stroke="none"
                  />
                  <path d="M66 119q10-5 19-3M149 116q9-3 18 1" strokeWidth="3.5" />
                  <g fill="#ffad9d" stroke="none">
                    <ellipse cx="69" cy="164" rx="13" ry="6" />
                    <ellipse cx="165" cy="164" rx="13" ry="6" />
                  </g>
                  <path
                    d="M64 162l-2 4m9-4-2 4m9-4-2 4m83-4-2 4m9-4-2 4m9-4-2 4"
                    stroke="#eb7f75"
                    strokeWidth="1.5"
                  />
                  <circle cx="162" cy="159.5" r="1.75" fill="#69403a" stroke="none" />
                  {sleepy || shy ? (
                    <g>
                      <path
                        d={
                          shy
                            ? "M65 145q14-14 30-1M135 144q14-14 30 0"
                            : "M65 140q14 14 30 1M135 141q14 14 30 0"
                        }
                        strokeWidth="4"
                      />
                      {shy ? (
                        <>
                          <g fill="#f18481" stroke="none">
                            <ellipse cx="70" cy="163" rx="15" ry="8" />
                            <ellipse cx="162" cy="163" rx="15" ry="8" />
                          </g>
                          <path d="M104 169q6 6 11 0 6 6 12-1" />
                        </>
                      ) : gesture === "yawn" ? (
                        <ellipse className="yawn" cx="115" cy="174" rx="9" ry="12" fill="#ef887f" />
                      ) : (
                        <path d="M109 170q6 4 13 0" />
                      )}
                    </g>
                  ) : happy ? (
                    <g strokeWidth="4">
                      {wink ? (
                        <>
                          <use href="#pupil" x="82" y="141" />
                          <path d="M62 131Q77 119 99 128M163 131L136 142L161 149" />
                        </>
                      ) : (
                        <path d="M65 146q16-22 32-1M133 145q16-22 32-2" />
                      )}
                      <path
                        d="M105 168Q114 170 127 166C124 182 110 184 105 168Z"
                        strokeWidth="2.5"
                        fill="#ff8f85"
                      />
                    </g>
                  ) : (
                    <>
                      <path
                        className="smiling-eyes"
                        d="M65 146Q80 139 97 144M133 144Q149 138 165 145"
                        strokeWidth="5"
                      />
                      <g className="blink">
                        <g fill="#fffaf4" stroke="none">
                          <path d="M63 139C63 116 101 116 101 139C101 166 63 166 63 139M130 139C130 116 168 116 168 139C168 166 130 166 130 139" />
                        </g>
                        <g className="gaze">
                          <use href="#pupil" x="82" y="141" />
                          <use href="#pupil" x="149" y="141" />
                        </g>
                        <path
                          d="M62 131Q77 119 99 128M131 128Q150 118 169 130"
                          strokeWidth="4.6"
                          stroke="#2c222f"
                        />
                      </g>
                      <path d="M104 169Q114 178 128 165" strokeWidth="2.8" />
                    </>
                  )}
                  {current === "learn" && (
                    <g stroke="#41374b" strokeWidth="3.4">
                      <rect x="57" y="123" width="49" height="38" rx="15" />
                      <rect x="124" y="123" width="49" height="38" rx="15" />
                      <path d="M106 139q9-6 18 0m-67-5-15-2m131 2 16-3" />
                      <path d="M65 139l7-8m61 8 7-8" stroke="white" strokeWidth="2.5" />
                    </g>
                  )}
                  <use href="#earphone" />
                  <use href="#earphone" transform="translate(240 0) scale(-1 1)" />
                  <g className="tousle">
                    <path
                      fill="url(#hair-tone)"
                      d="M42 132Q24 122 30 103Q19 108 12 96Q25 98 25 85Q22 80 14 80Q19 73 28 73Q31 63 43 60Q31 56 33 44Q41 54 55 44Q64 29 85 35Q79 30 79 22Q85 28 98 25Q108 24 116 30Q113 17 97 14Q114 7 124 26Q131 9 148 13Q132 17 133 29Q150 20 170 35Q181 42 190 28Q194 41 182 47Q199 44 204 64Q206 73 218 68Q215 76 209 77Q220 81 215 96Q214 102 226 97Q222 110 210 110Q216 125 199 133L201 124Q197 134 190 141Q192 124 182 118Q177 114 178 103Q178 116 167 120Q169 113 164 106Q162 119 149 120Q154 116 151 109Q144 119 136 116C140 106 126 106 124 94Q125 117 104 129Q110 121 105 110Q94 121 85 114Q92 113 90 104Q82 115 76 112Q64 111 63 123Q60 118 61 114Q57 124 49 126Q52 134 48 140Z"
                    />
                    <g fill="#24212c" stroke="none">
                      <path d="M31 89Q31 111 44 119Q38 99 54 92Q41 110 56 116Q65 115 65 97Q76 106 81 90Q76 111 94 95L92 109Q112 102 116 80Q133 101 142 97Q136 90 139 84Q155 110 166 93Q171 87 167 80Q181 90 183 101L189 94Q198 96 203 87Q208 102 200 110Q207 111 210 106Q210 120 201 127L201 121L191 136Q188 123 181 115L178 101L169 116L164 104L153 117L152 106L139 114Q124 91 121 89Q122 113 109 122L105 107L91 114L91 102Q83 111 66 110L55 122L51 122L48 135L41 126Z" />
                    </g>
                    <g stroke="#201e29" strokeWidth="2.6">
                      <path d="M51 120Q42 111 54 97M36 95Q32 83 45 76Q60 70 54 60M69 112Q74 111 72 105Q69 95 80 88M103 111Q101 100 112 94M122 96Q120 86 129 78M137 115Q152 99 142 92M162 108Q166 103 159 96M182 119Q191 111 185 102M201 124Q201 116 195 112" />
                      <path d="M69 57Q70 41 88 42Q105 44 108 35M126 37Q144 35 149 49Q153 57 165 54M171 63Q193 57 196 76M113 58Q97 49 91 67Q87 77 76 76M157 77Q143 78 139 68Q133 56 122 63M48 87Q59 90 65 81M94 89Q108 90 109 76" />
                    </g>
                    <g fill="#69606a" stroke="none">
                      <path d="M42 74Q44 56 69 52Q62 55 59 64L52 62L54 67Q46 68 42 74M76 66Q80 46 104 47Q94 50 89 59L84 56Q81 63 76 66M113 49Q128 33 142 50Q131 45 129 51L124 48L122 53ZM156 62Q172 53 182 61Q169 59 165 66L160 64L159 68Z" />
                    </g>
                    <path
                      d="M63 59l5-3m28 0 6-3m6-1 2-1m45 12 3 1m34 12 2 3"
                      stroke="#b6a5a2"
                      strokeWidth="3.7"
                    />
                    <path
                      d="M48 47Q50 32 65 32M194 52Q207 52 210 60M67 44Q53 39 58 27M84 86Q67 77 62 95M133 34Q148 25 156 36M183 89Q187 76 173 75M92 30Q89 21 80 18M119 82C116 70 137 69 131 82Q127 87 124 82"
                      strokeWidth="2.2"
                    />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
        <g className="twinkle">
          <use href="#star" x="26" y="182" />
          <use href="#star" x="202" y="199" />
        </g>
        {current !== "music" && current !== "sleep" && (
          <g stroke="var(--accent)" strokeWidth="3.2">
            <path d="M22 46l-9-7m19-2-4-11M215 36l4-19 12 7" />
            <ellipse
              cx="210"
              cy="36"
              rx="5.8"
              ry="4.1"
              fill="var(--accent)"
              transform="rotate(-18 210 36)"
            />
          </g>
        )}
        <Props mode={current} />
        {season !== "none" && (
          <g className="season-art" strokeWidth="2" strokeLinejoin="round">
            {season === "spring" && (
              <g transform="translate(19 57) rotate(-12)">
                <path d="M0 -24V-12 M0 15V27" stroke="#d78b31" />
                <ellipse rx="16" ry="14" fill="#f36756" stroke="#b23f37" />
                <ellipse rx="8" ry="14" stroke="#ffc76c" />
                <path d="M-7 -14H7M-7 14H7M-3 19V28M3 19V28" stroke="#eba735" strokeWidth="4" />
              </g>
            )}
            {season === "winter" && (
              <g stroke="#5388af" fill="#effaff" transform="translate(20 56) rotate(12)">
                {[0, 60, 120, 180, 240, 300].map((a) => (
                  <path
                    key={a}
                    transform={`rotate(${a})`}
                    d="M0 0V-18M-5 -14L0 -9L5 -14"
                    strokeWidth="3"
                  />
                ))}
                <circle r="5" />
              </g>
            )}
            {season === "birthday" && (
              <g transform="translate(53 30) rotate(-20)">
                <path d="M-17 11L-3 -23L17 11Q0 17 -17 11Z" fill="#ffc971" />
                <path d="M-10 0L5 -6M-13 8L10 1" stroke="#e16c79" strokeWidth="4" />
                <circle cx="-3" cy="-23" r="5" fill="#ff9298" />
              </g>
            )}
            {season === "moon" && (
              <path fill="#ffd884" stroke="#c98339" d="M29 31A18 18 0 1 0 40 57Q14 60 29 31Z" />
            )}
          </g>
        )}
      </svg>
      <span role="status">
        {happy && (
          <span key={count} className="hello">
            {surprise ? profile.greeting : replies[gesture]}
          </span>
        )}
      </span>
    </button>
  );
}
