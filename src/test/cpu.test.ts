import { Assembler } from "../Assembler/assembler";
import { Machine } from "../cpu/machine";
import { RegisterSet } from "../cpu/registers";

describe("Testing RegisterSet class:", () => {
  test("Set x1 to 5", () => {
    const registerSet = new RegisterSet(32);

    registerSet.setRegister(1, 5);

    expect(registerSet.getRegister(1)).toBe(5);
  });
});

describe("Testing R-Type instruction execution:", () => {
  test("Add 3 + 5, place the result in x3", () => {
    const machine = new Machine();

    machine.registerSet.setRegister(1, 3);
    machine.registerSet.setRegister(2, 5);

    expect(machine.registerSet.getRegister(1)).toBe(3);
    expect(machine.registerSet.getRegister(2)).toBe(5);

    const addInstruction = Assembler.assembleLine("add x3, x1, x2");

    machine.cpu.executeInstruction(addInstruction.bits);

    expect(machine.registerSet.getRegister(3)).toBe(8);
  });
});

describe("Testing basic toy programs:", () => {
  test("Simple add, branch, and srl instructions", () => {
    const program = [
      "add tp, ra, sp",
      "beq tp, zero, 0xC",
      "blt tp, ra, 12",
      "add gp, gp, sp",
      "add gp, gp, sp",
      "srl gp, gp, ra",
      "add zero, zero, x1",
      "add zero, zero, x1",
    ];

    const bin = Assembler.assemble(program);

    const machine = new Machine();
    machine.loadBin(bin);

    machine.registerSet.setRegister(1, 5);
    machine.registerSet.setRegister(2, -8);
    machine.registerSet.setRegister(3, 64);

    for (let i = 0; i < 6; i++) {
      machine.cpu.executionStep();
    }

    expect(machine.registerSet.getRegister(3)).toBe(2);
    expect(machine.registerSet.getRegister(0)).toBe(0);
  });
});
