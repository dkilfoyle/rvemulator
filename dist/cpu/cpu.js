"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CPU = exports.EnvironmentCallException = exports.IllegalInstructionException = exports.PrivilegeException = exports.PrivilegeLevel = void 0;
const Instruction_1 = require("./instructions/Instruction");
const B_Type_1 = require("./instructions/B_Type");
const I_Type_1 = require("./instructions/I_Type");
const J_Type_1 = require("./instructions/J_Type");
const R_Type_1 = require("./instructions/R_Type");
const S_Type_1 = require("./instructions/S_Type");
const U_Type_1 = require("./instructions/U_Type");
const bitops_1 = require("../utils/bitops");
var PrivilegeLevel;
(function (PrivilegeLevel) {
    PrivilegeLevel[PrivilegeLevel["User"] = 0] = "User";
    PrivilegeLevel[PrivilegeLevel["Machine"] = 3] = "Machine";
})(PrivilegeLevel || (exports.PrivilegeLevel = PrivilegeLevel = {}));
class PrivilegeException extends Error {
    constructor(message) {
        super(message);
        this.name = "PrivilegeException";
    }
}
exports.PrivilegeException = PrivilegeException;
class IllegalInstructionException extends Error {
    constructor(message) {
        super(message);
        this.name = "IllegalInstructionException";
    }
}
exports.IllegalInstructionException = IllegalInstructionException;
class EnvironmentCallException extends Error {
    constructor(privilegeLevel) {
        super(`Environment call from ${PrivilegeLevel[privilegeLevel]} mode`);
        this.privilegeLevel = privilegeLevel;
        this.name = "EnvironmentCallException";
    }
}
exports.EnvironmentCallException = EnvironmentCallException;
class CPU {
    constructor(machine, pc) {
        this.pc = pc;
        this.machine = machine;
        this.privilegeLevel = PrivilegeLevel.Machine;
        this.mepc = 0;
        this.mtvec = 0x80000000;
        this.mcause = 0;
        this.mtval = 0;
        this.csr = new Map([
            [0x300, 0x1800],
            [0x301, 0],
            [0x304, 0],
            [0x305, this.mtvec],
            [0x340, 0],
            [0x341, 0],
            [0x342, 0],
            [0x343, 0],
            [0x344, 0],
        ]);
    }
    get mode() {
        return this.privilegeLevel;
    }
    set mode(value) {
        this.setPrivilegeLevel(value);
    }
    get privilegeMode() {
        return this.privilegeLevel;
    }
    set privilegeMode(value) {
        this.setPrivilegeLevel(value);
    }
    setPrivilegeLevel(level) {
        var _a, _b, _c, _d;
        if (level !== PrivilegeLevel.User && level !== PrivilegeLevel.Machine) {
            throw new PrivilegeException(`Invalid privilege level: ${level}`);
        }
        this.privilegeLevel = level;
        const mstatus = (_b = (_a = this.csr) === null || _a === void 0 ? void 0 : _a.get(0x300)) !== null && _b !== void 0 ? _b : 0x1800;
        if (level === PrivilegeLevel.User) {
            (_c = this.csr) === null || _c === void 0 ? void 0 : _c.set(0x300, mstatus & ~(0x3 << 11));
        }
        else {
            (_d = this.csr) === null || _d === void 0 ? void 0 : _d.set(0x300, mstatus | (0x3 << 11));
        }
    }
    enterUserMode() {
        this.setPrivilegeLevel(PrivilegeLevel.User);
    }
    enterMachineMode() {
        this.setPrivilegeLevel(PrivilegeLevel.Machine);
    }
    isMachineMode() {
        return this.privilegeLevel === PrivilegeLevel.Machine;
    }
    isUserMode() {
        return this.privilegeLevel === PrivilegeLevel.User;
    }
    requireMachineMode(operation) {
        if (!this.isMachineMode()) {
            throw new PrivilegeException(`${operation} is not permitted in user mode`);
        }
    }
    checkMemoryAccess(address, operation = "Memory access") {
        if (this.isMachineMode()) {
            return;
        }
        const device = this.machine.memory.getMappedDevice(address);
        if (device.machineOnly) {
            throw new PrivilegeException(`${operation} at 0x${address.toString(16)} is not permitted in user mode`);
        }
    }
    readCsr(address) {
        var _a;
        if (this.isUserMode() && address < 0xc00 && address >= 0x300) {
            throw new PrivilegeException(`CSR 0x${address.toString(16)} is machine-only`);
        }
        return (_a = this.csr.get(address)) !== null && _a !== void 0 ? _a : 0;
    }
    writeCsr(address, value) {
        if (this.isUserMode() && address < 0xc00 && address >= 0x300) {
            throw new PrivilegeException(`CSR 0x${address.toString(16)} is machine-only`);
        }
        if (address === 0x341) {
            this.mepc = value;
        }
        if (address === 0x342) {
            this.mcause = value;
        }
        if (address === 0x343) {
            this.mtval = value;
        }
        if (address === 0x305) {
            this.mtvec = value;
        }
        this.csr.set(address, value);
    }
    trap(cause, mtval = 0) {
        const previousPrivilege = this.privilegeLevel;
        this.mepc = this.pc;
        this.mcause = cause;
        this.mtval = mtval;
        this.csr.set(0x341, this.mepc);
        this.csr.set(0x342, this.mcause);
        this.csr.set(0x343, this.mtval);
        this.enterMachineMode();
        const mstatus = this.readCsr(0x300);
        this.writeCsr(0x300, (mstatus & ~(0x3 << 11)) | (previousPrivilege << 11));
        this.pc = this.mtvec;
    }
    environmentCall() {
        const cause = this.isUserMode() ? 8 : 11;
        this.trap(cause);
    }
    returnFromMachine() {
        this.requireMachineMode("MRET");
        const mstatus = this.readCsr(0x300);
        const previousPrivilege = (mstatus >>> 11) & 0x3;
        this.pc = this.mepc;
        this.writeCsr(0x300, (mstatus & ~(0x3 << 11)) | (1 << 7));
        this.setPrivilegeLevel(previousPrivilege === 0 ? PrivilegeLevel.User : PrivilegeLevel.Machine);
    }
    executionStep() {
        this.checkMemoryAccess(this.pc, "Instruction fetch");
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
