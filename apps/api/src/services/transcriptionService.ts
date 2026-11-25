import { spawn } from "child_process";
import path from "path";

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptionResult {
  language: string;
  duration: number;
  segments: TranscriptSegment[];
}

export const transcribeAudio = async (
  audioPath: string,
): Promise<TranscriptionResult> => {
  // The worker is launched from apps/api.
  const projectDirectory = process.cwd();

  const pythonPath = path.join(
    projectDirectory,
    ".venv",
    "Scripts",
    "python.exe",
  );

  const scriptPath = path.join(
    projectDirectory,
    "transcription",
    "transcribe.py",
  );

  // Make CUDA libraries installed in the Python venv
  // available to CTranslate2 on Windows.
  const sitePackages = path.join(
    projectDirectory,
    ".venv",
    "Lib",
    "site-packages",
    "nvidia",
  );

  const existingPath = process.env.PATH ?? process.env.Path ?? "";

  const child = spawn(
    pythonPath,
    [scriptPath, audioPath],
    {
      cwd: projectDirectory,
      env: {
        ...process.env,
        PATH: [
          path.join(sitePackages, "cublas", "bin"),
          path.join(sitePackages, "cudnn", "bin"),
          path.join(sitePackages, "cuda_nvrtc", "bin"),
          existingPath,
        ].join(path.delimiter),
        PYTHONUNBUFFERED: "1",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  return new Promise((resolve, reject) => {
    let stdout = "";
    let stderr = "";
    let settled = false;

    child.stdout.on("data", (data: Buffer) => {
      stdout += data.toString();
    });

    child.stderr.on("data", (data: Buffer) => {
      stderr += data.toString();
    });

    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      reject(error);
    });

    child.on("close", (code) => {
      if (settled) return;
      settled = true;

      if (code !== 0) {
        reject(
          new Error(
            `Whisper transcription failed (exit code ${code}): ${stderr}`,
          ),
        );
        return;
      }

      try {
        const result = JSON.parse(stdout) as TranscriptionResult;
        resolve(result);
      } catch {
        reject(
          new Error(
            `Failed to parse Whisper output. ${stderr}\nOutput: ${stdout.slice(0, 1000)}`,
          ),
        );
      }
    });
  });
};