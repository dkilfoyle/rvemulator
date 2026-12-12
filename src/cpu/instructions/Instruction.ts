import { getRange, setRange } from "../../utils/bitops";
import { CPU } from "../cpu";
import { Machine } from "../machine";

export enum InstructionType {
  R, // register
  I, // immediate
  S, // store
  B, // branch
  U, // upper immediate
  J, // jump
}

export const opcodeTypeTable = new Map<number, InstructionType>([
  [0x03, InstructionType.I], // load
  [0x13, InstructionType.I], // arithmetic/logic/shift
  [0x17, InstructionType.U], // auipc
  [0x23, InstructionType.S],
  [0x33, InstructionType.R],
  [0x37, InstructionType.U], // lui
  [0x63, InstructionType.B],
  [0x67, InstructionType.I], // jalr
  [0x6f, InstructionType.J],
  [0x73, InstructionType.I], // system
]);

export interface InstructionValues {
  bits?: number;
  opcode?: number;
  rd?: number;
  rs1?: number;
  rs2?: number;
  func3?: number;
  func7?: number;
  shamt?: number;
  imm?: number;
  type?: InstructionType;
}

export interface HasImmediate {
  imm: number;
  immU: number;
}

export type OpcodeTable<T extends Instruction> = Map<
  number,
  (instruction: T, machine: Machine) => void
>;
export type OpcodeFuncTable<T extends Instruction> = Map<
  number,
  Map<number, (instruction: T, machine: Machine) => void>
>;
export type FuncTable<T extends Instruction> = Map<
  number,
  (instruction: T, machine: Machine) => void
>;

export abstract class Instruction {
  bits: number;

  abstract type: InstructionType;

  constructor(options: InstructionValues) {
    if (options.bits) {
      this.bits = options.bits;
    } else if (options.opcode) {
      this.bits = 0;

      if (options.opcode) {
        this.bits = setRange(this.bits, options.opcode, 6, 0);
      }

      if (options.rd) {
        this.bits = setRange(this.bits, options.rd, 11, 7);
      }

      if (options.rs1) {
        this.bits = setRange(this.bits, options.rs1, 19, 15);
      }

      if (options.rs2) {
        this.bits = setRange(this.bits, options.rs2, 24, 20);
      }

      if (options.func3) {
        this.bits = setRange(this.bits, options.func3, 14, 12);
      }

      if (options.func7) {
        this.bits = setRange(this.bits, options.func7, 31, 25);
      }

      if (options.shamt) {
        this.bits = setRange(this.bits, options.shamt, 24, 20);
      }
    } else {
      throw new Error(
        "Instruction must be constructed with at least a binary value OR opcode value",
      );
    }
  }

  get opcode() {
    return getRange(this.bits, 6, 0);
  }

  set opcode(value: number) {
    this.bits = setRange(this.bits, value, 6, 0);
  }

  get rd() {
    return getRange(this.bits, 11, 7);
  }

  set rd(value: number) {
    this.bits = setRange(this.bits, value, 11, 7);
  }

  get rs1() {
    return getRange(this.bits, 19, 15);
  }

  set rs1(value: number) {
    this.bits = setRange(this.bits, value, 19, 15);
  }

  get rs2() {
    return getRange(this.bits, 24, 20);
  }

  set rs2(value: number) {
    this.bits = setRange(this.bits, value, 24, 20);
  }

  get func3() {
    return getRange(this.bits, 14, 12);
  }

  set func3(value: number) {
    this.bits = setRange(this.bits, value, 14, 12);
  }
}
