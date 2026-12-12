import { Machine } from "./machine";
export declare class CPU {
    machine: Machine;
    pc: number;
    constructor(machine: Machine, pc: number);
    executionStep(): void;
    executeInstruction(instructionBits: number): void;
    private executeR_Type;
    private executeI_Type;
    private executeS_Type;
    private executeB_Type;
    private executeU_Type;
    private executeJ_Type;
}
