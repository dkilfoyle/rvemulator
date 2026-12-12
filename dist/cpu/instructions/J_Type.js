"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.j_TypeOpcodeTable = exports.J_Type = void 0;
const bitops_1 = require("../../utils/bitops");
const Instruction_1 = require("./Instruction");
/**
J-type: exclusively used by jump and link JAL

Bits	  Field	          Width	  Role
31 	    imm[20]	        1 bit	  Bit 20 of the 20-bit immediate
30–21  	imm[10:1]	      10 bits	High bits of the 20-bit immediate
20  	  imm[11]	        1 bit	  Bit 11 of the 20-bit immediate
19-12	  imm[19:12]	    8 bits	Middle bits of the 20-bit immediate
11–7	  rd	            5 bits	return address stored here
6–0 	  opcode	        7 bits	0b1101111 (0x6F for JAL)

assembly format: jal rd, offset
action: jump to the target address and link return address in rd

Instruction    funct3	    Operation
jal         	 -	        Jump and link

 */
class J_Type extends Instruction_1.Instruction {
    constructor(options) {
        super(options);
        this.type = Instruction_1.InstructionType.J;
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
        return (0, bitops_1.signExtend)(this.immU, 21);
    }
    get immU() {
        const imm = (0, bitops_1.getRange)(this.bits, 31, 12);
        return ((0, bitops_1.getRange)(imm, 18, 9) << 1) + ((0, bitops_1.getBit)(imm, 8) << 11) + ((0, bitops_1.getRange)(imm, 7, 0) << 12) + ((0, bitops_1.getBit)(imm, 19) << 20);
    }
    set imm(value) {
        const imm10_1 = (0, bitops_1.getRange)(value, 10, 1);
        const imm19_12 = (0, bitops_1.getRange)(value, 19, 12);
        const imm11 = (0, bitops_1.getBit)(value, 11);
        const imm20 = (0, bitops_1.getBit)(value, 20);
        const imm = imm19_12 + (imm11 << 8) + (imm10_1 << 9) + (imm20 << 19);
        this.bits = (0, bitops_1.setRange)(this.bits, imm, 31, 12);
    }
}
exports.J_Type = J_Type;
exports.j_TypeOpcodeTable = new Map([
    [
        0x6f,
        (instruction, machine) => {
            const { rd, imm } = instruction;
            const { registerSet, cpu } = machine;
            registerSet.setRegister(rd, cpu.pc + 4);
            cpu.pc += imm;
        },
    ],
]);
