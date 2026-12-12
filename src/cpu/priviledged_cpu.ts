import { Machine } from "./machine";
import { CPU } from "./cpu";

export enum PrivilegeLevel {
  User = 0,
  Machine = 3,
}

export class PrivilegeException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PrivilegeException";
  }
}

export class IllegalInstructionException extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IllegalInstructionException";
  }
}

export class EnvironmentCallException extends Error {
  constructor(public privilegeLevel: PrivilegeLevel) {
    super(`Environment call from ${PrivilegeLevel[privilegeLevel]} mode`);
    this.name = "EnvironmentCallException";
  }
}

export class PrivilegedCPU extends CPU {
  privilegeLevel: PrivilegeLevel;
  mepc: number;
  mtvec: number;
  mcause: number;
  mtval: number;
  private csr: Map<number, number>;

  constructor(machine: Machine, pc: number) {
    super(machine, pc);
    this.privilegeLevel = PrivilegeLevel.Machine;
    this.mepc = 0;
    this.mtvec = 0x80000000;
    this.mcause = 0;
    this.mtval = 0;
    this.csr = new Map([
      [0x300, 0x1800],
      [0x301, 0],
      [0x304, 0],
      [0x305, this.mtvec],
      [0x340, 0],
      [0x341, 0],
      [0x342, 0],
      [0x343, 0],
      [0x344, 0],
    ]);
  }

  get mode(): PrivilegeLevel {
    return this.privilegeLevel;
  }

  set mode(value: PrivilegeLevel) {
    this.setPrivilegeLevel(value);
  }

  get privilegeMode(): PrivilegeLevel {
    return this.privilegeLevel;
  }

  set privilegeMode(value: PrivilegeLevel) {
    this.setPrivilegeLevel(value);
  }

  setPrivilegeLevel(level: PrivilegeLevel): void {
    if (level !== PrivilegeLevel.User && level !== PrivilegeLevel.Machine) {
      throw new PrivilegeException(`Invalid privilege level: ${level}`);
    }
    this.privilegeLevel = level;
    const mstatus = this.csr?.get(0x300) ?? 0x1800;
    if (level === PrivilegeLevel.User) {
      this.csr?.set(0x300, mstatus & ~(0x3 << 11));
    } else {
      this.csr?.set(0x300, mstatus | (0x3 << 11));
    }
  }

  enterUserMode(): void {
    this.setPrivilegeLevel(PrivilegeLevel.User);
  }

  enterMachineMode(): void {
    this.setPrivilegeLevel(PrivilegeLevel.Machine);
  }

  isMachineMode(): boolean {
    return this.privilegeLevel === PrivilegeLevel.Machine;
  }

  isUserMode(): boolean {
    return this.privilegeLevel === PrivilegeLevel.User;
  }

  requireMachineMode(operation: string): void {
    if (!this.isMachineMode()) {
      throw new PrivilegeException(
        `${operation} is not permitted in user mode`,
      );
    }
  }

  checkMemoryAccess(
    address: number,
    operation: string = "Memory access",
  ): void {
    if (this.isMachineMode()) {
      return;
    }

    const device = this.machine.memory.getMappedDevice(address);
    if (device.machineOnly) {
      throw new PrivilegeException(
        `${operation} at 0x${address.toString(16)} is not permitted in user mode`,
      );
    }
  }

  readCsr(address: number): number {
    if (this.isUserMode() && address < 0xc00 && address >= 0x300) {
      throw new PrivilegeException(
        `CSR 0x${address.toString(16)} is machine-only`,
      );
    }
    return this.csr.get(address) ?? 0;
  }

  writeCsr(address: number, value: number): void {
    if (this.isUserMode() && address < 0xc00 && address >= 0x300) {
      throw new PrivilegeException(
        `CSR 0x${address.toString(16)} is machine-only`,
      );
    }

    if (address === 0x341) {
      this.mepc = value;
    }
    if (address === 0x342) {
      this.mcause = value;
    }
    if (address === 0x343) {
      this.mtval = value;
    }
    if (address === 0x305) {
      this.mtvec = value;
    }
    this.csr.set(address, value);
  }

  trap(cause: number, mtval: number = 0): void {
    const previousPrivilege = this.privilegeLevel;
    this.mepc = this.pc;
    this.mcause = cause;
    this.mtval = mtval;
    this.csr.set(0x341, this.mepc);
    this.csr.set(0x342, this.mcause);
    this.csr.set(0x343, this.mtval);
    this.enterMachineMode();
    const mstatus = this.readCsr(0x300);
    this.writeCsr(0x300, (mstatus & ~(0x3 << 11)) | (previousPrivilege << 11));
    this.pc = this.mtvec;
  }

  environmentCall(): void {
    const cause = this.isUserMode() ? 8 : 11;
    this.trap(cause);
  }

  returnFromMachine(): void {
    this.requireMachineMode("MRET");
    const mstatus = this.readCsr(0x300);
    const previousPrivilege = (mstatus >>> 11) & 0x3;
    this.pc = this.mepc;
    this.writeCsr(0x300, (mstatus & ~(0x3 << 11)) | (1 << 7));
    this.setPrivilegeLevel(
      previousPrivilege === 0 ? PrivilegeLevel.User : PrivilegeLevel.Machine,
    );
  }

  executionStep() {
    this.checkMemoryAccess(this.pc, "Instruction fetch");
    const instructionBits = this.machine.memory.readUint32(this.pc);
    this.executeInstruction(instructionBits);
  }
}
