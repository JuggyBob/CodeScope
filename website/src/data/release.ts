// Build-time GitHub latest-release data for JuggyBob/CodeScope.
// Fetched once at build; every export falls back gracefully if the API is unreachable.

const REPO = "JuggyBob/CodeScope";
const API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;

type GithubAsset = { name: string; browser_download_url: string };
type GithubRelease = { tag_name?: string; assets?: GithubAsset[] };

let tag = "";
let assets: GithubAsset[] = [];

try {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "CodeScope-website",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(API_URL, { headers, signal: AbortSignal.timeout(8000) });
  if (res.ok) {
    const data = (await res.json()) as GithubRelease;
    tag = data.tag_name ?? "";
    assets = data.assets ?? [];
  }
} catch {
  // Offline / rate-limited build: fall back to the unversioned /releases/latest URLs below.
}

export const releaseTag = tag;
export const releaseVersion = tag.replace(/^v/, "");
export const releaseUrl = tag
  ? `https://github.com/${REPO}/releases/tag/${tag}`
  : `https://github.com/${REPO}/releases/latest`;

function assetUrl(name: string): string {
  const found = assets.find((a) => a.name === name);
  return found?.browser_download_url ?? `https://github.com/${REPO}/releases/latest/download/${name}`;
}

// Asset names are unversioned in this repo, so the /releases/latest/download/<name>
// fallback above always resolves to the latest release's asset.
export const setupUrl = assetUrl("CodeScope-Setup.exe");
export const portableUrl = assetUrl("CodeScope-portable.zip");
export const selfContainedUrl = assetUrl("CodeScope-windows-x64-self-contained.zip");
