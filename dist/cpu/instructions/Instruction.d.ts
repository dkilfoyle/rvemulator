import { Machine } from "../machine";
export declare enum InstructionType {
    R = 0,
    I = 1,
    S = 2,
    B = 3,
    U = 4,
    J = 5
}
export declare const opcodeTypeTable: Map<number, InstructionType>;
export interface InstructionValues {
    bits?: number;
    opcode?: number;
    rd?: number;
    rs1?: number;
    rs2?: number;
    func3?: number;
    func7?: number;
    shamt?: number;
    imm?: number;
    type?: InstructionType;
}
export interface HasImmediate {
    imm: number;
    immU: number;
}
export type OpcodeTable<T extends Instruction> = Map<number, (instruction: T, machine: Machine) => void>;
export type OpcodeFuncTable<T extends Instruction> = Map<number, Map<number, (instruction: T, machine: Machine) => void>>;
export type FuncTable<T extends Instruction> = Map<number, (instruction: T, machine: Machine) => void>;
export declare abstract class Instruction {
    bits: number;
    abstract type: InstructionType;
    constructor(options: InstructionValues);
    get opcode(): number;
    set opcode(value: number);
}
