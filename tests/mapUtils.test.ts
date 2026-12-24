import assert from "node:assert/strict";
import test from "node:test";

import { getMaterialSize, getMaterialSizeName } from "../src/matSize/index.ts";
import {
  escapeMapString,
  isValidMapName,
  mapLoad_parseLine,
  normalizeMapName,
  splitMapArgs,
  unquoteMapArg,
} from "../src/utils/map.ts";

test("mapLoad_parseLine supports assignment and standalone calls", () => {
  const assignment = mapLoad_parseLine(
    "g_Object[0] = CreateObject(123, 1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 10.0); // object comment",
  );
  assert.equal(assignment.isValid, true);
  assert.equal(assignment.varName, "g_Object[0]");
  assert.equal(assignment.funcName, "CreateObject");
  assert.equal(assignment.comment, "object comment");
  assert.equal(splitMapArgs(assignment.params).length, 8);

  const attachment = mapLoad_parseLine(
    "SetPlayerAttachedObject(playerid, 0, 123, 1, 1.0, 2.0, 3.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, 0xffffffff, 0xffffffff); // model attached",
  );
  assert.equal(attachment.isValid, true);
  assert.equal(attachment.varName, null);
  assert.equal(attachment.funcName, "SetPlayerAttachedObject");
  assert.equal(splitMapArgs(attachment.params).length, 15);
  assert.equal(splitMapArgs(attachment.params)[0], "playerid");

  const removal = mapLoad_parseLine(
    "RemoveBuildingForPlayer(playerid, 7024, -2872.84, -1321.28, 42.38, 100.0); // removal",
  );
  assert.equal(removal.isValid, true);
  assert.equal(removal.funcName, "RemoveBuildingForPlayer");
  assert.equal(splitMapArgs(removal.params).length, 6);

  assert.equal(mapLoad_parseLine("not code").isValid, false);
});

test("map argument parsing is quote-aware and round-trips escapes", () => {
  const text = 'Hello, "world" (test)\\n';
  const line = `SetObjectMaterialText(g_Object[0], "${escapeMapString(text)}", 0, OBJECT_MATERIAL_SIZE_128x128, "Arial", 24, 1, 0xffffffff, 0x0, 0);`;
  const parsed = mapLoad_parseLine(line);
  assert.equal(parsed.isValid, true);
  const args = splitMapArgs(parsed.params);
  assert.equal(args.length, 10);
  assert.equal(unquoteMapArg(args[1]), text);
  assert.equal(unquoteMapArg(args[4]), "Arial");
});

test("map names are validated and normalized for case-insensitive lookup", () => {
  assert.equal(isValidMapName("island"), true);
  assert.equal(isValidMapName("My Map 01"), true);
  assert.equal(isValidMapName(""), false);
  assert.equal(isValidMapName(" island"), false);
  assert.equal(isValidMapName("../island"), false);
  assert.equal(isValidMapName("island/extra"), false);
  assert.equal(isValidMapName("a\u0001b"), false);
  assert.equal(normalizeMapName("Ä"), normalizeMapName("ä"));
});

test("material size helpers reject non-canonical values", () => {
  assert.equal(getMaterialSize("10"), 10);
  assert.equal(getMaterialSize("OBJECT_MATERIAL_SIZE_32x32"), 10);
  assert.equal(getMaterialSize("15"), 0);
  assert.equal(getMaterialSizeName(10), "OBJECT_MATERIAL_SIZE_32x32");
  assert.equal(getMaterialSizeName(15), "Unknown Material Size (15)");
});
