from faster_whisper import WhisperModel
import sys
import json

audio_path = sys.argv[1]

model = WhisperModel(
    "small",
    device="cuda",
    compute_type="float16",
)

segments, info = model.transcribe(audio_path)

result = []

for segment in segments:
    result.append({
        "start": segment.start,
        "end": segment.end,
        "text": segment.text.strip(),
    })

print(json.dumps({
    "language": info.language,
    "duration": info.duration,
    "segments": result,
}))