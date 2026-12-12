"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.u_TypeOpcodeTable = exports.U_Type = void 0;
const bitops_1 = require("../../utils/bitops");
const Instruction_1 = require("./Instruction");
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
class U_Type extends Instruction_1.Instruction {
    constructor(options) {
        super(options);
        this.type = Instruction_1.InstructionType.U;
        if (options.imm) {
            this.imm = options.imm;
        }
    }
    get rd() {
        return (0, bitops_1.getRange)(this.bits, 11, 7);
    }
    set rd(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 11, 7);
    }
    get imm() {
        return (0, bitops_1.signExtend)(this.immU, 20);
    }
    get immU() {
        return (0, bitops_1.getRange)(this.bits, 31, 12) << 12;
    }
    set imm(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value >> 12, 31, 12);
    }
}
exports.U_Type = U_Type;
exports.u_TypeOpcodeTable = new Map([
    [
        0x37,
        (instruction, machine) => {
            const { rd, imm } = instruction;
            const { registerSet } = machine;
            registerSet.setRegister(rd, imm);
        },
    ],
    [
        0x17,
        (instruction, machine) => {
            const { rd, imm } = instruction;
            const { registerSet, cpu } = machine;
            registerSet.setRegister(rd, imm + cpu.pc);
        },
    ],
]);
