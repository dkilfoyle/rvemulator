import { HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeTable } from "./Instruction";
/**
J-type: exclusively used by jump and link JAL

Bits	  Field	          Width	  Role
31 	    imm[20]	        1 bit	  Bit 20 of the 20-bit immediate
30–21  	imm[10:1]	      10 bits	High bits of the 20-bit immediate
20  	  imm[11]	        1 bit	  Bit 11 of the 20-bit immediate
19-12	  imm[19:12]	    8 bits	Middle bits of the 20-bit immediate
11–7	  rd	            5 bits	return address stored here
6–0 	  opcode	        7 bits	0b1101111 (0x6F for JAL)

assembly format: jal rd, offset
action: jump to the target address and link return address in rd

Instruction    funct3	    Operation
jal         	 -	        Jump and link

 */
export declare class J_Type extends Instruction implements HasImmediate {
    type: InstructionType;
    constructor(options: InstructionValues);
    get rd(): number;
    set rd(value: number);
    get imm(): number;
    get immU(): number;
    set imm(value: number);
}
export declare const j_TypeOpcodeTable: OpcodeTable<J_Type>;
