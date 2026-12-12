"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.b_TypeOpcodeTable = exports.B_Type = void 0;
const bitops_1 = require("../../utils/bitops");
const Instruction_1 = require("./Instruction");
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
class B_Type extends Instruction_1.Instruction {
    constructor(options) {
        super(options);
        this.type = Instruction_1.InstructionType.B;
        if (options.imm) {
            this.imm = options.imm;
        }
    }
    get func3() {
        return (0, bitops_1.getRange)(this.bits, 14, 12);
    }
    set func3(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 14, 12);
    }
    get rs1() {
        return (0, bitops_1.getRange)(this.bits, 19, 15);
    }
    set rs1(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 19, 15);
    }
    get rs2() {
        return (0, bitops_1.getRange)(this.bits, 24, 20);
    }
    set rs2(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 24, 20);
    }
    get imm() {
        return (0, bitops_1.signExtend)(this.immU, 13);
    }
    get immU() {
        const imm5 = (0, bitops_1.getRange)(this.bits, 11, 7);
        const imm7 = (0, bitops_1.getRange)(this.bits, 31, 25);
        return ((0, bitops_1.getRange)(imm5, 4, 1) << 1) + ((0, bitops_1.getBit)(imm5, 0) << 11) + ((0, bitops_1.getRange)(imm7, 5, 0) << 5) + ((0, bitops_1.getBit)(imm7, 6) << 12);
    }
    set imm(value) {
        const imm4_1 = (0, bitops_1.getRange)(value, 4, 1);
        const imm10_5 = (0, bitops_1.getRange)(value, 10, 5);
        const imm11 = (0, bitops_1.getBit)(value, 11);
        const imm12 = (0, bitops_1.getBit)(value, 12);
        const imm5 = (imm4_1 << 1) + imm11;
        const imm7 = (imm12 << 6) + imm10_5;
        this.bits = (0, bitops_1.setRange)(this.bits, imm5, 11, 7);
        this.bits = (0, bitops_1.setRange)(this.bits, imm7, 31, 25);
    }
}
exports.B_Type = B_Type;
const opcode0x63func3Table = new Map([
    [
        0x0,
        (instruction, machine) => {
            const { rs1, rs2, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (rs1Value === rs2Value) {
                cpu.pc += imm;
            }
            else {
                cpu.pc += 4;
            }
        },
    ],
    [
        0x1,
        (instruction, machine) => {
            const { rs1, rs2, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (rs1Value !== rs2Value) {
                cpu.pc += imm;
            }
            else {
                cpu.pc += 4;
            }
        },
    ],
    [
        0x4,
        (instruction, machine) => {
            const { rs1, rs2, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (rs1Value < rs2Value) {
                cpu.pc += imm;
            }
            else {
                cpu.pc += 4;
            }
        },
    ],
    [
        0x5,
        (instruction, machine) => {
            const { rs1, rs2, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (rs1Value >= rs2Value) {
                cpu.pc += imm;
            }
            else {
                cpu.pc += 4;
            }
        },
    ],
    [
        0x6,
        (instruction, machine) => {
            const { rs1, rs2, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegisterU(rs1);
            const rs2Value = registerSet.getRegisterU(rs2);
            if (rs1Value < rs2Value) {
                cpu.pc += imm;
            }
            else {
                cpu.pc += 4;
            }
        },
    ],
    [
        0x7,
        (instruction, machine) => {
            const { rs1, rs2, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegisterU(rs1);
            const rs2Value = registerSet.getRegisterU(rs2);
            if (rs1Value >= rs2Value) {
                cpu.pc += imm;
            }
            else {
                cpu.pc += 4;
            }
        },
    ],
]);
exports.b_TypeOpcodeTable = new Map([[0x63, opcode0x63func3Table]]);
