# Human_Body_Organizations (人體組織圖譜)

An interactive 3D body atlas that shows Western anatomy and Chinese medicine on the same body, in English, Traditional Chinese, German, Dutch, Spanish, French, Italian, Portuguese, Japanese and Korean.

- 190 muscles, bones, organs, glands, nerves, vessels and ligaments
- 13 body systems, 27 hormones, 18 enzymes and 26 nutrients with their food sources
- 15 neuroscience topics
- Close-up drawings of the eye, ear, mouth and tooth with 51 named parts (`close.js`, `audio-close.json`)
- Female and male reproductive systems, shown separately
- 14 meridians and 361 acupuncture points, each with its traditional function, uses and safety notes
- A "+ English" button shows the English beside any other language
- Spoken names in English and Mandarin; other languages use the voice of the phone or computer
- One file per extra language (`lang-de.json`, `lang-ja.json` and so on). Add `?lang=de` to the address to open a language directly
- Guides to cupping, moxibustion and common injuries

For learning only. It does not replace medical advice and must not be used to guide a needle.

## Files

Keep all files together in the main folder of the repository. `index.html` is the page; the others are its code, 3D models, text and sound.

## Credits and licence

3D anatomy: BodyParts3D, © The Database Center for Life Science, licensed under
[CC Attribution-Share Alike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en).
A few glands, the spinal cord, the main nerves, the lymph nodes, most of the reproductive organs are not in that data; they are simple shapes that mark the place.
The models were simplified, and the simplified models (`mesh-*.json`) are shared under the same licence. Please keep this credit if you copy or change them.
