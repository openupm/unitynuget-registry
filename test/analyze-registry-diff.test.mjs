import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { analyzeRegistryDiff } from "../scripts/analyze-registry-diff.mjs";

describe("analyzeRegistryDiff", () => {
  it("classifies pure multi-package additions as additionOnly", () => {
    const base = {
      Acornima: { listed: true, version: "0.9.0" },
    };
    const head = {
      Acornima: { listed: true, version: "0.9.0" },
      NewDep: { listed: false, version: "1.0.0" },
      NewPkg: { listed: true, version: "2.0.0" },
    };

    const result = analyzeRegistryDiff(base, head);
    assert.deepEqual(result, {
      added: ["NewDep", "NewPkg"],
      modified: [],
      removed: [],
      validatePackages: ["NewDep", "NewPkg"],
      additionOnly: true,
    });
  });

  it("marks modified existing entries as not additionOnly", () => {
    const base = {
      Acornima: { listed: true, version: "0.9.0" },
    };
    const head = {
      Acornima: { listed: true, version: "1.0.0" },
      NewPkg: { listed: true, version: "2.0.0" },
    };

    const result = analyzeRegistryDiff(base, head);
    assert.equal(result.additionOnly, false);
    assert.deepEqual(result.added, ["NewPkg"]);
    assert.deepEqual(result.modified, ["Acornima"]);
    assert.deepEqual(result.validatePackages, ["NewPkg", "Acornima"]);
  });

  it("marks removed entries as not additionOnly", () => {
    const base = {
      Acornima: { listed: true, version: "0.9.0" },
      OldPkg: { listed: true, version: "1.0.0" },
    };
    const head = {
      Acornima: { listed: true, version: "0.9.0" },
      NewPkg: { listed: true, version: "2.0.0" },
    };

    const result = analyzeRegistryDiff(base, head);
    assert.equal(result.additionOnly, false);
    assert.deepEqual(result.removed, ["OldPkg"]);
    assert.deepEqual(result.validatePackages, ["NewPkg"]);
  });

  it("ignores property ordering differences inside an unchanged entry", () => {
    const base = {
      Acornima: { listed: true, version: "0.9.0" },
    };
    const head = {
      Acornima: { version: "0.9.0", listed: true },
    };

    const result = analyzeRegistryDiff(base, head);
    assert.equal(result.additionOnly, false);
    assert.deepEqual(result.added, []);
    assert.deepEqual(result.modified, []);
    assert.deepEqual(result.removed, []);
  });
});
