import { HasImmediate, Instruction, InstructionType, InstructionValues, OpcodeFuncTable } from "./Instruction";
/**
Branch instructions

Bits	  Field	          Width	  Role
31–25  	imm[12|10:5]	  7 bits	High bits of the 12-bit immediate
24–20 	rs2	            5 bits	data to store
19–15	  rs1	            5 bits	base address
14–12	  funct3	        3 bits	store width
11–7	  imm[11|4:1]     5 bits	Low bits of the 12-bit immediate
6–0 	  opcode	        7 bits	Always 0b1100011  (0x63/99) for B-type

assembly format: op
action: branch to address imm if true

Instruction    funct3	    Operation
beq         	 0b000	    Branch if rs1==rs2
bne         	 0b001	    Branch if rs1!=rs2
blt            0b100	    Branch if rs1<rs2
bge            0b101	    Branch if rs1>=rs2
bltu           0b110	    Branch if rs1<rs2 (unsigned)
bgeu           0b111	    Branch if rs1>=rs2 (unsigned)

 */
export declare class B_Type extends Instruction implements HasImmediate {
    type: InstructionType;
    constructor(options: InstructionValues);
    get func3(): number;
    set func3(value: number);
    get rs1(): number;
    set rs1(value: number);
    get rs2(): number;
    set rs2(value: number);
    get imm(): number;
    get immU(): number;
    set imm(value: number);
}
export declare const b_TypeOpcodeTable: OpcodeFuncTable<B_Type>;
