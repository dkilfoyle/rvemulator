import { getBit, getRange, setRange, signExtend } from "../../utils/bitops";
import { CPU } from "../cpu";
import { Machine } from "../machine";
import { FuncTable, HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";

/**
Branch instructions

Bits	  Field	          Width	  Role
31–25  	imm[12|10:5]	  7 bits	High bits of the 12-bit immediate
24–20 	rs2	            5 bits	data to store
19–15	  rs1	            5 bits	base address
14–12	  funct3	        3 bits	store width
11–7	  imm[11|4:1]     5 bits	Low bits of the 12-bit immediate
6–0 	  opcode	        7 bits	Always 0b1100011  (0x63/99) for B-type

assembly format: op
action: branch to address imm if true

Instruction    funct3	    Operation
beq         	 0b000	    Branch if rs1==rs2
bne         	 0b001	    Branch if rs1!=rs2
blt            0b100	    Branch if rs1<rs2
bge            0b101	    Branch if rs1>=rs2
bltu           0b110	    Branch if rs1<rs2 (unsigned)
bgeu           0b111	    Branch if rs1>=rs2 (unsigned)

 */

export class B_Type extends Instruction implements HasImmediate {
  type: InstructionType;

  constructor(options: InstructionValues) {
    super(options);
    this.type = InstructionType.B;

    if (options.imm) {
      this.imm = options.imm;
    }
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

  get imm() {
    return signExtend(this.immU, 13);
  }

  get immU() {
    const imm5 = getRange(this.bits, 11, 7);
    const imm7 = getRange(this.bits, 31, 25);

    return (getRange(imm5, 4, 1) << 1) + (getBit(imm5, 0) << 11) + (getRange(imm7, 5, 0) << 5) + (getBit(imm7, 6) << 12);
  }

  set imm(value: number) {
    const imm4_1 = getRange(value, 4, 1);
    const imm10_5 = getRange(value, 10, 5);
    const imm11 = getBit(value, 11);
    const imm12 = getBit(value, 12);

    const imm5 = (imm4_1 << 1) + imm11;
    const imm7 = (imm12 << 6) + imm10_5;

    this.bits = setRange(this.bits, imm5, 11, 7);
    this.bits = setRange(this.bits, imm7, 31, 25);
  }
}

const opcode0x63func3Table: FuncTable<B_Type> = new Map([
  [
    0x0, // beq
    (instruction: B_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, cpu } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      if (rs1Value === rs2Value) {
        cpu.pc += imm;
      } else {
        cpu.pc += 4;
      }
    },
  ],

  [
    0x1, // bne
    (instruction: B_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, cpu } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      if (rs1Value !== rs2Value) {
        cpu.pc += imm;
      } else {
        cpu.pc += 4;
      }
    },
  ],

  [
    0x4, // blt
    (instruction: B_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, cpu } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      if (rs1Value < rs2Value) {
        cpu.pc += imm;
      } else {
        cpu.pc += 4;
      }
    },
  ],

  [
    0x5, // bge
    (instruction: B_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, cpu } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      if (rs1Value >= rs2Value) {
        cpu.pc += imm;
      } else {
        cpu.pc += 4;
      }
    },
  ],

  [
    0x6, // bltu
    (instruction: B_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, cpu } = machine;

      const rs1Value = registerSet.getRegisterU(rs1);
      const rs2Value = registerSet.getRegisterU(rs2);

      if (rs1Value < rs2Value) {
        cpu.pc += imm;
      } else {
        cpu.pc += 4;
      }
    },
  ],

  [
    0x7, // bgeu
    (instruction: B_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, cpu } = machine;

      const rs1Value = registerSet.getRegisterU(rs1);
      const rs2Value = registerSet.getRegisterU(rs2);

      if (rs1Value >= rs2Value) {
        cpu.pc += imm;
      } else {
        cpu.pc += 4;
      }
    },
  ],
]);

export const b_TypeOpcodeTable: OpcodeFuncTable<B_Type> = new Map([[0x63, opcode0x63func3Table]]);
