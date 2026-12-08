import { getRange, setRange, signExtend } from "../../utils/bitops";
import { CPU } from "../cpu";
import { Machine } from "../machine";
import { FuncTable, HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";

/**
Store values from a source register (rs2) into memory at an address calculated from a base register (rs1) plus a sign-extended 12-bit offset (imm).
 They share the major opcode 0100011 (0x23)_Type instructions: operate on two source registers and write the result to a destination register 

Bits	  Field	      Width	  Role
31–25  	imm[11:5]	  7 bits	High bits of the 12-bit immediate
24–20 	rs2	        5 bits	data to store
19–15	  rs1	        5 bits	base address
14–12	  funct3	    3 bits	store width
11–7	  imm[4:0]	  5 bits	Low bits of the 12-bit immediate
6–0 	  opcode	    7 bits	Always 0b0100011 (0x23/35) for S-type

assembly format: op rs2, imm(rs1)
action: store 8, 16 or 32 bits of rs2 to M[rs1 + sext(imm)]

Instruction   funct3	  Operation
sb         	  0b000	    Store byte, 
sh         	  0b001	    Store halfword
sw            0b010	    Store word 
 */
export class S_Type extends Instruction implements HasImmediate {
  type: InstructionType;

  constructor(options: InstructionValues) {
    super(options);
    this.type = InstructionType.S;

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
    return signExtend(this.immU, 12);
  }

  get immU() {
    return getRange(this.bits, 11, 7) + (getRange(this.bits, 31, 25) << 13);
  }

  set imm(value: number) {
    const imm5 = getRange(value, 4, 0);
    const imm7 = getRange(value, 11, 5);

    this.bits = setRange(this.bits, imm5, 11, 7);
    this.bits = setRange(this.bits, imm7, 31, 25);
  }
}

const opcode0x23func3Table: FuncTable<S_Type> = new Map([
  [
    0x0, // sb
    (instruction: S_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, memory } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      const byte = getRange(rs2Value, 7, 0);

      memory.writeInt8(rs1Value + imm, byte);
    },
  ],

  [
    0x1, // sh
    (instruction: S_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, memory } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      const half = getRange(rs2Value, 15, 0);

      memory.writeInt16(rs1Value + imm, half);
    },
  ],

  [
    0x2, //sw
    (instruction: S_Type, machine: Machine) => {
      const { rs1, rs2, imm } = instruction;
      const { registerSet, memory } = machine;

      const rs1Value = registerSet.getRegister(rs1);
      const rs2Value = registerSet.getRegister(rs2);

      memory.writeInt32(rs1Value + imm, rs2Value);
    },
  ],
]);

export const s_TypeOpcodeTable: OpcodeFuncTable<S_Type> = new Map([[0x23, opcode0x23func3Table]]);
