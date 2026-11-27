import { useState } from 'react';
import { RotateCcw } from 'lucide-react';

/** A continuous pen stroke, not a mask sliding over a font. */
export default function AuthGreeting() {
  const [replay, setReplay] = useState(0);
  return <div className="ma-greeting">
    <svg key={replay} viewBox="0 0 500 220" role="img" aria-label="Hello" className="ma-hello">
      <path className="ma-hello-stroke" pathLength="1" fill="none" stroke="currentColor" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round"
        d="M55 177 C80 134 128 65 116 44 C96 12 67 99 69 177 C85 139 106 124 120 132 C139 145 112 174 133 181 C146 184 158 168 163 158 C180 156 197 142 184 136 C160 122 148 162 166 176 C186 197 211 168 224 148 C248 112 278 48 260 38 C234 23 212 110 217 155 C219 200 251 178 276 150 C303 118 336 49 318 38 C293 20 271 115 278 160 C284 200 320 177 338 153 C353 127 384 127 394 146 C405 171 382 194 360 180 C338 164 350 135 371 136 C394 138 401 153 427 147 C440 143 449 135 456 125" />
    </svg>
    <div className="ma-greeting-caption"><span>A good place to begin.</span><button type="button" onClick={() => setReplay(value => value + 1)} aria-label="Replay hello animation" title="Replay greeting"><RotateCcw size={15} aria-hidden="true" /></button></div>
  </div>;
}
