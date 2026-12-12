import { HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeTable } from "./Instruction";
/**
Upper immediate: load or add a large 20-bit immediate into upper bits of a register

Bits	  Field	          Width	  Role
31–12  	imm[31:12]	    20 bits	High bits of the 20-bit immediate
11–7	  rd	            5 bits	destination register
6–0 	  opcode	        7 bits	Opcode for U-type (0x37 for LUI, 0x17 for AUIPC)

assembly format: op rd, imm
action: load or add a large 20-bit immediate into upper bits of a register

Instruction    funct3	    Operation
lui         	 -	        Load upper immediate
auipc          -	        Add upper immediate to PC

 */
export declare class U_Type extends Instruction implements HasImmediate {
    type: InstructionType;
    constructor(options: InstructionValues);
    get rd(): number;
    set rd(value: number);
    get imm(): number;
    get immU(): number;
    set imm(value: number);
}
export declare const u_TypeOpcodeTable: OpcodeTable<U_Type>;
