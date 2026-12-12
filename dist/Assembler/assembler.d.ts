import { Instruction } from "../cpu/instructions/Instruction";
export declare class Assembler {
    static assemble(asm: string[]): ArrayBuffer;
    static assembleLine(asm: string): Instruction;
}
