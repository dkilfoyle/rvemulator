"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Instruction = exports.opcodeTypeTable = exports.InstructionType = void 0;
const bitops_1 = require("../../utils/bitops");
var InstructionType;
(function (InstructionType) {
    InstructionType[InstructionType["R"] = 0] = "R";
    InstructionType[InstructionType["I"] = 1] = "I";
    InstructionType[InstructionType["S"] = 2] = "S";
    InstructionType[InstructionType["B"] = 3] = "B";
    InstructionType[InstructionType["U"] = 4] = "U";
    InstructionType[InstructionType["J"] = 5] = "J";
})(InstructionType || (exports.InstructionType = InstructionType = {}));
exports.opcodeTypeTable = new Map([
    [0x03, InstructionType.I],
    [0x13, InstructionType.I],
    [0x17, InstructionType.U],
    [0x23, InstructionType.S],
    [0x33, InstructionType.R],
    [0x37, InstructionType.U],
    [0x63, InstructionType.B],
    [0x67, InstructionType.I],
    [0x6f, InstructionType.J],
    [0x73, InstructionType.I], // system
]);
class Instruction {
    constructor(options) {
        if (options.bits) {
            this.bits = options.bits;
        }
        else if (options.opcode) {
            this.bits = 0;
            if (options.opcode) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.opcode, 6, 0);
            }
            if (options.rd) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.rd, 11, 7);
            }
            if (options.rs1) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.rs1, 19, 15);
            }
            if (options.rs2) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.rs2, 24, 20);
            }
            if (options.func3) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.func3, 14, 12);
            }
            if (options.func7) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.func7, 31, 25);
            }
            if (options.shamt) {
                this.bits = (0, bitops_1.setRange)(this.bits, options.shamt, 24, 20);
            }
        }
        else {
            throw new Error("Instruction must be constructed with at least a binary value OR opcode value");
        }
    }
    get opcode() {
        return (0, bitops_1.getRange)(this.bits, 6, 0);
    }
    set opcode(value) {
        this.bits = (0, bitops_1.setRange)(this.bits, value, 6, 0);
    }
}
exports.Instruction = Instruction;
