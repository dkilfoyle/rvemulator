import { Machine } from "./machine";
export declare enum PrivilegeLevel {
    User = 0,
    Machine = 3
}
export declare class PrivilegeException extends Error {
    constructor(message: string);
}
export declare class IllegalInstructionException extends Error {
    constructor(message: string);
}
export declare class EnvironmentCallException extends Error {
    privilegeLevel: PrivilegeLevel;
    constructor(privilegeLevel: PrivilegeLevel);
}
export declare class CPU {
    machine: Machine;
    pc: number;
    privilegeLevel: PrivilegeLevel;
    mepc: number;
    mtvec: number;
    mcause: number;
    mtval: number;
    private csr;
    constructor(machine: Machine, pc: number);
    get mode(): PrivilegeLevel;
    set mode(value: PrivilegeLevel);
    get privilegeMode(): PrivilegeLevel;
    set privilegeMode(value: PrivilegeLevel);
    setPrivilegeLevel(level: PrivilegeLevel): void;
    enterUserMode(): void;
    enterMachineMode(): void;
    isMachineMode(): boolean;
    isUserMode(): boolean;
    requireMachineMode(operation: string): void;
    checkMemoryAccess(address: number, operation?: string): void;
    readCsr(address: number): number;
    writeCsr(address: number, value: number): void;
    trap(cause: number, mtval?: number): void;
    environmentCall(): void;
    returnFromMachine(): void;
    executionStep(): void;
    executeInstruction(instructionBits: number): void;
    private executeR_Type;
    private executeI_Type;
    private executeS_Type;
    private executeB_Type;
    private executeU_Type;
    private executeJ_Type;
}
