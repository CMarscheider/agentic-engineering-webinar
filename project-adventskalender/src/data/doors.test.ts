import { describe, expect, it } from "vitest";
import doorsData from "./doors.json";
import { DOOR_COUNT, type Door } from "../game/logic";

const doors = doorsData as Door[];

describe("doors data", () => {
  it("contains 24 unique days", () => {
    expect(doors).toHaveLength(DOOR_COUNT);
    expect(new Set(doors.map((d) => d.day)).size).toBe(DOOR_COUNT);
  });

  it("has 22 multiple-choice, one text and one speedclick door", () => {
    const count = (type: Door["type"]) => doors.filter((d) => d.type === type).length;
    expect(count("mc")).toBe(22);
    expect(count("text")).toBe(1);
    expect(count("speedclick")).toBe(1);
  });

  it("places the text task on door 12 and the speedclick task on door 18", () => {
    expect(doors.find((d) => d.day === 12)?.type).toBe("text");
    expect(doors.find((d) => d.day === 18)?.type).toBe("speedclick");
  });

  it("keeps every multiple-choice answer index inside its options", () => {
    for (const door of doors) {
      if (door.type === "mc") {
        expect(door.correctIndex).toBeGreaterThanOrEqual(0);
        expect(door.correctIndex).toBeLessThan(door.options.length);
      }
    }
  });
});
