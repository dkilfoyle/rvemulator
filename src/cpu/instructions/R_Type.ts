import { getRange, setRange } from "../../utils/bitops";
import { CPU } from "../cpu";
import { Machine } from "../machine";
import { FuncTable, Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";

/**
R_Type instructions: operate on two source registers and write the result to a destination register 

Bits	  Field	  Width	  Role
31–25  	funct7	7 bits	Distinguishes operation variants (e.g., add vs. sub)
24–20 	rs2	    5 bits	Second source register (x0–x31)
19–15	  rs1	    5 bits	First source register (x0–x31)
14–12	  funct3	3 bits	Selects the operation group/type
11–7	  rd	    5 bits	Destination register (x0–x31)
6–0 	  opcode	7 bits	Always 0b0110011 (0x33/51) for base integer R-type

assembly format: op rd, rs1, rs2

Instruction   funct7	    funct3	  Operation
add         	0b0000000	  0b000	    rd = rs1 + rs2
sub         	0b0100000	  0b000	    rd = rs1 - rs2
sll           0b0000000	  0b001	    Shift left logical (rs1 << rs2[4:0])
slt           0b0000000	  0b010	    Set less than (signed: 1 if rs1 < rs2, else 0)
sltu          0b0000000	  0b011	    Set less than unsigned (1 if rs1 < rs2, else 0)
xor           0b0000000	  0b100	    rd = rs1 ^ rs2
srl           0b0000000	  0b101	    Shift right logical (zeros shifted in)
sra           0b0100000	  0b101	    Shift right arithmetic (sign bit preserved)
or            0b0000000	  0b110	    rd = rs1 | rs2
and           0b0000000	  0b111	    rd = rs1 & rs2
 */

export class R_Type extends Instruction {
  type: InstructionType;

  constructor(options: InstructionValues) {
    super(options);
    this.type = InstructionType.R;
  }

  get rd() {
    return getRange(this.bits, 11, 7);
  }

  set rd(value: number) {
    this.bits = setRange(this.bits, value, 11, 7);
  }

  get func3() {
    return getRange(this.bits, 14, 12);
  }

  set func3(value: number) {
    this.bits = setRange(this.bits, value, 14, 12);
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

  get func7() {
    return getRange(this.bits, 31, 25);
  }

  set func7(value: number) {
    this.bits = setRange(this.bits, value, 31, 25);
  }
}

const opcode0x33func3Table: FuncTable<R_Type> = new Map([
  [
    0x0, // add/sub
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2, func7 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      if (func7 === 0x00) {
        const sum = rs1Value + rs2Value;
        registerSet.setRegister(rd, sum);
      } else if (func7 === 0x20) {
        const difference = registerSet.getRegister(rs1) - registerSet.getRegister(rs2);
        registerSet.setRegister(rd, difference);
      }
    },
  ],

  [
    0x1, // sll
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegisterU(rs2);

      const result = rs1Value << rs2Value;
      registerSet.setRegister(rd, result);
    },
  ],

  [
    0x2, // slt
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      const result = rs1Value < rs2Value ? 1 : 0;
      registerSet.setRegister(rd, result);
    },
  ],

  [
    0x3, // sltu
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegisterU(rs1);
      const rs2Value = registerSet.getRegisterU(rs2);

      const result = rs1Value < rs2Value ? 1 : 0;
      registerSet.setRegister(rd, result);
    },
  ],

  [
    0x4, // xor
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      const result = rs1Value ^ rs2Value;
      registerSet.setRegister(rd, result);
    },
  ],

  [
    0x5, // srl/sra
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2, func7 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      if (func7 === 0x00) {
        const result = rs1Value >>> rs2Value;
        registerSet.setRegister(rd, result);
      } else if (func7 === 0x20) {
        const result = rs1Value >> rs2Value;
        registerSet.setRegister(rd, result);
      }
    },
  ],

  [
    0x6, // or
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      const result = rs1Value | rs2Value;
      registerSet.setRegister(rd, result);
    },
  ],

  [
    0x7, // and
    (instruction: R_Type, machine: Machine) => {
      const { rd, rs1, rs2 } = instruction;
      const { registerSet } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      const result = rs1Value & rs2Value;
      registerSet.setRegister(rd, result);
    },
  ],
]);

export const r_TypeOpcodeTable: OpcodeFuncTable<R_Type> = new Map([[0x33, opcode0x33func3Table]]);
