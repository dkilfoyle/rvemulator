import { Assembler } from "../Assembler/assembler";
import { Machine } from "../cpu/machine";
import { PrivilegeLevel, PrivilegeException } from "../cpu/priviledged_cpu";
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

  test("Execute RV32M multiply instructions", () => {
    const machine = new Machine();

    machine.registerSet.setRegister(1, -2);
    machine.registerSet.setRegister(2, 3);
    machine.cpu.executeInstruction(
      Assembler.assembleLine("mul x3, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("mulh x4, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("mulhsu x5, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("mulhu x6, x1, x2").bits,
    );

    expect(machine.registerSet.getRegister(3)).toBe(-6);
    expect(machine.registerSet.getRegister(4)).toBe(-1);
    expect(machine.registerSet.getRegister(5)).toBe(-1);
    expect(machine.registerSet.getRegister(6)).toBe(2);
  });

  test("Execute RV32M division and remainder instructions", () => {
    const machine = new Machine();

    machine.registerSet.setRegister(1, -7);
    machine.registerSet.setRegister(2, 3);
    machine.cpu.executeInstruction(
      Assembler.assembleLine("div x3, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("rem x4, x1, x2").bits,
    );

    machine.registerSet.setRegisterU(1, 0xffffffff);
    machine.registerSet.setRegisterU(2, 2);
    machine.cpu.executeInstruction(
      Assembler.assembleLine("divu x5, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("remu x6, x1, x2").bits,
    );

    expect(machine.registerSet.getRegister(3)).toBe(-2);
    expect(machine.registerSet.getRegister(4)).toBe(-1);
    expect(machine.registerSet.getRegisterU(5)).toBe(0x7fffffff);
    expect(machine.registerSet.getRegisterU(6)).toBe(1);
  });

  test("Handle RV32M division edge cases", () => {
    const machine = new Machine();

    machine.registerSet.setRegister(1, 0);
    machine.registerSet.setRegister(2, 0);
    machine.cpu.executeInstruction(
      Assembler.assembleLine("div x3, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("rem x4, x1, x2").bits,
    );

    machine.registerSet.setRegister(1, -0x80000000);
    machine.registerSet.setRegister(2, -1);
    machine.cpu.executeInstruction(
      Assembler.assembleLine("div x5, x1, x2").bits,
    );
    machine.cpu.executeInstruction(
      Assembler.assembleLine("rem x6, x1, x2").bits,
    );

    expect(machine.registerSet.getRegister(3)).toBe(-1);
    expect(machine.registerSet.getRegister(4)).toBe(0);
    expect(machine.registerSet.getRegister(5)).toBe(-0x80000000);
    expect(machine.registerSet.getRegister(6)).toBe(0);
  });
});

describe("Testing privilege levels:", () => {
  test("Starts in machine mode and can enter user mode", () => {
    const machine = new Machine();

    expect(machine.cpu.privilegeLevel).toBe(PrivilegeLevel.Machine);
    machine.cpu.enterUserMode();
    expect(machine.cpu.privilegeLevel).toBe(PrivilegeLevel.User);
  });

  test("Prevents user mode access to machine-only memory", () => {
    const machine = new Machine();
    machine.cpu.enterUserMode();

    expect(() => machine.cpu.checkMemoryAccess(0x1000, "UART access")).toThrow(
      PrivilegeException,
    );
  });

  test("Prevents user mode access to machine-only CSRs", () => {
    const machine = new Machine();
    machine.cpu.enterUserMode();

    expect(() => machine.cpu.readCsr(0x300)).toThrow(PrivilegeException);
  });

  test("ECALL traps and MRET returns to user mode", () => {
    const machine = new Machine();

    machine.cpu.enterUserMode();
    machine.cpu.executeInstruction(Assembler.assembleLine("ecall").bits);

    expect(machine.cpu.privilegeLevel).toBe(PrivilegeLevel.Machine);
    expect(machine.cpu.mcause).toBe(8);

    machine.cpu.executeInstruction(Assembler.assembleLine("mret").bits);
    expect(machine.cpu.privilegeLevel).toBe(PrivilegeLevel.User);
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
