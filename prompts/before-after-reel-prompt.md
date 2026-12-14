Build me a vertical before/after reel (1080x1920, 30 fps, MP4) in Remotion (React + TypeScript), rendered from code. It shows the RAW footage of a talking-head video next to the FINAL edited version, playing in sync for the full length with the final edit's audio, plus a live "editing timeline" panel underneath. Use it to promote my video-editing service.

INPUTS I WILL GIVE YOU
- raw.mp4: the original unedited footage.
- final.mp4: the finished edit of the same video, with audio.
- Optional: the edit's real timeline data (cut times, overlay times, caption times). If I don't give it, work it out yourself: detect cuts with ffmpeg scene detection, caption timing from a Whisper transcription of final.mp4, and the voice loudness from the audio.

PREP
- If either clip is iPhone HDR (HLG / Dolby Vision), tone-map it to SDR bt709 first, or it will look washed out:
  zscale=t=linear:npl=300,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p
- Scale both clips to 1080x1920 and save them as public/clips/raw.mp4 and public/clips/final.mp4.
- The reel lasts as long as FINAL. If RAW is shorter, freeze its last frame (Remotion <Freeze>) until the end.
- RAW is always muted. The only audio is FINAL's.

LAYOUT (all coordinates on the 1080x1920 canvas)
1. Background: a warm cream vertical gradient, light tan at the top fading to off-white at the bottom:
   #DDBF8A 0%, #EAD3A6 22%, #F3E5C8 48%, #F8F0DF 75%, #FBF6EC 100%.
2. RAW card: left 74, top 312, 402x715, rotated -2deg.
   - 22px rounded corners, 5px white border, soft brown shadow (0 24px 50px rgba(90,60,10,0.35)).
   - Video covers the card (object-fit: cover).
3. FINAL card: left 496, top 200, 500x950, rotated +2deg.
   - Same styling as RAW, slightly bigger shadow. It overlaps RAW a little and is the hero.
4. Tag pills on top of each card, centred and overlapping the top edge by about 34px.
   - Brown gradient (#A06C1C to #8A5A12), 10px radius, bold cream text (#FFF6E2), about 34px font.
   - Text "RAW" (pill about 168px wide) and "FINAL" (pill about 190px wide).
5. Tagline band: full width, top 1186, height 78.
   - Brown gradient (#96631A to #8A5A12).
   - Centred cream text, 44px semibold: "Turn your videos into a premium masterpiece."
6. Timeline panel: left 70, top 1288, 940x370.
   - Dark (#1C1D20), 22px radius, 2px green border (#3DDC84) with a soft green glow. Make it look like a real NLE (Premiere / CapCut).
   - Top-left: a running timecode in blue monospace, 00:00:SS:FF, driven by the current frame.
   - A ruler with ticks every 5 s and labels every 10 s.
   - Video tracks V2 to V8, each a row of coloured rounded clips drawn from the REAL edit:
     - V2 teal: the footage, split at every real cut.
     - V3: person cutout.
     - V4 purple: transitions / bridges.
     - V5 pink: windows.
     - V6 orange: text behind the speaker.
     - V7 purple: overlays.
     - V8 blue: captions ("Subtitle").
   - Clips wider than about 34px get a tiny white monospace label.
   - Audio tracks:
     - A1: the voice waveform, drawn as thin green bars from the real loudness of final.mp4 (compute an RMS envelope per frame in Python and save it to JSON).
     - A2: a music-bed waveform.
     - A3: small green blocks at each sound effect / cut.
   - A blue playhead line with a triangle head moves across the timeline in sync with the video.
7. "DM NOW!": centred at top 1690, 96px extra-bold, brown #8A5A12, with a very slight breathing scale (about 2%).

MOTION
- Entrance over the first 0.6–1.0 s, all eased with bezier(0.22, 1, 0.36, 1):
  - RAW slides in from the left with a fade.
  - FINAL slides in from the right, about 0.08 s later.
  - The tagline band wipes open with scaleX from the centre.
  - The timeline panel rises about 40px and fades in.
  - "DM NOW!" fades in last.
- Nothing else moves except the playhead, the timecode and the gentle "DM NOW!" breathing. The videos are the show.
- Fade to black over the last 0.35 s.

STYLE RULES
- It must look like a real designer made it, not an AI template:
  - no emojis
  - no neon gradients
  - no heavy vignette
  - no zooming into the videos
- Keep the tags, band and "DM NOW!" in the same brown family, so the palette is just cream, brown, white and the dark timeline.
- Font: a clean geometric sans (Geist, Inter or similar), loaded with FontFace + delayRender so the first frame never shows a fallback font.
- Brand version: put my logo and handle small under "DM NOW!". Unbranded version: none.

OUTPUT
- Render with Remotion, then finish with ffmpeg:
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -af "loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 -c:a aac -b:a 256k -movflags +faststart
- Before the full render, render 4–6 stills (start, entrance, middle, a cut, the end) and check:
  - nothing overlaps badly
  - the RAW and FINAL cards play the same moment
  - the playhead is on time
- Check the audio is in sync with FINAL's lips.
