"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.i_TypeOpcodeTable = exports.I_Type = void 0;
const bitops_1 = require("../../utils/bitops");
const Instruction_1 = require("./Instruction");
/**
 Operate on a source register or memory and a 12bit sign extended immediate into a destination register

Bits	  Field	  Width	  Role
31–20  	imm   	12 bits	signed constant or byte offset (range -2048 to 2047)
19–15	  rs1	    5 bits	source register (x0–x31)
14–12	  funct3	3 bits	Selects the operation group
11–7	  rd	    5 bits	Destination register (x0–x31)
6–0 	  opcode	7 bits	0b0010011 (0x13/19) for arithmetic/logic/shift I-type
                        0b0000011 (0x03/03) for load I-type
                        0b1100111 (0x67) for jalr I-type
                        0b1110011 (0x73) for system I-type

assembly format: op rd, rs1, imm

instruction     funct3     Operation
addi            0b000      rd = rs1 + imm
slti            0b010      rd = (rs1 < imm) ? 1 : 0
sltiu           0b011      rd = (rs1 < imm) ? 1 : 0 (unsigned)
xori            0b100      rd = rs1 ^ imm
ori             0b110      rd = rs1 | imm
andi            0b111      rd = rs1 & imm
slli            0b001      rd = rs1 << shamt
srli            0b101      rd = rs1 >> shamt (logical)
srai            0b101      rd = rs1 >> shamt (arithmetic)

instruction     funct3     Operation
lb              0b000      rd = sign_extend(M[x[rs1] + imm][7:0])
lh              0b001      rd = sign_extend(M[x[rs1] + imm][15:0])
lw              0b010      rd = M[x[rs1] + imm][31:0]
lbu             0b100      rd = zero_extend(M[x[rs1] + imm][7:0])
lhu             0b101      rd = zero_extend(M[x[rs1] + imm][15:0])

instruction     funct3     Operation
jalr            0b000      rd = pc + 4; pc = (rs1 + imm) & ~1
ebreak          0b000      Trigger a breakpoint exception
ecall           0b000      Environment call from M-mode

 */
class I_Type extends Instruction_1.Instruction {
    constructor(options) {
        super(options);
        this.type = Instruction_1.InstructionType.I;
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
    get func7() {
        return (0, bitops_1.getRange)(this.bits, 31, 25);
    }
    set func7(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 31, 25);
    }
    get shamt() {
        return (0, bitops_1.getRange)(this.bits, 24, 20);
    }
    set shamt(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 24, 20);
    }
    get imm() {
        return (0, bitops_1.signExtend)(this.immU, 12);
    }
    get immU() {
        return (0, bitops_1.getRange)(this.bits, 31, 20);
    }
    get func12() {
        return (0, bitops_1.getRange)(this.bits, 31, 20);
    }
    set imm(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 31, 20);
    }
}
exports.I_Type = I_Type;
// Load I Types - opcode 0x03
const opcode0x03func3Table = new Map([
    [
        0x0,
        (instruction, machine) => {
            const { registerSet, memory, cpu } = machine;
            const { rd, rs1, imm } = instruction;
            const rs1Value = registerSet.getRegister(rs1);
            cpu.checkMemoryAccess(rs1Value + imm, "Load");
            const byte = memory.readInt8(rs1Value + imm);
            registerSet.setRegister(rd, byte);
            cpu.pc += 4;
        },
    ],
    [
        0x1,
        (instruction, machine) => {
            const { registerSet, memory, cpu } = machine;
            const { rd, rs1, imm } = instruction;
            const rs1Value = registerSet.getRegister(rs1);
            cpu.checkMemoryAccess(rs1Value + imm, "Load");
            const half = memory.readInt16(rs1Value + imm);
            registerSet.setRegister(rd, half);
            cpu.pc += 4;
        },
    ],
    [
        0x2,
        (instruction, machine) => {
            const { registerSet, memory, cpu } = machine;
            const { rd, rs1, imm } = instruction;
            const rs1Value = registerSet.getRegister(rs1);
            cpu.checkMemoryAccess(rs1Value + imm, "Load");
            const word = memory.readInt32(rs1Value + imm);
            registerSet.setRegister(rd, word);
            cpu.pc += 4;
        },
    ],
    [
        0x4,
        (instruction, machine) => {
            const { registerSet, memory, cpu } = machine;
            const { rd, rs1, imm } = instruction;
            const rs1Value = registerSet.getRegister(rs1);
            cpu.checkMemoryAccess(rs1Value + imm, "Load");
            const byte = memory.readUint8(rs1Value + imm);
            registerSet.setRegister(rd, byte);
            cpu.pc += 4;
        },
    ],
    [
        0x5,
        (instruction, machine) => {
            const { registerSet, memory, cpu } = machine;
            const { rd, rs1, imm } = instruction;
            const rs1Value = registerSet.getRegister(rs1);
            cpu.checkMemoryAccess(rs1Value + imm, "Load");
            const half = memory.readUint16(rs1Value + imm);
            registerSet.setRegister(rd, half);
            cpu.pc += 4;
        },
    ],
]);
// Arithmetic I types: opcode 0x13
const opcode0x13func3Table = new Map([
    [
        0x0,
        (instruction, machine) => {
            const { rd, rs1, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const result = rs1Value + imm;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
    [
        0x1,
        (instruction, machine) => {
            const { rd, rs1, shamt } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const result = rs1Value << shamt;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
    [
        0x2,
        (instruction, machine) => {
            const { rd, rs1, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const result = rs1Value < imm ? 1 : 0;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
    [
        0x3,
        (instruction, machine) => {
            const { rd, rs1, immU } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegisterU(rs1);
            const result = rs1Value < immU ? 1 : 0;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
    [
        0x4,
        (instruction, machine) => {
            const { rd, rs1, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const result = rs1Value ^ imm;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
    [
        0x5,
        (instruction, machine) => {
            const { rd, rs1, imm, func7, shamt } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            if (func7 === 0x00) {
                const result = rs1Value >>> shamt;
                registerSet.setRegister(rd, result);
            }
            else if (func7 === 0x20) {
                const result = rs1Value >> shamt;
                registerSet.setRegister(rd, result);
            }
            cpu.pc += 4;
        },
    ],
    [
        0x6,
        (instruction, machine) => {
            const { rd, rs1, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const result = rs1Value | imm;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
    [
        0x7,
        (instruction, machine) => {
            const { rd, rs1, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const result = rs1Value & imm;
            registerSet.setRegister(rd, result);
            cpu.pc += 4;
        },
    ],
]);
const opcode0x67func3Table = new Map([
    [
        0x0,
        (instruction, machine) => {
            const { rd, rs1, imm } = instruction;
            const { registerSet, cpu } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            registerSet.setRegister(rd, cpu.pc + 4);
            cpu.pc = rs1Value + imm;
        },
    ],
]);
const opcode0x73func3Table = new Map([
    [
        0x0,
        (instruction, machine) => {
            const { cpu } = machine;
            if (instruction.func12 === 0x302) {
                cpu.returnFromMachine();
            }
            else if (instruction.func12 === 0x000) {
                cpu.environmentCall();
            }
            else if (instruction.func12 === 0x001) {
                cpu.trap(3);
            }
            else {
                throw new Error(`Illegal instruction 0x${instruction.bits.toString(16)}`);
            }
        },
    ],
    [
        0x1,
        (instruction, machine) => {
            const { rd, rs1, func12 } = instruction;
            const { registerSet, cpu } = machine;
            const oldValue = cpu.readCsr(func12);
            const newValue = registerSet.getRegister(rs1);
            if (rd !== 0) {
                registerSet.setRegister(rd, oldValue);
            }
            cpu.writeCsr(func12, newValue);
            cpu.pc += 4;
        },
    ],
    [
        0x2,
        (instruction, machine) => {
            const { rd, rs1, func12 } = instruction;
            const { registerSet, cpu } = machine;
            const oldValue = cpu.readCsr(func12);
            const sourceValue = registerSet.getRegisterU(rs1);
            if (rd !== 0) {
                registerSet.setRegister(rd, oldValue);
            }
            cpu.writeCsr(func12, oldValue | sourceValue);
            cpu.pc += 4;
        },
    ],
    [
        0x3,
        (instruction, machine) => {
            const { rd, rs1, func12 } = instruction;
            const { registerSet, cpu } = machine;
            const oldValue = cpu.readCsr(func12);
            const sourceValue = registerSet.getRegisterU(rs1);
            if (rd !== 0) {
                registerSet.setRegister(rd, oldValue);
            }
            cpu.writeCsr(func12, oldValue & ~sourceValue);
            cpu.pc += 4;
        },
    ],
    [
        0x5,
        (instruction, machine) => {
            const { rd, rs1, func12 } = instruction;
            const { cpu } = machine;
            const oldValue = cpu.readCsr(func12);
            if (rd !== 0) {
                machine.registerSet.setRegister(rd, oldValue);
            }
            cpu.writeCsr(func12, rs1);
            cpu.pc += 4;
        },
    ],
    [
        0x6,
        (instruction, machine) => {
            const { rd, rs1, func12 } = instruction;
            const { cpu } = machine;
            const oldValue = cpu.readCsr(func12);
            if (rd !== 0) {
                machine.registerSet.setRegister(rd, oldValue);
            }
            cpu.writeCsr(func12, oldValue | rs1);
            cpu.pc += 4;
        },
    ],
    [
        0x7,
        (instruction, machine) => {
            const { rd, rs1, func12 } = instruction;
            const { cpu } = machine;
            const oldValue = cpu.readCsr(func12);
            if (rd !== 0) {
                machine.registerSet.setRegister(rd, oldValue);
            }
            cpu.writeCsr(func12, oldValue & ~rs1);
            cpu.pc += 4;
        },
    ],
]);
exports.i_TypeOpcodeTable = new Map([
    [0x03, opcode0x03func3Table],
    [0x13, opcode0x13func3Table],
    [0x67, opcode0x67func3Table],
    [0x73, opcode0x73func3Table],
]);
