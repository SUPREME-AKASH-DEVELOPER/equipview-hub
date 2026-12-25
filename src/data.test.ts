import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SAMPLE, mean, read, say, share, ticks } from "./data";

describe("reading a file", () => {
  it("reads the sample file exactly", () => {
    expect(read(readFileSync("public/sample_equipment_data.csv", "utf8"))).toEqual({ machines: SAMPLE, skipped: [] });
  });
  it("accepts a table pasted from a spreadsheet, with units in the header", () => {
    const r = read("Name\tType\tFlow rate (m3/h)\tPressure (bar)\tTemp (C)\nP-9\tPump\t1,250\t5\t80");
    expect(r.machines).toEqual([{ name: "P-9", type: "Pump", flow: 1250, pressure: 5, temperature: 80 }]);
  });
  it("leaves out rows without numbers and says which", () => {
    const r = read("Equipment Name,Type,Flowrate,Pressure,Temperature\nA,Pump,1,2,3\nB,Pump,1,,3\n,Pump,1,2,3");
    expect(r.machines).toHaveLength(1);
    expect(r.skipped).toEqual(["B has no usable pressure.", "Line 4 has no name."]);
  });
  it("names the missing column", () => {
    expect(read("Name,Type,Flowrate,Pressure\nA,Pump,1,2").error).toContain("Temperature");
  });
});

describe("numbers", () => {
  it("averages, places and labels", () => {
    expect(mean(SAMPLE, "flow")).toBeCloseTo(119.8);
    expect(share(5, [5, 5])).toBe(0.5);
    expect(ticks([58, 165])).toEqual([50, 75, 100, 125, 150, 175]);
    expect(say("HeatExchanger")).toBe("Heat exchanger");
  });
});
