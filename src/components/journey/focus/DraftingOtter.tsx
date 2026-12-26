import React from 'react';

// Original Omran-C face and hard hat, with a pivot at the collar. The desk,
// arms, pencil and drawing are separate so the page stays still as he writes.
export function DraftingOtter() {
  return <g transform="translate(240 43)" stroke="#482d2b" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <clipPath id="fc-face">
        <path d="M110 57L115 45L122 24Q138-3 171 0L191 5Q208 17 209 51L217 62L208 72L204 84L210 96L202 94Q192 118 160 121Q130 120 111 93L102 91L108 80L103 74L111 73Z"/>
      </clipPath>
      <linearGradient id="fc-vest" x2=".2" y2="1">
        <stop stopColor="#ffba25"/><stop offset="1" stopColor="#fa6814"/>
      </linearGradient>
      <linearGradient id="fc-sleeve" x2=".3" y2="1">
        <stop stopColor="#2592a5"/><stop offset="1" stopColor="#114762"/>
      </linearGradient>
      <linearGradient id="fc-wood" x2="0" y2="1">
        <stop stopColor="#e9a363"/><stop offset="1" stopColor="#b96940"/>
      </linearGradient>
      <linearGradient id="fc-paper" x2="0" y2="1">
        <stop stopColor="#a8d7ff"/><stop offset="1" stopColor="#e1f4ff"/>
      </linearGradient>
    </defs>
    <g className="fc-tail">
      <path d="M116 185C78 186 14 112 46 79C79 44 131 111 132 154Z" fill="#85472c"/>
      <path d="M62 88l29 56m-8-53l26 44m-58-24l31-21m-24 39l37-26m-26 39l34-26" stroke="#542f25" fill="none" opacity=".62"/>
    </g>
    <path d="M67 184Q59 138 86 110Q105 93 141 92Q201 89 224 131L233 195Z" fill="url(#fc-sleeve)"/>
    <path d="M137 111L150 129L167 113L179 131L191 106M167 113L166 179" fill="none" stroke="#072e45"/>
    <path d="M95 105L116 98Q141 131 139 185H99ZM201 111L189 104L180 185H206Z" fill="url(#fc-vest)"/>
    <path d="M111 111Q124 132 124 169M196 118L190 170" fill="none" stroke="#fff054" strokeWidth="8"/>
    <g className="fc-head">
      <image href="/images/omran-c/review.webp" width="320" height="240" clipPath="url(#fc-face)"/>
      <g className="fc-eyes" transform="rotate(10 176 85)">
        <path fill="#dc8d51" stroke="none" d="M151 79h18v11h-15zM188 79h14l-2 11h-13z"/>
        <path fill="none" d="M155 84q5 5 11 0m22 0q5 5 10 0"/>
      </g>
      <path className="fc-glint" stroke="white" fill="none" d="M143 28q5-13 15-15"/>
    </g>
    <path d="M-116 171H427L496 254H-190Z" fill="url(#fc-wood)" stroke="#874331"/>
    <path d="M-190 249H496V270H-190Z" fill="#8a4930" stroke="#613328"/>
    <path d="M-171 247H498" stroke="#ffc179" strokeWidth="4"/>
    <path d="M-70 192h49m313 43h77m-471-13h111m267-30h54" stroke="#955836" opacity=".46"/>
    <ellipse cx="145" cy="228" rx="159" ry="16" fill="#734126" opacity=".45" stroke="none"/>
    <path d="M22 179H252L295 235H-9Z" fill="url(#fc-paper)" stroke="#44638c"/>
    <path d="M22 182L-6 233Q-13 247 2 242L38 181Q35 172 22 182M243 180L275 234Q294 245 293 233L255 179Q249 172 243 180" fill="#93bdef" stroke="#42679a"/>
    <path d="M30 181L-1 235M250 180L284 234" stroke="white" strokeWidth="4" opacity=".74"/>
    <g stroke="#4872a4" strokeWidth="1.6" fill="none">
      <path d="M44 219H243M53 224H232M52 218V210H78M216 210H236V218M59 225V230M230 225V230M56 228H234"/>
      <path className="fc-ink" pathLength="100" d="M53 218L101 192H185L236 218H53M101 192V218L143 192L185 218V192M143 192V218L101 192M143 218L185 192"/>
    </g>
    <g className="fc-cheer-arm">
      <path d="M204 111Q222 108 229 125L239 104L264 112Q264 160 235 162Q204 162 198 139" fill="url(#fc-sleeve)"/>
      <path d="M232 104L238 94L270 101L266 115Z" fill="#4297a4"/>
      <path d="M240 95L236 80Q236 74 245 68L249 53Q252 44 259 51Q265 57 260 70L278 71Q288 75 282 82Q286 87 280 92Q283 97 275 101L265 103Z" fill="#ca7840"/>
      <path d="M282 82L268 81M280 92L267 90M247 83Q258 81 260 70" fill="none" strokeWidth="2"/>
    </g>
    <g className="fc-rest-arm">
      <path d="M207 116Q239 121 242 164L205 171L194 148" fill="url(#fc-sleeve)"/>
      <path d="M202 158Q216 143 242 155L243 167L202 170Z" fill="#4a9eb2"/>
      <path d="M242 167Q248 182 239 186L209 186Q198 184 207 174Q189 185 190 174Q216 148 242 167Z" fill="#c47b39"/>
      <path d="M217 186L219 178M230 186L230 178" strokeWidth="2"/>
    </g>
    <path d="M100 113Q64 111 61 155L100 161L112 139" fill="url(#fc-sleeve)"/>
    <g className="fc-pencil-arm">
      <path d="M62 154Q74 124 102 148L109 157L74 177Q61 169 62 154" fill="#438ca1"/>
      <path d="M73 151Q85 140 104 153L125 173Q139 181 121 189Q100 198 76 177Q64 167 73 151" fill="#bb6a31"/>
      <path d="M105 139L112 135L142 192L142 202L134 195Z" fill="#ffb629" strokeWidth="2"/>
      <path d="M105 139L112 135L116 143L109 147Z" fill="#ef6666" strokeWidth="1.7"/>
      <path d="M112 149l5-3" stroke="#fbf8de" strokeWidth="4"/>
      <path d="M98 159Q108 148 125 162Q140 160 136 174L121 191Q109 194 104 187" fill="#d58a45"/>
      <path d="M108 174L119 182M113 167L126 175" fill="none" strokeWidth="2"/>
    </g>
    <g fill="#20537c" stroke="#103c61" transform="translate(307 160)">
      <ellipse cx="1" cy="55" rx="39" ry="6" fill="#733d27" opacity=".3" stroke="none"/>
      <path fill="none" strokeWidth="6" d="M20 15C51 6 50 42 21 41"/>
      <path d="M-25 5H25L21 48Q0 60-21 48Z" fill="#e1f1f8"/>
      <ellipse cy="5" rx="25" ry="6"/><path d="M-8 26l8-5 8 5-8 11z" fill="#2c82ed" stroke="none"/>
      <g className="fc-steam" stroke="#fff" strokeWidth="3" fill="none">
        <path d="M-8-5c-10-10 10-13 1-24M3-9c-9-13 9-14 3-27"/>
      </g>
    </g>
    <g transform="translate(-65 157)">
      <path d="M0 26Q-37-4-20-24Q-1-18 2 10Q-5-43 13-39Q28-29 11 10Q27-18 39-12Q49 3 6 31Z" fill="#31aa79" stroke="#145f56"/>
      <path d="M-24 21H32L24 59Q4 64-16 59Z" fill="#f3a761" stroke="#854735"/>
      <path d="M-25 22H33V31H-25Z" fill="#ffca7e" stroke="#854735"/>
    </g>
  </g>;
}
