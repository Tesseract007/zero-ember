import assert from "node:assert/strict";
import test from "node:test";
import {
  JourneyModel,
  approvalGate,
  journeyDuration,
  journeyPermission,
} from "../src/components/recovery-lab/m2.ts";

const create = (reduced = false) => new JourneyModel(reduced, () => {});

test("time, seeking, and playback cannot authorize continuation", () => {
  const model = create();
  model.approve();
  assert.equal(model.approved, false);
  model.reset(true);
  model.advance(1000);
  assert.equal(model.time, approvalGate);
  assert.equal(model.state.waiting, true);
  for (let i = 0; i < 10; i++) {
    model.play();
    model.advance(1000);
    model.next();
    model.seek(journeyDuration);
  }
  assert.equal(model.time, approvalGate);
  assert.equal(model.approved, false);
  assert.equal(journeyPermission(model.time, model.approved), 0);
});

test("explicit approval permits a terminal ending; replay and backward inspection revoke it", () => {
  const model = create();
  model.seek(approvalGate);
  model.approve();
  model.advance(1000);
  assert.equal(model.time, journeyDuration);
  assert.equal(model.state.completed, true);
  assert.equal(model.playing, false);
  model.advance(1000);
  assert.equal(model.time, journeyDuration);
  model.seek(6.8);
  assert.equal(model.approved, false);
  model.seek(journeyDuration);
  assert.equal(model.state.waiting, true);
  model.approve();
  model.reset(true);
  assert.equal(model.approved, false);
  assert.equal(model.time, 0);
  model.advance(1000);
  assert.equal(model.state.waiting, true);
});

test("reduced motion preserves every decision and never advances on a clock", () => {
  const model = create(true);
  model.reset(true);
  model.advance(1000);
  assert.equal(model.time, 0);
  for (let i = 0; i < 20; i++) model.next();
  assert.equal(model.time, approvalGate);
  assert.equal(model.approved, false);
  model.approve();
  assert.equal(model.playing, false);
  assert.equal(journeyPermission(model.time, model.approved), 1);
  for (let i = 0; i < 20; i++) model.next();
  assert.equal(model.time, journeyDuration);
  model.reset();
  assert.equal(model.approved, false);
});

test("pause and preference changes retain a stable narrative pose", () => {
  const model = create();
  model.reset(true);
  model.advance(6);
  model.pause();
  model.advance(20);
  assert.equal(model.time, 6);
  model.play();
  model.preference(true);
  model.advance(20);
  assert.equal(model.time, 6);
  for (const value of [NaN, Infinity, -Infinity]) model.seek(value);
  assert.equal(model.time, 6);
});
