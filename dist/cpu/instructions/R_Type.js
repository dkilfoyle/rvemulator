"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.r_TypeOpcodeTable = exports.R_Type = void 0;
const bitops_1 = require("../../utils/bitops");
const Instruction_1 = require("./Instruction");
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

mul         	0b0000001	  0b000	    rd = rs1 * rs2
mulh         	0b0000001	  0b001	    rd = (rs1 * rs2) >> 32
mulhsu        0b0000001	  0b010	    rd = (rs1 * rs2) >> 32 (signed rs1, unsigned rs2)
mulhu         0b0000001	  0b011	    rd = (rs1 * rs2) >> 32 (unsigned)
div           0b0000001	  0b100	    rd = rs1 / rs2
divu          0b0000001	  0b101	    rd = rs1 / rs2 (unsigned)
rem           0b0000001	  0b110	    rd = rs1 % rs2
remu          0b0000001	  0b111	    rd = rs1 % rs2 (unsigned)

 */
class R_Type extends Instruction_1.Instruction {
    constructor(options) {
        super(options);
        this.type = Instruction_1.InstructionType.R;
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
    get rs2() {
        return (0, bitops_1.getRange)(this.bits, 24, 20);
    }
    set rs2(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 24, 20);
    }
    get func7() {
        return (0, bitops_1.getRange)(this.bits, 31, 25);
    }
    set func7(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 31, 25);
    }
}
exports.R_Type = R_Type;
const opcode0x33func3Table = new Map([
    [
        0x0,
        (instruction, machine) => {
            const { rd, rs1, rs2, func7 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (func7 === 0x00) {
                const sum = rs1Value + rs2Value;
                registerSet.setRegister(rd, sum);
            }
            else if (func7 === 0x20) {
                const difference = registerSet.getRegister(rs1) - registerSet.getRegister(rs2);
                registerSet.setRegister(rd, difference);
            }
            else if (func7 === 0x01) {
                registerSet.setRegister(rd, Math.imul(rs1Value, rs2Value));
            }
        },
    ],
    [
        0x1,
        (instruction, machine) => {
            const { rd, rs1, rs2 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (instruction.func7 === 0x00) {
                const result = rs1Value << rs2Value;
                registerSet.setRegister(rd, result);
            }
            else if (instruction.func7 === 0x01) {
                const high = mulSignedHigh32(rs1Value, rs2Value);
                registerSet.setRegister(rd, high);
            }
        },
    ],
    [
        0x2,
        (instruction, machine) => {
            const { rd, rs1, rs2 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (instruction.func7 === 0x01) {
                const high = mulSignedUnsignedHigh32(rs1Value, registerSet.getRegisterU(rs2));
                registerSet.setRegister(rd, high);
            }
            else if (instruction.func7 === 0x00) {
                const result = rs1Value < rs2Value ? 1 : 0;
                registerSet.setRegister(rd, result);
            }
        },
    ],
    [
        0x3,
        (instruction, machine) => {
            const { rd, rs1, rs2 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegisterU(rs1);
            const rs2Value = registerSet.getRegisterU(rs2);
            if (instruction.func7 === 0x01) {
                const high = mulUnsignedHigh32(rs1Value, rs2Value);
                registerSet.setRegister(rd, high);
            }
            else if (instruction.func7 === 0x00) {
                const result = rs1Value < rs2Value ? 1 : 0;
                registerSet.setRegister(rd, result);
            }
        },
    ],
    [
        0x4,
        (instruction, machine) => {
            const { rd, rs1, rs2 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (instruction.func7 === 0x01) {
                const dividend = rs1Value;
                const divisor = rs2Value;
                let quotient = 0;
                if (divisor !== 0) {
                    if (dividend === -0x80000000 && divisor === -1) {
                        quotient = -0x80000000;
                    }
                    else {
                        quotient = Math.trunc(dividend / divisor);
                    }
                }
                else {
                    quotient = -1;
                }
                registerSet.setRegister(rd, quotient);
            }
            else if (instruction.func7 === 0x00) {
                const result = rs1Value ^ rs2Value;
                registerSet.setRegister(rd, result);
            }
        },
    ],
    [
        0x5,
        (instruction, machine) => {
            const { rd, rs1, rs2, func7 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (func7 === 0x01) {
                const dividend = registerSet.getRegisterU(rs1);
                const divisor = registerSet.getRegisterU(rs2);
                const quotient = divisor === 0 ? 0xffffffff : Math.floor(dividend / divisor);
                registerSet.setRegister(rd, quotient);
            }
            else if (func7 === 0x00) {
                const result = rs1Value >>> rs2Value;
                registerSet.setRegister(rd, result);
            }
            else if (func7 === 0x20) {
                const result = rs1Value >> rs2Value;
                registerSet.setRegister(rd, result);
            }
        },
    ],
    [
        0x6,
        (instruction, machine) => {
            const { rd, rs1, rs2 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (instruction.func7 === 0x01) {
                let remainder = 0;
                if (rs2Value !== 0) {
                    if (rs1Value === -0x80000000 && rs2Value === -1) {
                        remainder = 0;
                    }
                    else {
                        remainder = rs1Value % rs2Value;
                    }
                }
                else {
                    remainder = rs1Value;
                }
                registerSet.setRegister(rd, remainder);
            }
            else if (instruction.func7 === 0x00) {
                const result = rs1Value | rs2Value;
                registerSet.setRegister(rd, result);
            }
        },
    ],
    [
        0x7,
        (instruction, machine) => {
            const { rd, rs1, rs2 } = instruction;
            const { registerSet } = machine;
            const rs1Value = registerSet.getRegister(rs1);
            const rs2Value = registerSet.getRegister(rs2);
            if (instruction.func7 === 0x01) {
                const dividend = registerSet.getRegisterU(rs1);
                const divisor = registerSet.getRegisterU(rs2);
                const remainder = divisor === 0 ? dividend : dividend % divisor;
                registerSet.setRegisterU(rd, remainder);
            }
            else if (instruction.func7 === 0x00) {
                const result = rs1Value & rs2Value;
                registerSet.setRegister(rd, result);
            }
        },
    ],
]);
function mulUnsignedHigh32(a, b) {
    const aLow = a & 0xffff;
    const aHigh = (a >>> 16) & 0xffff;
    const bLow = b & 0xffff;
    const bHigh = (b >>> 16) & 0xffff;
    const low = Math.imul(aLow, bLow) >>> 0;
    const cross = Math.imul(aHigh, bLow) + Math.imul(aLow, bHigh);
    const carry = (cross % 0x10000) * 0x10000 + low >= 0x100000000 ? 1 : 0;
    const high = Math.imul(aHigh, bHigh) + Math.floor(cross / 0x10000) + carry;
    return high >>> 0;
}
function mulSignedHigh32(a, b) {
    let high = mulUnsignedHigh32(a >>> 0, b >>> 0);
    if (a < 0) {
        high = (high - b) >>> 0;
    }
    if (b < 0) {
        high = (high - a) >>> 0;
    }
    return high | 0;
}
function mulSignedUnsignedHigh32(a, b) {
    let high = mulUnsignedHigh32(a >>> 0, b);
    if (a < 0) {
        high = (high - b) >>> 0;
    }
    return high | 0;
}
exports.r_TypeOpcodeTable = new Map([
    [0x33, opcode0x33func3Table],
]);
