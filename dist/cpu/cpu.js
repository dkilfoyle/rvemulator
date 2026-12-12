"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CPU = void 0;
const Instruction_1 = require("./instructions/Instruction");
const B_Type_1 = require("./instructions/B_Type");
const I_Type_1 = require("./instructions/I_Type");
const J_Type_1 = require("./instructions/J_Type");
const R_Type_1 = require("./instructions/R_Type");
const S_Type_1 = require("./instructions/S_Type");
const U_Type_1 = require("./instructions/U_Type");
const bitops_1 = require("../utils/bitops");
class CPU {
    constructor(machine, pc) {
        this.pc = pc;
        this.machine = machine;
    }
    executionStep() {
        const instructionBits = this.machine.memory.readUint32(this.pc);
        this.executeInstruction(instructionBits);
    }
    executeInstruction(instructionBits) {
        const instructionType = Instruction_1.opcodeTypeTable.get((0, bitops_1.getRange)(instructionBits, 6, 0));
        switch (instructionType) {
            case Instruction_1.InstructionType.R:
                this.executeR_Type(new R_Type_1.R_Type({ bits: instructionBits }));
                break;
            case Instruction_1.InstructionType.I:
                this.executeI_Type(new I_Type_1.I_Type({ bits: instructionBits }));
                break;
            case Instruction_1.InstructionType.S:
                this.executeS_Type(new S_Type_1.S_Type({ bits: instructionBits }));
                break;
            case Instruction_1.InstructionType.B:
                this.executeB_Type(new B_Type_1.B_Type({ bits: instructionBits }));
                break;
            case Instruction_1.InstructionType.U:
                this.executeU_Type(new U_Type_1.U_Type({ bits: instructionBits }));
                break;
            case Instruction_1.InstructionType.J:
                this.executeJ_Type(new J_Type_1.J_Type({ bits: instructionBits }));
                break;
        }
    }
    executeR_Type(instruction) {
        const { opcode, func3 } = instruction;
        // Get func3 lookup table for R_Type instructions
        const funcTable = R_Type_1.r_TypeOpcodeTable.get(opcode);
        const operation = funcTable === null || funcTable === void 0 ? void 0 : funcTable.get(func3);
        if (operation !== undefined) {
            operation(instruction, this.machine);
        }
        else {
            console.log("WARNING: Invalid Instruction");
        }
        this.pc += 4;
    }
    executeI_Type(instruction) {
        const { opcode, func3 } = instruction;
        // Get func3 lookup table for I_Type instructions
        const funcTable = I_Type_1.i_TypeOpcodeTable.get(opcode);
        const operation = funcTable === null || funcTable === void 0 ? void 0 : funcTable.get(func3);
        if (operation !== undefined) {
            operation(instruction, this.machine);
        }
        else {
            console.log("WARNING: Invalid Instruction");
        }
    }
    executeS_Type(instruction) {
        const { opcode, func3 } = instruction;
        // Get func3 lookup table for S_Type instructions
        const funcTable = S_Type_1.s_TypeOpcodeTable.get(opcode);
        const operation = funcTable === null || funcTable === void 0 ? void 0 : funcTable.get(func3);
        if (operation !== undefined) {
            operation(instruction, this.machine);
        }
        else {
            console.log("WARNING: Invalid Instruction");
        }
        this.pc += 4;
    }
    executeB_Type(instruction) {
        const { opcode, func3 } = instruction;
        // Get func3 lookup table for B_Type instructions
        const funcTable = B_Type_1.b_TypeOpcodeTable.get(opcode);
        const operation = funcTable === null || funcTable === void 0 ? void 0 : funcTable.get(func3);
        if (operation !== undefined) {
            operation(instruction, this.machine);
        }
        else {
            console.log("WARNING: Invalid Instruction");
        }
    }
    executeU_Type(instruction) {
        const { opcode } = instruction;
        // Get func3 lookup table for U_Type instructions
        const operation = U_Type_1.u_TypeOpcodeTable.get(opcode);
        if (operation !== undefined) {
            operation(instruction, this.machine);
        }
        else {
            console.log("WARNING: Invalid Instruction");
        }
        this.pc += 4;
    }
    executeJ_Type(instruction) {
        const { opcode } = instruction;
        // Get func3 lookup table for J_Type instructions
        const operation = J_Type_1.j_TypeOpcodeTable.get(opcode);
        if (operation !== undefined) {
            operation(instruction, this.machine);
        }
        else {
            console.log("WARNING: Invalid Instruction");
        }
    }
}
exports.CPU = CPU;
