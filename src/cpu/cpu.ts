import { InstructionType, opcodeTypeTable } from "./instructions/Instruction";
import { B_Type, b_TypeOpcodeTable } from "./instructions/B_Type";
import { I_Type, i_TypeOpcodeTable } from "./instructions/I_Type";
import { J_Type, j_TypeOpcodeTable } from "./instructions/J_Type";
import { R_Type, r_TypeOpcodeTable } from "./instructions/R_Type";
import { S_Type, s_TypeOpcodeTable } from "./instructions/S_Type";
import { U_Type, u_TypeOpcodeTable } from "./instructions/U_Type";
import { getRange } from "../utils/bitops";
import { Machine } from "./machine";

export class CPU {
  machine: Machine;
  pc: number;

  constructor(machine: Machine, pc: number) {
    this.pc = pc;
    this.machine = machine;
  }

  executionStep() {
    const instructionBits = this.machine.memory.readUint32(this.pc);
    this.executeInstruction(instructionBits);
  }

  executeInstruction(instructionBits: number) {
    const instructionType = opcodeTypeTable.get(
      getRange(instructionBits, 6, 0),
    );

    switch (instructionType as InstructionType) {
      case InstructionType.R:
        this.executeR_Type(new R_Type({ bits: instructionBits }));
        break;
      case InstructionType.I:
        this.executeI_Type(new I_Type({ bits: instructionBits }));
        break;
      case InstructionType.S:
        this.executeS_Type(new S_Type({ bits: instructionBits }));
        break;
      case InstructionType.B:
        this.executeB_Type(new B_Type({ bits: instructionBits }));
        break;
      case InstructionType.U:
        this.executeU_Type(new U_Type({ bits: instructionBits }));
        break;
      case InstructionType.J:
        this.executeJ_Type(new J_Type({ bits: instructionBits }));
        break;
    }
  }

  private executeR_Type(instruction: R_Type) {
    const { opcode, func3 } = instruction;

    // Get func3 lookup table for R_Type instructions
    const funcTable = r_TypeOpcodeTable.get(opcode);

    const operation = funcTable?.get(func3);

    if (operation !== undefined) {
      operation(instruction, this.machine);
    } else {
      console.log("WARNING: Invalid Instruction");
    }

    this.pc += 4;
  }

  private executeI_Type(instruction: I_Type) {
    const { opcode, func3 } = instruction;

    // Get func3 lookup table for I_Type instructions
    const funcTable = i_TypeOpcodeTable.get(opcode);

    const operation = funcTable?.get(func3);

    if (operation !== undefined) {
      operation(instruction, this.machine);
    } else {
      console.log("WARNING: Invalid Instruction");
    }
  }

  private executeS_Type(instruction: S_Type) {
    const { opcode, func3 } = instruction;

    // Get func3 lookup table for S_Type instructions
    const funcTable = s_TypeOpcodeTable.get(opcode);

    const operation = funcTable?.get(func3);

    if (operation !== undefined) {
      operation(instruction, this.machine);
    } else {
      console.log("WARNING: Invalid Instruction");
    }

    this.pc += 4;
  }

  private executeB_Type(instruction: B_Type) {
    const { opcode, func3 } = instruction;

    // Get func3 lookup table for B_Type instructions
    const funcTable = b_TypeOpcodeTable.get(opcode);

    const operation = funcTable?.get(func3);

    if (operation !== undefined) {
      operation(instruction, this.machine);
    } else {
      console.log("WARNING: Invalid Instruction");
    }
  }

  private executeU_Type(instruction: U_Type) {
    const { opcode } = instruction;

    // Get func3 lookup table for U_Type instructions
    const operation = u_TypeOpcodeTable.get(opcode);

    if (operation !== undefined) {
      operation(instruction, this.machine);
    } else {
      console.log("WARNING: Invalid Instruction");
    }

    this.pc += 4;
  }

  private executeJ_Type(instruction: J_Type) {
    const { opcode } = instruction;

    // Get func3 lookup table for J_Type instructions
    const operation = j_TypeOpcodeTable.get(opcode);

    if (operation !== undefined) {
      operation(instruction, this.machine);
    } else {
      console.log("WARNING: Invalid Instruction");
    }
  }
}
