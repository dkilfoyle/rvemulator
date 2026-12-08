import { getBit, getRange, setRange, signExtend } from "../../utils/bitops";
import { CPU } from "../cpu";
import { Machine } from "../machine";
import { FuncTable, HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeFuncTable, OpcodeTable } from "./Instruction";

/**
Upper immediate: load or add a large 20-bit immediate into upper bits of a register

Bits	  Field	          Width	  Role
31–12  	imm[31:12]	    20 bits	High bits of the 20-bit immediate
11–7	  rd	            5 bits	destination register
6–0 	  opcode	        7 bits	Opcode for U-type (0x37 for LUI, 0x17 for AUIPC)

assembly format: op rd, imm
action: load or add a large 20-bit immediate into upper bits of a register

Instruction    funct3	    Operation
lui         	 -	        Load upper immediate
auipc          -	        Add upper immediate to PC

 */
export class U_Type extends Instruction implements HasImmediate {
  type: InstructionType;

  constructor(options: InstructionValues) {
    super(options);
    this.type = InstructionType.U;

    if (options.imm) {
      this.imm = options.imm;
    }
  }

  get rd() {
    return getRange(this.bits, 11, 7);
  }

  set rd(value: number) {
    this.bits = setRange(this.bits, value, 11, 7);
  }

  get imm() {
    return signExtend(this.immU, 20);
  }

  get immU() {
    return getRange(this.bits, 31, 12) << 12;
  }

  set imm(value: number) {
    this.bits = setRange(this.bits, value >> 12, 31, 12);
  }
}

export const u_TypeOpcodeTable: OpcodeTable<U_Type> = new Map([
  [
    0x37, // LUI
    (instruction: U_Type, machine: Machine) => {
      const { rd, imm } = instruction;
      const { registerSet } = machine;

      registerSet.setRegister(rd, imm);
    },
  ],

  [
    0x17, // AUIPC
    (instruction: U_Type, machine: Machine) => {
      const { rd, imm } = instruction;
      const { registerSet, cpu } = machine;

      registerSet.setRegister(rd, imm + cpu.pc);
    },
  ],
]);
