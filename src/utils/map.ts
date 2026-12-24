import path from "node:path";

export function getMapFilePath(mapName: string) {
  return path.resolve(`scriptfiles/maps/${mapName}.map`);
}

export function isValidMapName(mapName: string) {
  if (
    mapName.length === 0 ||
    mapName !== mapName.trim() ||
    mapName === "." ||
    mapName === ".." ||
    /[<>:"/\\|?*]/.test(mapName)
  ) {
    return false;
  }
  for (let i = 0; i < mapName.length; i++) {
    if (mapName.charCodeAt(i) < 0x20) return false;
  }
  return true;
}

export function normalizeMapName(mapName: string) {
  return mapName.normalize("NFC").toLowerCase();
}

export interface ParseResult {
  varName: string | null;
  funcName: string | null;
  params: string | null;
  comment: string | null;
  isValid: boolean;
}

export function splitMapArgs(params: string | null | undefined): string[] {
  if (!params) return [];

  const args: string[] = [];
  let current = "";
  let inQuotes = false;
  let escaped = false;

  for (const char of params) {
    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }
    if (inQuotes && char === "\\") {
      current += char;
      escaped = true;
      continue;
    }
    if (char === '"') {
      inQuotes = !inQuotes;
      current += char;
      continue;
    }
    if (char === "," && !inQuotes) {
      args.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  args.push(current.trim());
  return args;
}

export function unquoteMapArg(value: string) {
  const trimmed = value.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed.slice(1, -1).replace(/\\(["\\])/g, "$1");
  }
  return trimmed;
}

export function escapeMapString(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
}

export function mapLoad_parseLine(line: string): ParseResult {
  const regex =
    /^\s*(?:([a-zA-Z_]\w*(?:\[\d+\])?)\s*=\s*)?([a-zA-Z_]\w*)\(([\s\S]*)\)\s*;?\s*(?:\/\/\s*(.*))?\s*$/;

  const match = line.match(regex);

  if (!match) {
    return {
      varName: null,
      funcName: null,
      params: null,
      comment: null,
      isValid: false,
    };
  }

  return {
    varName: match[1]?.trim().replaceAll(" ", "") || null,
    funcName: match[2]?.trim() || null,
    params: match[3]?.trim() || null,
    comment: match[4]?.trim() || null,
    isValid: true,
  };
}
